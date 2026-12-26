create extension if not exists pgcrypto;

create type public.organization_role as enum ('owner', 'admin', 'member', 'viewer');
create type public.membership_status as enum ('active', 'invited', 'suspended');
create type public.document_processing_status as enum ('uploaded', 'queued', 'processing', 'review_required', 'approved', 'failed');
create type public.transaction_type as enum ('income', 'expense', 'transfer');
create type public.approval_status as enum ('draft', 'pending', 'approved', 'rejected');
create type public.category_type as enum ('income', 'expense');
create type public.extraction_review_status as enum ('pending', 'approved', 'rejected');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_full_name_length check (char_length(full_name) <= 120)
);

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  business_type text not null,
  country text not null,
  currency char(3) not null,
  timezone text not null,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint organizations_name_length check (char_length(name) between 2 and 120),
  constraint organizations_currency_upper check (currency = upper(currency))
);

create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.organization_role not null,
  status public.membership_status not null default 'active',
  created_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

create table public.organization_settings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null unique references public.organizations(id) on delete cascade,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  uploaded_by uuid not null references auth.users(id),
  file_name text not null,
  storage_path text not null,
  file_type text not null,
  file_size bigint not null,
  processing_status public.document_processing_status not null default 'uploaded',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint documents_file_name_length check (char_length(file_name) between 1 and 255),
  constraint documents_file_size_positive check (file_size > 0),
  constraint documents_storage_path_length check (char_length(storage_path) between 1 and 1000)
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  category_type public.category_type not null,
  created_at timestamptz not null default now(),
  constraint categories_name_length check (char_length(name) between 1 and 80),
  unique (organization_id, name)
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  document_id uuid references public.documents(id),
  category_id uuid references public.categories(id),
  created_by uuid not null references auth.users(id),
  transaction_type public.transaction_type not null,
  description text not null,
  amount numeric(19,4) not null,
  currency char(3) not null,
  transaction_date date not null,
  vendor_name text,
  approval_status public.approval_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint transactions_amount_positive check (amount > 0),
  constraint transactions_description_length check (char_length(description) between 1 and 500),
  constraint transactions_vendor_length check (vendor_name is null or char_length(vendor_name) <= 200),
  constraint transactions_currency_upper check (currency = upper(currency))
);

create table public.document_extractions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  document_id uuid not null references public.documents(id) on delete cascade,
  extracted_data jsonb not null default '{}'::jsonb,
  extraction_provider text not null,
  confidence_metadata jsonb not null default '{}'::jsonb,
  review_status public.extraction_review_status not null default 'pending',
  created_at timestamptz not null default now(),
  unique (document_id)
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  actor_user_id uuid references auth.users(id),
  action text not null,
  resource_type text not null,
  resource_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint audit_action_length check (char_length(action) between 1 and 100),
  constraint audit_resource_length check (char_length(resource_type) between 1 and 100)
);

create index memberships_user_idx on public.memberships(user_id) where status = 'active';
create index memberships_org_idx on public.memberships(organization_id) where status = 'active';
create index documents_org_created_idx on public.documents(organization_id, created_at desc);
create index transactions_org_date_idx on public.transactions(organization_id, transaction_date desc);
create index transactions_category_idx on public.transactions(category_id);
create index transactions_document_idx on public.transactions(document_id);
create index categories_org_idx on public.categories(organization_id);
create index extractions_org_idx on public.document_extractions(organization_id);
create index audit_org_created_idx on public.audit_logs(organization_id, created_at desc);

create or replace function public.is_org_member(p_organization_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.memberships m
    where m.organization_id = p_organization_id
      and m.user_id = (select auth.uid())
      and m.status = 'active'
  );
$$;

create or replace function public.has_org_role(p_organization_id uuid, p_roles public.organization_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.memberships m
    where m.organization_id = p_organization_id
      and m.user_id = (select auth.uid())
      and m.status = 'active'
      and m.role = any(p_roles)
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles(id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.handle_new_organization()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.memberships(organization_id, user_id, role, status)
  values (new.id, new.created_by, 'owner', 'active');
  insert into public.organization_settings(organization_id)
  values (new.id);
  return new;
end;
$$;

create trigger on_organization_created
after insert on public.organizations
for each row execute function public.handle_new_organization();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger set_organizations_updated_at before update on public.organizations for each row execute function public.set_updated_at();
create trigger set_settings_updated_at before update on public.organization_settings for each row execute function public.set_updated_at();
create trigger set_documents_updated_at before update on public.documents for each row execute function public.set_updated_at();
create trigger set_transactions_updated_at before update on public.transactions for each row execute function public.set_updated_at();

create or replace function public.validate_transaction_references()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.category_id is not null then
    if not exists (
      select 1 from public.categories c
      where c.id = new.category_id and c.organization_id = new.organization_id
    ) then
      raise exception 'Category must belong to the same organization';
    end;
  end if;

  if new.document_id is not null then
    if not exists (
      select 1 from public.documents d
      where d.id = new.document_id and d.organization_id = new.organization_id
    ) then
      raise exception 'Document must belong to the same organization';
    end;
  end if;

  if tg_op = 'UPDATE' and old.approval_status = 'approved'
     and public.has_org_role(new.organization_id, array['member']::public.organization_role[]) then
    raise exception 'Approved transactions cannot be modified by members';
  end if;

  return new;
end;
$$;

create trigger validate_transaction before insert or update on public.transactions
for each row execute function public.validate_transaction_references();

create or replace function public.prevent_member_transaction_approval()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if public.has_org_role(new.organization_id, array['member']::public.organization_role[])
     and (
       tg_op = 'INSERT'
       or new.approval_status = 'approved'
       or (tg_op = 'UPDATE' and old.approval_status = 'approved')
     ) then
    if new.approval_status = 'approved' or
       (tg_op = 'UPDATE' and old.approval_status = 'approved') then
      raise exception 'Only owners or admins may approve or modify approved transactions';
    end if;
  end if;
  return new;
end;
$$;

create trigger prevent_member_transaction_approval before insert or update on public.transactions
for each row execute function public.prevent_member_transaction_approval();

create or replace function public.prevent_last_owner_removal()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.role = 'owner' and old.status = 'active'
     and (
       tg_op = 'DELETE'
       or new.role <> 'owner'
       or new.status <> 'active'
     ) then
    if (select count(*) from public.memberships
        where organization_id = old.organization_id
          and role = 'owner'
          and status = 'active'
          and id <> old.id) = 0 then
      raise exception 'An organization must retain at least one active owner';
    end if;
  end if;
  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

create trigger prevent_last_owner_removal before delete or update on public.memberships
for each row execute function public.prevent_last_owner_removal();

create or replace function public.validate_extraction_review()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE'
     and new.review_status = 'approved'
     and not public.has_org_role(new.organization_id, array['owner','admin']::public.organization_role[]) then
    raise exception 'Only owners or admins may approve extracted data';
  end if;
  return new;
end;
$$;

create trigger validate_extraction_review before insert or update on public.document_extractions
for each row execute function public.validate_extraction_review();

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.memberships enable row level security;
alter table public.organization_settings enable row level security;
alter table public.documents enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;
alter table public.document_extractions enable row level security;
alter table public.audit_logs enable row level security;

create policy profiles_select_own on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy organizations_select on public.organizations for select to authenticated
  using (public.is_org_member(id));
create policy organizations_insert on public.organizations for insert to authenticated
  with check (created_by = (select auth.uid()));
create policy organizations_update on public.organizations for update to authenticated
  using (public.has_org_role(id, array['owner','admin']::public.organization_role[]));
create policy organizations_delete on public.organizations for delete to authenticated
  using (public.has_org_role(id, array['owner']::public.organization_role[]));

create policy memberships_select on public.memberships for select to authenticated
  using (
    user_id = (select auth.uid())
    or public.has_org_role(organization_id, array['owner','admin']::public.organization_role[])
  );
create policy memberships_insert on public.memberships for insert to authenticated
  with check (
    public.has_org_role(organization_id, array['owner','admin']::public.organization_role[])
    and role <> 'owner'
  );
create policy memberships_update on public.memberships for update to authenticated
  using (public.has_org_role(organization_id, array['owner','admin']::public.organization_role[]))
  with check (
    public.has_org_role(organization_id, array['owner','admin']::public.organization_role[])
    and role <> 'owner'
  );
create policy memberships_delete on public.memberships for delete to authenticated
  using (public.has_org_role(organization_id, array['owner','admin']::public.organization_role[]));

create policy settings_select on public.organization_settings for select to authenticated
  using (public.is_org_member(organization_id));
create policy settings_update on public.organization_settings for update to authenticated
  using (public.has_org_role(organization_id, array['owner','admin']::public.organization_role[]))
  with check (public.has_org_role(organization_id, array['owner','admin']::public.organization_role[]));

create policy documents_select on public.documents for select to authenticated
  using (public.is_org_member(organization_id));
create policy documents_insert on public.documents for insert to authenticated
  with check (
    uploaded_by = (select auth.uid())
    and public.has_org_role(organization_id, array['owner','admin','member']::public.organization_role[])
  );
create policy documents_update on public.documents for update to authenticated
  using (public.has_org_role(organization_id, array['owner','admin','member']::public.organization_role[]))
  with check (public.has_org_role(organization_id, array['owner','admin','member']::public.organization_role[]));
create policy documents_delete on public.documents for delete to authenticated
  using (public.has_org_role(organization_id, array['owner','admin']::public.organization_role[]));

create policy categories_select on public.categories for select to authenticated
  using (public.is_org_member(organization_id));
create policy categories_insert on public.categories for insert to authenticated
  with check (public.has_org_role(organization_id, array['owner','admin','member']::public.organization_role[]));
create policy categories_update on public.categories for update to authenticated
  using (public.has_org_role(organization_id, array['owner','admin','member']::public.organization_role[]))
  with check (public.has_org_role(organization_id, array['owner','admin','member']::public.organization_role[]));
create policy categories_delete on public.categories for delete to authenticated
  using (public.has_org_role(organization_id, array['owner','admin']::public.organization_role[]));

create policy transactions_select on public.transactions for select to authenticated
  using (public.is_org_member(organization_id));
create policy transactions_insert on public.transactions for insert to authenticated
  with check (
    created_by = (select auth.uid())
    and public.has_org_role(organization_id, array['owner','admin','member']::public.organization_role[])
  );
create policy transactions_update on public.transactions for update to authenticated
  using (public.has_org_role(organization_id, array['owner','admin','member']::public.organization_role[]))
  with check (public.has_org_role(organization_id, array['owner','admin','member']::public.organization_role[]));
create policy transactions_delete on public.transactions for delete to authenticated
  using (public.has_org_role(organization_id, array['owner','admin']::public.organization_role[]));

create policy extractions_select on public.document_extractions for select to authenticated
  using (public.is_org_member(organization_id));
create policy extractions_insert on public.document_extractions for insert to authenticated
  with check (public.has_org_role(organization_id, array['owner','admin','member']::public.organization_role[]));
create policy extractions_update on public.document_extractions for update to authenticated
  using (public.has_org_role(organization_id, array['owner','admin','member']::public.organization_role[]))
  with check (public.has_org_role(organization_id, array['owner','admin','member']::public.organization_role[]));
create policy extractions_delete on public.document_extractions for delete to authenticated
  using (public.has_org_role(organization_id, array['owner','admin']::public.organization_role[]));

create policy audit_select on public.audit_logs for select to authenticated
  using (public.is_org_member(organization_id));
create policy audit_insert on public.audit_logs for insert to authenticated
  with check (
    public.is_org_member(organization_id)
    and (actor_user_id is null or actor_user_id = (select auth.uid()))
  );

revoke all on function public.is_org_member(uuid) from public;
revoke all on function public.has_org_role(uuid, public.organization_role[]) from public;
grant execute on function public.is_org_member(uuid) to authenticated, service_role;
grant execute on function public.has_org_role(uuid, public.organization_role[]) to authenticated, service_role;
