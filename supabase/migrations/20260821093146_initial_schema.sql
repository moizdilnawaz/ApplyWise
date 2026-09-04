create extension if not exists pgcrypto;

create type public.fact_kind as enum ('employment','education','project','skill','certification','achievement');
create type public.verification_state as enum ('pending','verified','rejected');
create type public.application_status as enum ('interested','tailoring','applied','screening','interview','offer','rejected','archived');
create type public.ai_run_state as enum ('queued','running','completed','failed');
create type public.plan_code as enum ('free','pro','founding');

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  headline text not null default '',
  phone text not null default '',
  linkedin_url text not null default '',
  github_url text not null default '',
  portfolio_url text not null default '',
  target_roles text[] not null default '{}',
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.documents (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('source_resume','generated_resume','cover_letter')),
  filename text not null, storage_path text not null, mime_type text not null,
  byte_size bigint not null check (byte_size between 1 and 10485760), sha256 text not null,
  parse_status text not null default 'pending' check (parse_status in ('pending','processing','completed','failed')),
  created_at timestamptz not null default now(), unique(user_id, sha256, kind)
);

create table public.career_facts (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  source_document_id uuid references public.documents(id) on delete set null,
  kind public.fact_kind not null, label text not null, detail text not null, source_excerpt text not null,
  confidence numeric(4,3) not null check (confidence between 0 and 1),
  verification_state public.verification_state not null default 'pending', usable boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.jobs (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  company text not null default '', title text not null, location text not null default '', source_url text,
  raw_description text not null check (char_length(raw_description) between 100 and 30000), normalized jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.job_analyses (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade, resume_version_id uuid,
  score smallint not null check (score between 0 and 100), score_breakdown jsonb not null,
  requirements jsonb not null, cautions jsonb not null default '[]', cache_key text not null,
  model text not null, prompt_version text not null, created_at timestamptz not null default now(),
  unique(user_id, cache_key)
);

create table public.resumes (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  name text not null, kind text not null check (kind in ('master','job_specific')),
  current_version_id uuid, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.resume_versions (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  resume_id uuid not null references public.resumes(id) on delete cascade, job_id uuid references public.jobs(id) on delete set null,
  version integer not null, content jsonb not null, accepted_changes jsonb not null default '[]', template text not null default 'clean',
  created_at timestamptz not null default now(), unique(resume_id, version)
);
alter table public.resumes add constraint resumes_current_version_fk foreign key (current_version_id) references public.resume_versions(id) on delete set null;
alter table public.job_analyses add constraint analyses_resume_version_fk foreign key (resume_version_id) references public.resume_versions(id) on delete set null;

create table public.applications (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade, resume_id uuid references public.resumes(id) on delete set null,
  status public.application_status not null default 'interested', source text not null default '', notes text not null default '',
  applied_at date, created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(user_id, job_id)
);
create table public.application_events (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  application_id uuid not null references public.applications(id) on delete cascade,
  event_type text not null, details jsonb not null default '{}', created_at timestamptz not null default now()
);
create table public.application_kits (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade, resume_version_id uuid references public.resume_versions(id) on delete set null,
  cover_letter text not null, recruiter_email text not null, linkedin_message text not null, interview_questions jsonb not null default '[]',
  accepted_changes jsonb not null default '[]',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(user_id, job_id)
);
create table public.ai_runs (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  operation text not null, state public.ai_run_state not null default 'queued', model text not null, prompt_version text not null,
  input_tokens integer, output_tokens integer, latency_ms integer, error_code text, created_at timestamptz not null default now(), completed_at timestamptz
);
create table public.usage_ledger (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  ai_run_id uuid references public.ai_runs(id) on delete set null, operation text not null,
  units integer not null check (units <> 0), reason text not null, created_at timestamptz not null default now()
);
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null default 'lemonsqueezy', provider_subscription_id text unique,
  plan public.plan_code not null default 'free', status text not null default 'inactive',
  renews_at timestamptz, ends_at timestamptz, provider_updated_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(user_id)
);
create table public.webhook_events (
  id uuid primary key default gen_random_uuid(), provider text not null, provider_event_id text not null,
  event_name text not null, payload_sha256 text not null, processed_at timestamptz, error text,
  created_at timestamptz not null default now(), unique(provider, event_name, provider_event_id)
);
create table public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  writing_style text not null default 'achievement', approval_gate boolean not null default true,
  truth_guard boolean not null default true, product_notifications boolean not null default true,
  weekly_digest boolean not null default false, updated_at timestamptz not null default now()
);
create table public.consents (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null, document_version text not null, granted boolean not null, created_at timestamptz not null default now()
);

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create or replace function private.handle_new_user()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.profiles(user_id,full_name) values(new.id,coalesce(new.raw_user_meta_data->>'full_name',''));
  insert into public.user_preferences(user_id) values(new.id);
  insert into public.subscriptions(user_id,plan,status) values(new.id,'free','active');
  return new;
end $$;
revoke execute on function private.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users for each row execute function private.handle_new_user();

create index on public.documents(user_id); create index on public.career_facts(user_id); create index on public.jobs(user_id);
create index on public.job_analyses(user_id); create index on public.resumes(user_id); create index on public.resume_versions(user_id);
create index on public.applications(user_id); create index on public.application_events(user_id); create index on public.application_kits(user_id);
create index on public.ai_runs(user_id); create index on public.usage_ledger(user_id); create index on public.consents(user_id);

do $$ declare table_name text; begin
  foreach table_name in array array['profiles','documents','career_facts','jobs','job_analyses','resumes','resume_versions','applications','application_events','application_kits','ai_runs','usage_ledger','subscriptions','user_preferences','consents'] loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('create policy %I on public.%I for select to authenticated using ((select auth.uid()) = user_id)', table_name || '_select_own', table_name);
  end loop;
  foreach table_name in array array['profiles','documents','career_facts','jobs','job_analyses','resumes','resume_versions','applications','application_events','application_kits','user_preferences','consents'] loop
    execute format('create policy %I on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)', table_name || '_insert_own', table_name);
    execute format('create policy %I on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', table_name || '_update_own', table_name);
    execute format('create policy %I on public.%I for delete to authenticated using ((select auth.uid()) = user_id)', table_name || '_delete_own', table_name);
    execute format('grant select, insert, update, delete on public.%I to authenticated', table_name);
  end loop;
end $$;

revoke truncate, references, trigger on all tables in schema public from authenticated;
revoke all on public.ai_runs, public.usage_ledger, public.subscriptions from authenticated;
grant select on public.ai_runs, public.usage_ledger, public.subscriptions to authenticated;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

alter default privileges for role postgres in schema public
  revoke select, insert, update, delete on tables from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke execute on functions from public, anon, authenticated;
alter default privileges for role postgres in schema public
  revoke usage, select on sequences from anon, authenticated;

alter table public.webhook_events enable row level security;
revoke all on public.webhook_events from anon, authenticated;
grant usage on schema public to authenticated;
revoke all on all tables in schema public from anon;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('career-documents','career-documents',false,10485760,array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do update set public=false, file_size_limit=excluded.file_size_limit, allowed_mime_types=excluded.allowed_mime_types;
create policy "storage_select_own" on storage.objects for select to authenticated using (bucket_id='career-documents' and owner_id=(select auth.uid()::text));
create policy "storage_insert_own" on storage.objects for insert to authenticated with check (bucket_id='career-documents' and (storage.foldername(name))[1]=(select auth.uid()::text));
create policy "storage_update_own" on storage.objects for update to authenticated using (bucket_id='career-documents' and owner_id=(select auth.uid()::text)) with check (bucket_id='career-documents' and owner_id=(select auth.uid()::text));
create policy "storage_delete_own" on storage.objects for delete to authenticated using (bucket_id='career-documents' and owner_id=(select auth.uid()::text));

create or replace function public.reserve_usage(requested_user_id uuid, requested_operation text, run_id uuid)
returns boolean language plpgsql security invoker set search_path='' as $$
declare used integer; allowance integer; run_operation text;
begin
  if requested_operation not in ('job_analysis','application_kit') then
    raise exception 'unsupported billable operation';
  end if;
  select operation into run_operation from public.ai_runs
    where id=run_id and user_id=requested_user_id and state='running';
  if run_operation is null or run_operation <> requested_operation then
    raise exception 'invalid AI run';
  end if;
  perform 1 from public.subscriptions where user_id=requested_user_id for update;
  select greatest(0,-coalesce(sum(units),0)) into used from public.usage_ledger
    where user_id=requested_user_id and operation=requested_operation and created_at>=date_trunc('month',now());
  select case when coalesce(s.plan,'free') in ('pro','founding') then
    case when requested_operation='job_analysis' then 30 else 15 end
    else case when requested_operation='job_analysis' then 2 else 1 end end into allowance
    from (select 1) x left join public.subscriptions s on s.user_id=requested_user_id and s.status in ('active','on_trial','past_due');
  if used>=allowance then return false; end if;
  insert into public.usage_ledger(user_id,ai_run_id,operation,units,reason)
    values(requested_user_id,run_id,requested_operation,-1,'reserve');
  return true;
end $$;
revoke all on function public.reserve_usage(uuid,text,uuid) from public, anon, authenticated;
grant execute on function public.reserve_usage(uuid,text,uuid) to service_role;

create or replace function public.refund_usage(requested_user_id uuid, run_id uuid)
returns void language plpgsql security invoker set search_path='' as $$
declare op text;
begin
  select operation into op from public.usage_ledger
    where ai_run_id=run_id and user_id=requested_user_id and reason='reserve' limit 1;
  if op is not null and not exists(
    select 1 from public.usage_ledger
      where ai_run_id=run_id and user_id=requested_user_id and reason='refund'
  ) then
    insert into public.usage_ledger(user_id,ai_run_id,operation,units,reason)
      values(requested_user_id,run_id,op,1,'refund');
  end if;
end $$;
revoke all on function public.refund_usage(uuid,uuid) from public, anon, authenticated;
grant execute on function public.refund_usage(uuid,uuid) to service_role;
