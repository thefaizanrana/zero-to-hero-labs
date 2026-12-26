insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'business-documents',
  'business-documents',
  false,
  52428800,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'image/png',
    'image/jpeg'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.storage_organization_id(p_storage_name text)
returns uuid
language plpgsql
immutable
security definer
set search_path = ''
as $$
declare
  first_segment text;
begin
  first_segment := split_part(p_storage_name, '/', 1);
  if first_segment ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' then
    return first_segment::uuid;
  end if;
  return null;
end;
$$;

revoke all on function public.storage_organization_id(text) from public;
grant execute on function public.storage_organization_id(text) to authenticated, service_role;

create policy business_documents_select on storage.objects for select to authenticated
  using (
    bucket_id = 'business-documents'
    and public.is_org_member(public.storage_organization_id(name))
  );

create policy business_documents_insert on storage.objects for insert to authenticated
  with check (
    bucket_id = 'business-documents'
    and public.has_org_role(public.storage_organization_id(name),
      array['owner','admin','member']::public.organization_role[])
  );

create policy business_documents_update on storage.objects for update to authenticated
  using (
    bucket_id = 'business-documents'
    and public.has_org_role(public.storage_organization_id(name),
      array['owner','admin','member']::public.organization_role[])
  )
  with check (
    bucket_id = 'business-documents'
    and public.has_org_role(public.storage_organization_id(name),
      array['owner','admin','member']::public.organization_role[])
  );

create policy business_documents_delete on storage.objects for delete to authenticated
  using (
    bucket_id = 'business-documents'
    and public.has_org_role(public.storage_organization_id(name),
      array['owner','admin']::public.organization_role[])
  );
