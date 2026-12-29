-- Growth OS v1.7 core schema
-- Apply with: supabase db push
create extension if not exists pgcrypto;

create type public.org_role as enum ('owner', 'admin', 'analyst', 'viewer');
create type public.integration_status as enum ('pending', 'connected', 'expired', 'error', 'disabled');
create type public.ingest_method as enum ('api', 'csv', 'xlsx', 'manual', 'webhook');
create type public.report_period as enum ('weekly', 'monthly', 'yearly');

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.org_role not null default 'analyst',
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create table public.stores (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  platform text not null,
  domain text,
  market_code text not null default 'CO',
  currency_code char(3) not null default 'COP',
  timezone text not null default 'America/Bogota',
  is_active boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, platform, domain, market_code)
);

create table public.integrations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  store_id uuid references public.stores(id) on delete cascade,
  provider text not null,
  display_name text not null,
  status public.integration_status not null default 'pending',
  external_account_id text,
  scopes text[] not null default '{}',
  access_token_ciphertext text,
  refresh_token_ciphertext text,
  token_expires_at timestamptz,
  last_synced_at timestamptz,
  last_error text,
  config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, store_id, provider, external_account_id)
);

create table public.sync_runs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  integration_id uuid references public.integrations(id) on delete set null,
  provider text not null,
  status text not null check (status in ('queued','running','succeeded','partial','failed','cancelled')),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  records_read integer not null default 0,
  records_written integer not null default 0,
  error_message text,
  metadata jsonb not null default '{}'::jsonb
);

create table public.ingest_batches (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  store_id uuid references public.stores(id) on delete set null,
  method public.ingest_method not null,
  source text not null,
  file_name text,
  file_hash text,
  status text not null default 'received' check (status in ('received','processing','processed','partial','failed')),
  row_count integer not null default 0,
  accepted_count integer not null default 0,
  rejected_count integer not null default 0,
  metadata jsonb not null default '{}'::jsonb,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.metric_facts (
  id bigint generated always as identity primary key,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  store_id uuid references public.stores(id) on delete set null,
  integration_id uuid references public.integrations(id) on delete set null,
  ingest_batch_id uuid references public.ingest_batches(id) on delete set null,
  source text not null,
  source_record_key text not null,
  metric_date date not null,
  market_code text not null default 'CO',
  currency_code char(3),
  channel text,
  campaign_id text,
  campaign_name text,
  adset_id text,
  adset_name text,
  ad_id text,
  ad_name text,
  product_id text,
  product_name text,
  customer_key text,
  metric_name text not null,
  metric_value numeric not null,
  dimensions jsonb not null default '{}'::jsonb,
  attribution_model text,
  created_at timestamptz not null default now(),
  unique (organization_id, source, source_record_key, metric_name, metric_date)
);

create index metric_facts_org_date_idx on public.metric_facts (organization_id, metric_date desc);
create index metric_facts_store_date_idx on public.metric_facts (store_id, metric_date desc);
create index metric_facts_metric_idx on public.metric_facts (organization_id, metric_name, metric_date desc);
create index metric_facts_campaign_idx on public.metric_facts (organization_id, campaign_id, metric_date desc);

create table public.report_runs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  store_id uuid references public.stores(id) on delete set null,
  period public.report_period not null,
  date_from date not null,
  date_to date not null,
  status text not null default 'queued' check (status in ('queued','running','completed','failed')),
  title text,
  summary jsonb not null default '{}'::jsonb,
  report_payload jsonb not null default '{}'::jsonb,
  file_path text,
  generated_at timestamptz,
  created_at timestamptz not null default now(),
  check (date_to >= date_from)
);

create table public.alerts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  store_id uuid references public.stores(id) on delete cascade,
  severity text not null check (severity in ('info','warning','critical')),
  category text not null,
  title text not null,
  description text not null,
  metric_name text,
  observed_value numeric,
  baseline_value numeric,
  status text not null default 'open' check (status in ('open','acknowledged','resolved','dismissed')),
  detected_at timestamptz not null default now(),
  resolved_at timestamptz,
  metadata jsonb not null default '{}'::jsonb
);

create or replace function public.is_org_member(p_org uuid)
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.organization_members m
    where m.organization_id = p_org and m.user_id = (select auth.uid())
  );
$$;

create or replace function public.has_org_role(p_org uuid, p_roles public.org_role[])
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.organization_members m
    where m.organization_id = p_org
      and m.user_id = (select auth.uid())
      and m.role = any(p_roles)
  );
$$;

revoke all on function public.is_org_member(uuid) from public;
revoke all on function public.has_org_role(uuid, public.org_role[]) from public;
grant execute on function public.is_org_member(uuid) to authenticated;
grant execute on function public.has_org_role(uuid, public.org_role[]) to authenticated;

alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.stores enable row level security;
alter table public.integrations enable row level security;
alter table public.sync_runs enable row level security;
alter table public.ingest_batches enable row level security;
alter table public.metric_facts enable row level security;
alter table public.report_runs enable row level security;
alter table public.alerts enable row level security;

create policy "org members can read organizations"
on public.organizations for select to authenticated
using (public.is_org_member(id));

create policy "members can read their memberships"
on public.organization_members for select to authenticated
using (public.is_org_member(organization_id));

create policy "members can read stores"
on public.stores for select to authenticated
using (public.is_org_member(organization_id));
create policy "admins can manage stores"
on public.stores for all to authenticated
using (public.has_org_role(organization_id, array['owner','admin']::public.org_role[]))
with check (public.has_org_role(organization_id, array['owner','admin']::public.org_role[]));

create policy "members can read integrations metadata"
on public.integrations for select to authenticated
using (public.is_org_member(organization_id));
create policy "admins can manage integrations"
on public.integrations for all to authenticated
using (public.has_org_role(organization_id, array['owner','admin']::public.org_role[]))
with check (public.has_org_role(organization_id, array['owner','admin']::public.org_role[]));

create policy "members can read sync runs"
on public.sync_runs for select to authenticated
using (public.is_org_member(organization_id));
create policy "members can read ingest batches"
on public.ingest_batches for select to authenticated
using (public.is_org_member(organization_id));
create policy "members can read metrics"
on public.metric_facts for select to authenticated
using (public.is_org_member(organization_id));
create policy "members can read reports"
on public.report_runs for select to authenticated
using (public.is_org_member(organization_id));
create policy "members can read alerts"
on public.alerts for select to authenticated
using (public.is_org_member(organization_id));

create view public.integration_directory
with (security_invoker = true)
as
select id, organization_id, store_id, provider, display_name, status,
       external_account_id, scopes, token_expires_at, last_synced_at,
       last_error, created_at, updated_at
from public.integrations;

grant select on public.organizations, public.organization_members, public.stores,
  public.sync_runs, public.ingest_batches, public.metric_facts,
  public.report_runs, public.alerts, public.integration_directory to authenticated;

grant select (id, organization_id, store_id, provider, display_name, status,
  external_account_id, scopes, token_expires_at, last_synced_at, last_error,
  created_at, updated_at) on public.integrations to authenticated;
grant usage, select on sequence public.metric_facts_id_seq to authenticated;

-- Store writes are granted to authenticated clients but restricted by owner/admin RLS policies.
grant insert, update, delete on public.stores to authenticated;
