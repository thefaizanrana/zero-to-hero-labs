create type public.document_category as enum (
  'supplier_invoice',
  'customer_invoice',
  'receipt',
  'utility_bill',
  'bank_statement',
  'purchase_order',
  'expense',
  'other'
);

alter table public.documents
  add column if not exists category public.document_category not null default 'other',
  add column if not exists file_hash char(64),
  add column if not exists original_mime_type text,
  add column if not exists page_count integer,
  add column if not exists archived_at timestamptz,
  add column if not exists approved_by uuid references auth.users(id),
  add column if not exists approved_at timestamptz,
  add constraint documents_file_hash_format
    check (file_hash is null or file_hash ~ '^[0-9a-f]{64}$'),
  add constraint documents_page_count_positive
    check (page_count is null or page_count > 0);

create unique index if not exists documents_org_file_hash_unique
  on public.documents(organization_id, file_hash)
  where file_hash is not null;

alter table public.document_extractions
  add column if not exists original_extracted_data jsonb not null default '{}'::jsonb,
  add column if not exists normalized_extracted_data jsonb not null default '{}'::jsonb,
  add column if not exists risk_signals jsonb not null default '[]'::jsonb,
  add column if not exists validation_messages jsonb not null default '[]'::jsonb,
  add column if not exists provider_name text,
  add column if not exists provider_request_id text,
  add column if not exists processing_attempt integer not null default 1,
  add column if not exists updated_at timestamptz not null default now(),
  add constraint document_extractions_attempt_positive
    check (processing_attempt > 0);

create table public.document_processing_history (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  document_id uuid not null references public.documents(id) on delete cascade,
  status public.document_processing_status not null,
  detail text not null,
  actor_user_id uuid references auth.users(id),
  created_at timestamptz not null default now(),
  constraint document_history_detail_length
    check (char_length(detail) between 1 and 1000)
);

create table public.document_approvals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  document_id uuid not null unique references public.documents(id) on delete cascade,
  approved_by uuid not null references auth.users(id),
  transaction_id uuid references public.transactions(id),
  approved_at timestamptz not null default now()
);

create unique index if not exists transactions_one_record_per_document
  on public.transactions(organization_id, document_id)
  where document_id is not null;

create index if not exists documents_org_status_idx
  on public.documents(organization_id, processing_status, created_at desc);
create index if not exists document_history_org_document_idx
  on public.document_processing_history(organization_id, document_id, created_at desc);
create index if not exists document_approvals_org_idx
  on public.document_approvals(organization_id, approved_at desc);

alter table public.document_extractions enable row level security;
alter table public.document_processing_history enable row level security;
alter table public.document_approvals enable row level security;

create policy document_extractions_select on public.document_extractions
  for select to authenticated
  using (public.is_org_member(organization_id));
create policy document_extractions_insert on public.document_extractions
  for insert to authenticated
  with check (
    public.has_org_role(organization_id, array['owner','admin','member']::public.organization_role[])
  );
create policy document_extractions_update on public.document_extractions
  for update to authenticated
  using (
    public.has_org_role(organization_id, array['owner','admin','member']::public.organization_role[])
  )
  with check (
    public.has_org_role(organization_id, array['owner','admin','member']::public.organization_role[])
  );

create policy document_history_select on public.document_processing_history
  for select to authenticated
  using (public.is_org_member(organization_id));
create policy document_history_insert on public.document_processing_history
  for insert to authenticated
  with check (
    public.has_org_role(organization_id, array['owner','admin','member']::public.organization_role[])
    and (actor_user_id is null or actor_user_id = (select auth.uid()))
  );

create policy document_approvals_select on public.document_approvals
  for select to authenticated
  using (public.is_org_member(organization_id));
create policy document_approvals_insert on public.document_approvals
  for insert to authenticated
  with check (
    approved_by = (select auth.uid())
    and public.has_org_role(organization_id, array['owner','admin']::public.organization_role[])
  );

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
  if v_document.processing_status = 'approved' then
    raise exception 'Document is already approved';
  end if;
  if p_amount <= 0 then
    raise exception 'Transaction amount must be positive';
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
    p_description,
    p_amount,
    upper(p_currency),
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

create or replace function public.prevent_approved_document_modification()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.processing_status = 'approved'
     and not public.has_org_role(old.organization_id, array['owner','admin']::public.organization_role[]) then
    raise exception 'Approved documents cannot be modified by members or viewers';
  end if;
  if new.processing_status = 'approved'
     and not public.has_org_role(new.organization_id, array['owner','admin']::public.organization_role[]) then
    raise exception 'Only owners or admins may approve documents';
  end if;
  return new;
end;
$$;

create trigger prevent_approved_document_modification
before update on public.documents
for each row execute function public.prevent_approved_document_modification();
