create table public.tailoring_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade,
  source_resume_version_id uuid references public.resume_versions(id) on delete set null,
  state text not null default 'generating'
    check (state in ('generating','ready','failed','kit_generating','consumed')),
  fact_set_hash text not null,
  model text not null,
  prompt_version text not null,
  validation_version text not null default 'truth-guard-v1',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, job_id)
);

create table public.tailoring_changes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id uuid not null references public.tailoring_sessions(id) on delete cascade,
  section text not null check (section in ('summary','skills','experience','projects')),
  original_text text not null,
  proposed_text text not null,
  user_text text,
  rationale text not null,
  fact_ids uuid[] not null check (cardinality(fact_ids) > 0),
  decision text not null default 'pending' check (decision in ('pending','accepted','rejected')),
  validated boolean not null default false,
  validation_errors jsonb not null default '[]',
  edit_count smallint not null default 0 check (edit_count between 0 and 10),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index tailoring_sessions_user_id_idx on public.tailoring_sessions(user_id);
create index tailoring_sessions_job_id_idx on public.tailoring_sessions(job_id);
create index tailoring_sessions_source_resume_version_id_idx on public.tailoring_sessions(source_resume_version_id);
create index tailoring_changes_user_id_idx on public.tailoring_changes(user_id);
create index tailoring_changes_session_id_idx on public.tailoring_changes(session_id);
create unique index one_master_resume_per_user_idx on public.resumes(user_id) where kind='master';

alter table public.tailoring_sessions enable row level security;
alter table public.tailoring_changes enable row level security;

create policy "tailoring_sessions_select_own"
on public.tailoring_sessions for select to authenticated
using ((select auth.uid()) = user_id);

create policy "tailoring_changes_select_own"
on public.tailoring_changes for select to authenticated
using ((select auth.uid()) = user_id);

revoke all on public.tailoring_sessions, public.tailoring_changes from anon, authenticated;
grant select on public.tailoring_sessions, public.tailoring_changes to authenticated;
grant all on public.tailoring_sessions, public.tailoring_changes to service_role;

create or replace function public.reserve_usage(requested_user_id uuid, requested_operation text, run_id uuid)
returns boolean language plpgsql security invoker set search_path='' as $$
declare used integer; allowance integer; run_operation text;
begin
  if requested_operation not in ('job_analysis','resume_tailoring','application_kit') then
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
    from (select 1) x left join public.subscriptions s
      on s.user_id=requested_user_id and s.status in ('active','on_trial','past_due');
  if used>=allowance then return false; end if;
  insert into public.usage_ledger(user_id,ai_run_id,operation,units,reason)
    values(requested_user_id,run_id,requested_operation,-1,'reserve');
  return true;
end $$;

revoke all on function public.reserve_usage(uuid,text,uuid) from public, anon, authenticated;
grant execute on function public.reserve_usage(uuid,text,uuid) to service_role;
