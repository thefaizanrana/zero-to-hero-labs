create table public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'New conversation',
  summary text,
  pinned boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ai_conversation_title_length check (char_length(title) between 1 and 200),
  constraint ai_conversation_summary_length check (summary is null or char_length(summary) <= 5000)
);

create table public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  role text not null,
  content text not null,
  sources jsonb not null default '[]'::jsonb,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint ai_message_role_valid check (role in ('user', 'assistant', 'system')),
  constraint ai_message_content_length check (char_length(content) between 1 and 20000),
  constraint ai_message_sources_array check (jsonb_typeof(sources) = 'array'),
  constraint ai_message_metadata_object check (jsonb_typeof(metadata) = 'object')
);

create table public.ai_action_requests (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  requested_by uuid not null references auth.users(id),
  action_type text not null,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'prepared',
  idempotency_key text not null,
  created_at timestamptz not null default now(),
  executed_at timestamptz,
  constraint ai_action_type_valid check (
    action_type in ('prepare_report', 'prepare_transaction', 'prepare_document_approval')
  ),
  constraint ai_action_status_valid check (status in ('prepared', 'confirmed', 'executed', 'cancelled', 'failed')),
  constraint ai_action_payload_object check (jsonb_typeof(payload) = 'object'),
  unique (organization_id, idempotency_key)
);

create table public.ai_usage (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id),
  provider_name text not null,
  model_name text not null,
  input_tokens integer,
  output_tokens integer,
  estimated_cost_minor_units bigint,
  created_at timestamptz not null default now(),
  constraint ai_usage_tokens_positive check (
    (input_tokens is null or input_tokens >= 0)
    and (output_tokens is null or output_tokens >= 0)
  )
);

create index ai_conversations_org_user_idx
  on public.ai_conversations(organization_id, user_id, updated_at desc);
create index ai_messages_conversation_created_idx
  on public.ai_messages(conversation_id, created_at);
create index ai_action_org_status_idx
  on public.ai_action_requests(organization_id, status, created_at desc);
create index ai_usage_org_created_idx
  on public.ai_usage(organization_id, created_at desc);

alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;
alter table public.ai_action_requests enable row level security;
alter table public.ai_usage enable row level security;

create policy ai_conversations_select on public.ai_conversations
  for select to authenticated
  using (
    user_id = (select auth.uid())
    and public.is_org_member(organization_id)
  );
create policy ai_conversations_insert on public.ai_conversations
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and public.is_org_member(organization_id)
  );
create policy ai_conversations_update on public.ai_conversations
  for update to authenticated
  using (
    user_id = (select auth.uid())
    and public.is_org_member(organization_id)
  )
  with check (
    user_id = (select auth.uid())
    and public.is_org_member(organization_id)
  );
create policy ai_conversations_delete on public.ai_conversations
  for delete to authenticated
  using (
    user_id = (select auth.uid())
    and public.is_org_member(organization_id)
  );

create policy ai_messages_select on public.ai_messages
  for select to authenticated
  using (
    exists (
      select 1
      from public.ai_conversations c
      where c.id = conversation_id
        and c.user_id = (select auth.uid())
        and c.organization_id = ai_messages.organization_id
    )
    and public.is_org_member(organization_id)
  );
create policy ai_messages_insert on public.ai_messages
  for insert to authenticated
  with check (
    exists (
      select 1
      from public.ai_conversations c
      where c.id = conversation_id
        and c.user_id = (select auth.uid())
        and c.organization_id = ai_messages.organization_id
    )
    and public.is_org_member(organization_id)
  );

create policy ai_action_select on public.ai_action_requests
  for select to authenticated
  using (
    requested_by = (select auth.uid())
    and public.is_org_member(organization_id)
  );
create policy ai_action_insert on public.ai_action_requests
  for insert to authenticated
  with check (
    requested_by = (select auth.uid())
    and public.has_org_role(organization_id, array['owner','admin','member']::public.organization_role[])
  );
create policy ai_action_update on public.ai_action_requests
  for update to authenticated
  using (
    requested_by = (select auth.uid())
    and public.is_org_member(organization_id)
  )
  with check (
    requested_by = (select auth.uid())
    and public.is_org_member(organization_id)
  );

create policy ai_usage_select on public.ai_usage
  for select to authenticated
  using (
    user_id = (select auth.uid())
    and public.is_org_member(organization_id)
  );

create or replace function public.validate_ai_action_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.payload::text ~* '(password|secret|token|api[_-]?key|authorization|cookie)' then
    raise exception 'Sensitive values are not allowed in AI action payloads';
  end if;

  if tg_op = 'UPDATE' then
    if old.status = 'executed' then
      raise exception 'Executed AI actions cannot be modified';
    end if;
    if old.status = 'prepared'
       and new.status not in ('confirmed', 'cancelled') then
      raise exception 'Invalid AI action status transition';
    end if;
    if old.status = 'confirmed'
       and new.status not in ('executed', 'cancelled', 'failed') then
      raise exception 'Invalid AI action status transition';
    end if;
    if new.status = 'executed'
       and old.status <> 'confirmed' then
      raise exception 'AI actions must be confirmed before execution';
    end if;
    if new.status = 'executed'
       and new.action_type in ('prepare_transaction', 'prepare_document_approval')
       and not public.has_org_role(new.organization_id, array['owner','admin']::public.organization_role[]) then
      raise exception 'Sensitive AI actions require owner or admin approval';
    end if;
  end if;

  if tg_op = 'UPDATE' and new.status = 'executed' and new.executed_at is null then
    new.executed_at = now();
  end if;
  return new;
end;
$$;

create trigger validate_ai_action_request
before insert or update on public.ai_action_requests
for each row execute function public.validate_ai_action_request();
