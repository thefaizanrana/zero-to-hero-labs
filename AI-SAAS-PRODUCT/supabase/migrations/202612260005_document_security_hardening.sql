-- Storage: keep the document intelligence surface limited to its supported formats.
update storage.buckets
set public = false,
    file_size_limit = 52428800,
    allowed_mime_types = array[
      'application/pdf',
      'image/png',
      'image/jpeg'
    ]
where id = 'business-documents';

-- Every extraction must point to a document in the same organization.
create or replace function public.validate_document_extraction()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.documents d
    where d.id = new.document_id
      and d.organization_id = new.organization_id
  ) then
    raise exception 'Extraction document must belong to the same organization';
  end if;

  if jsonb_typeof(new.original_extracted_data) <> 'object'
     or jsonb_typeof(new.normalized_extracted_data) <> 'object'
     or jsonb_typeof(new.risk_signals) <> 'array'
     or jsonb_typeof(new.validation_messages) <> 'array'
     or jsonb_typeof(new.confidence_metadata) <> 'object' then
    raise exception 'Extraction JSON fields have invalid container types';
  end if;

  return new;
end;
$$;

create trigger validate_document_extraction
before insert or update on public.document_extractions
for each row execute function public.validate_document_extraction();

-- Prevent approved extraction edits and block approval grants by members on insert or update.
drop trigger if exists validate_extraction_review on public.document_extractions;

create or replace function public.validate_extraction_review()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.review_status = 'approved'
     and not public.has_org_role(new.organization_id, array['owner','admin']::public.organization_role[]) then
    raise exception 'Only owners or admins may approve extracted data';
  end if;

  if tg_op = 'UPDATE'
     and old.review_status = 'approved'
     and not public.has_org_role(new.organization_id, array['owner','admin']::public.organization_role[]) then
    raise exception 'Approved extraction data cannot be modified by members or viewers';
  end if;

  return new;
end;
$$;

create trigger validate_extraction_review
before insert or update on public.document_extractions
for each row execute function public.validate_extraction_review();

-- Enforce a narrow document status transition model.
create or replace function public.validate_document_status_transition()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and old.processing_status = new.processing_status then
    return new;
  end if;

  if tg_op = 'DELETE' then
    if old.processing_status = 'approved' then
      raise exception 'Approved documents cannot be deleted';
    end if;
    return old;
  end if;

  if old.processing_status = 'uploaded'
     and new.processing_status not in ('queued', 'failed') then
    raise exception 'Invalid document status transition';
  end if;
  if old.processing_status = 'queued'
     and new.processing_status not in ('processing', 'failed') then
    raise exception 'Invalid document status transition';
  end if;
  if old.processing_status = 'processing'
     and new.processing_status not in ('needs_review', 'failed') then
    raise exception 'Invalid document status transition';
  end if;
  if old.processing_status = 'needs_review'
     and new.processing_status not in ('approved', 'rejected', 'processing', 'failed') then
    raise exception 'Invalid document status transition';
  end if;
  if old.processing_status = 'approved'
     and new.processing_status <> 'archived' then
    raise exception 'Approved documents can only be archived';
  end if;
  if old.processing_status = 'rejected'
     and new.processing_status not in ('processing', 'needs_review', 'archived') then
    raise exception 'Invalid document status transition';
  end if;
  if old.processing_status = 'failed'
     and new.processing_status not in ('queued', 'archived') then
    raise exception 'Invalid document status transition';
  end if;
  if old.processing_status = 'archived' then
    raise exception 'Archived documents cannot return to an active state';
  end if;

  return new;
end;
$$;

create trigger validate_document_status_transition
before update or delete on public.documents
for each row execute function public.validate_document_status_transition();

-- Require a file hash for new storage-backed document records.
create or replace function public.validate_document_metadata()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.file_hash is null or char_length(new.file_hash) <> 64 then
      raise exception 'A valid SHA-256 file hash is required';
    end if;
    if new.organization_id is null
       or new.uploaded_by is null
       or new.uploaded_by <> (select auth.uid()) then
      raise exception 'Document ownership is invalid';
    end if;
  end if;
  return new;
end;
$$;

create trigger validate_document_metadata
before insert on public.documents
for each row execute function public.validate_document_metadata();

-- Reject sensitive key names in audit metadata.
create or replace function public.validate_audit_metadata()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.metadata::text ~* '(password|secret|token|api[_-]?key|authorization|cookie)' then
    raise exception 'Sensitive values are not allowed in audit metadata';
  end if;
  return new;
end;
$$;

create trigger validate_audit_metadata
before insert or update on public.audit_logs
for each row execute function public.validate_audit_metadata();

-- Validate processing-history organization ownership.
create or replace function public.validate_document_history()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.documents d
    where d.id = new.document_id
      and d.organization_id = new.organization_id
  ) then
    raise exception 'Processing history document must belong to the same organization';
  end if;
  if new.actor_user_id is not null
     and new.actor_user_id <> (select auth.uid()) then
    raise exception 'Processing history actor must be the authenticated user';
  end if;
  return new;
end;
$$;

create trigger validate_document_history
before insert or update on public.document_processing_history
for each row execute function public.validate_document_history();

-- Hardened approval RPC: revalidate status, extraction, money, category and currency atomically.
create or replace function public.approve_document_and_create_transaction(
  p_document_id uuid,
  p_transaction_type public.transaction_type,
  p_description text,
  p_amount numeric,
  p_currency char(3),
  p_transaction_date date,
  p_category_id uuid default null,
  p_vendor_name text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_document public.documents%rowtype;
  v_transaction_id uuid;
  v_extraction public.document_extractions%rowtype;
  v_invoice_number text;
  v_supplier_name text;
begin
  select * into v_document
  from public.documents
  where id = p_document_id
  for update;

  if v_document.id is null then
    raise exception 'Document not found';
  end if;
  if not public.has_org_role(v_document.organization_id, array['owner','admin']::public.organization_role[]) then
    raise exception 'Only owners or admins may approve documents';
  end if;
  if v_document.processing_status <> 'needs_review' then
    raise exception 'Only documents awaiting human review may be approved';
  end if;
  if p_amount <= 0 then
    raise exception 'Transaction amount must be positive';
  end if;
  if char_length(trim(p_description)) = 0 or char_length(p_description) > 500 then
    raise exception 'Invalid transaction description';
  end if;
  if char_length(trim(p_currency)) <> 3 or upper(trim(p_currency)) <> trim(p_currency) then
    raise exception 'Currency must be a valid uppercase three-letter code';
  end if;
  if p_vendor_name is not null and char_length(p_vendor_name) > 200 then
    raise exception 'Invalid vendor name';
  end if;

  if p_category_id is not null
     and not exists (
       select 1
       from public.categories c
       where c.id = p_category_id
         and c.organization_id = v_document.organization_id
     ) then
    raise exception 'Category must belong to the same organization';
  end if;

  select * into v_extraction
  from public.document_extractions
  where document_id = v_document.id
    and organization_id = v_document.organization_id
  limit 1;

  if v_extraction.id is null or v_extraction.review_status <> 'approved' then
    raise exception 'Human review approval is required before document approval';
  end if;

  v_invoice_number := coalesce(
    v_extraction.normalized_extracted_data->>'invoiceNumber',
    v_extraction.normalized_extracted_data->>'invoice_number',
    v_extraction.original_extracted_data->>'invoiceNumber',
    v_extraction.original_extracted_data->>'invoice_number'
  );
  v_supplier_name := coalesce(
    v_extraction.normalized_extracted_data->>'supplierName',
    v_extraction.normalized_extracted_data->>'supplier_name',
    v_extraction.original_extracted_data->>'supplierName',
    v_extraction.original_extracted_data->>'supplier_name'
  );

  perform pg_advisory_xact_lock(hashtext(
    concat(
      v_document.organization_id::text,
      '|',
      coalesce(v_invoice_number, ''),
      '|',
      coalesce(v_supplier_name, '')
    )
  ));

  if v_invoice_number is not null
     and exists (
       select 1
       from public.document_extractions other
       where other.id <> v_extraction.id
         and other.organization_id = v_document.organization_id
         and (
           coalesce(
             other.normalized_extracted_data->>'invoiceNumber',
             other.normalized_extracted_data->>'invoice_number',
             other.original_extracted_data->>'invoiceNumber',
             other.original_extracted_data->>'invoice_number'
           ) = v_invoice_number
         )
         and (
           v_supplier_name is null
           or coalesce(
             other.normalized_extracted_data->>'supplierName',
             other.normalized_extracted_data->>'supplier_name',
             other.original_extracted_data->>'supplierName',
             other.original_extracted_data->>'supplier_name'
           ) = v_supplier_name
         )
     ) then
    raise exception 'Potential duplicate invoice; complete human duplicate review before approval';
  end if;

  insert into public.transactions(
    organization_id,
    document_id,
    category_id,
    created_by,
    transaction_type,
    description,
    amount,
    currency,
    transaction_date,
    vendor_name,
    approval_status
  )
  values (
    v_document.organization_id,
    v_document.id,
    p_category_id,
    (select auth.uid()),
    p_transaction_type,
    trim(p_description),
    p_amount,
    upper(trim(p_currency)),
    p_transaction_date,
    p_vendor_name,
    'approved'
  )
  returning id into v_transaction_id;

  insert into public.document_approvals(
    organization_id,
    document_id,
    approved_by,
    transaction_id
  )
  values (
    v_document.organization_id,
    v_document.id,
    (select auth.uid()),
    v_transaction_id
  );

  update public.documents
  set processing_status = 'approved',
      approved_by = (select auth.uid()),
      approved_at = now()
  where id = v_document.id;

  insert into public.audit_logs(
    organization_id,
    actor_user_id,
    action,
    resource_type,
    resource_id,
    metadata
  )
  values (
    v_document.organization_id,
    (select auth.uid()),
    'document_approved',
    'document',
    v_document.id,
    jsonb_build_object('transaction_id', v_transaction_id)
  );

  return v_transaction_id;
end;
$$;

revoke all on function public.approve_document_and_create_transaction(
  uuid,
  public.transaction_type,
  text,
  numeric,
  char,
  date,
  uuid,
  text
) from public;
grant execute on function public.approve_document_and_create_transaction(
  uuid,
  public.transaction_type,
  text,
  numeric,
  char,
  date,
  uuid,
  text
) to authenticated;
