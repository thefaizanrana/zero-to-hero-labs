create table public.customers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  email text,
  phone text,
  address text,
  tax_identification_number text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customer_name_length check (char_length(name) between 1 and 200),
  constraint customer_email_length check (email is null or char_length(email) <= 320)
);

create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  email text,
  phone text,
  address text,
  tax_identification_number text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint supplier_name_length check (char_length(name) between 1 and 200),
  constraint supplier_email_length check (email is null or char_length(email) <= 320)
);

create table public.automation_workflows (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  created_by uuid not null references auth.users(id),
  name text not null,
  trigger_type text not null,
  conditions jsonb not null default '[]'::jsonb,
  actions jsonb not null default '[]'::jsonb,
  enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint workflow_name_length check (char_length(name) between 1 and 200),
  constraint workflow_conditions_array check (jsonb_typeof(conditions) = 'array'),
  constraint workflow_actions_array check (jsonb_typeof(actions) = 'array')
);

create table public.automation_executions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  workflow_id uuid not null references public.automation_workflows(id) on delete cascade,
  status text not null,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  error_message text,
  idempotency_key text not null,
  unique (workflow_id, idempotency_key),
  constraint automation_execution_status_valid check (status in ('queued', 'running', 'succeeded', 'failed', 'cancelled'))
);

create table public.integration_connections (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  provider_name text not null,
  status text not null default 'disconnected',
  scopes jsonb not null default '[]'::jsonb,
  configuration_metadata jsonb not null default '{}'::jsonb,
  connected_at timestamptz,
  disconnected_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, provider_name),
  constraint integration_status_valid check (status in ('disconnected', 'configured', 'connected', 'error')),
  constraint integration_scopes_array check (jsonb_typeof(scopes) = 'array'),
  constraint integration_metadata_object check (jsonb_typeof(configuration_metadata) = 'object')
);

create table public.subscription_plans (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  monthly_price_minor_units bigint not null default 0,
  currency char(3) not null default 'USD',
  limits jsonb not null default '{}'::jsonb,
  active boolean not null default true,
  constraint subscription_plan_limits_object check (jsonb_typeof(limits) = 'object')
);

create table public.organization_subscriptions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null unique references public.organizations(id) on delete cascade,
  plan_id uuid not null references public.subscription_plans(id),
  status text not null,
  billing_interval text not null,
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint subscription_status_valid check (status in ('trialing', 'active', 'past_due', 'cancelled', 'paused')),
  constraint subscription_interval_valid check (billing_interval in ('monthly', 'yearly'))
);

create table public.usage_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  metric_name text not null,
  quantity bigint not null,
  period_start date not null,
  period_end date not null,
  created_at timestamptz not null default now(),
  constraint usage_quantity_positive check (quantity >= 0),
  constraint usage_period_valid check (period_end >= period_start)
);

create index customers_org_name_idx on public.customers(organization_id, name);
create index suppliers_org_name_idx on public.suppliers(organization_id, name);
create index workflows_org_enabled_idx on public.automation_workflows(organization_id, enabled);
create index automation_executions_workflow_idx on public.automation_executions(workflow_id, started_at desc);
create index usage_org_period_idx on public.usage_records(organization_id, period_start desc);

alter table public.customers enable row level security;
alter table public.suppliers enable row level security;
alter table public.automation_workflows enable row level security;
alter table public.automation_executions enable row level security;
alter table public.integration_connections enable row level security;
alter table public.organization_subscriptions enable row level security;
alter table public.usage_records enable row level security;

create policy customers_select on public.customers for select to authenticated
  using (public.is_org_member(organization_id));
create policy customers_write on public.customers for all to authenticated
  using (public.has_org_role(organization_id, array['owner','admin','member']::public.organization_role[]))
  with check (public.has_org_role(organization_id, array['owner','admin','member']::public.organization_role[]));

create policy suppliers_select on public.suppliers for select to authenticated
  using (public.is_org_member(organization_id));
create policy suppliers_write on public.suppliers for all to authenticated
  using (public.has_org_role(organization_id, array['owner','admin','member']::public.organization_role[]))
  with check (public.has_org_role(organization_id, array['owner','admin','member']::public.organization_role[]));

create policy workflows_select on public.automation_workflows for select to authenticated
  using (public.is_org_member(organization_id));
create policy workflows_write on public.automation_workflows for all to authenticated
  using (public.has_org_role(organization_id, array['owner','admin']::public.organization_role[]))
  with check (public.has_org_role(organization_id, array['owner','admin']::public.organization_role[]));

create policy automation_executions_select on public.automation_executions for select to authenticated
  using (public.is_org_member(organization_id));
create policy automation_executions_insert on public.automation_executions for insert to authenticated
  with check (public.has_org_role(organization_id, array['owner','admin']::public.organization_role[]));

create policy integration_select on public.integration_connections for select to authenticated
  using (public.is_org_member(organization_id));
create policy integration_write on public.integration_connections for all to authenticated
  using (public.has_org_role(organization_id, array['owner','admin']::public.organization_role[]))
  with check (public.has_org_role(organization_id, array['owner','admin']::public.organization_role[]));

create policy subscription_select on public.organization_subscriptions for select to authenticated
  using (public.is_org_member(organization_id));
create policy subscription_owner_write on public.organization_subscriptions for all to authenticated
  using (public.has_org_role(organization_id, array['owner']::public.organization_role[]))
  with check (public.has_org_role(organization_id, array['owner']::public.organization_role[]));

create policy usage_select on public.usage_records for select to authenticated
  using (public.is_org_member(organization_id));

alter table public.subscription_plans enable row level security;
create policy subscription_plans_select on public.subscription_plans
  for select to authenticated
  using (active = true);

create or replace function public.validate_operating_domain_secrets()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if TG_TABLE_NAME = 'integration_connections'
     and new.configuration_metadata::text ~* '(password|secret|token|api[_-]?key|authorization|cookie|private[_-]?key)' then
    raise exception 'Secrets must not be stored in integration metadata';
  end if;
  if TG_TABLE_NAME = 'automation_workflows'
     and (new.conditions::text ~* '(password|secret|token|api[_-]?key|authorization|cookie)' 
          or new.actions::text ~* '(password|secret|token|api[_-]?key|authorization|cookie)') then
    raise exception 'Sensitive values are not allowed in workflow configuration';
  end if;
  return new;
end;
$$;

create trigger validate_integration_metadata
before insert or update on public.integration_connections
for each row execute function public.validate_operating_domain_secrets();

create trigger validate_workflow_configuration
before insert or update on public.automation_workflows
for each row execute function public.validate_operating_domain_secrets();
