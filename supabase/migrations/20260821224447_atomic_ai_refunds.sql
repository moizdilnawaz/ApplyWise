create or replace function public.fail_ai_run_and_refund(
  requested_user_id uuid,
  run_id uuid,
  requested_error_code text,
  requested_latency_ms integer
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  run_operation text;
begin
  select ai_runs.operation into run_operation
  from public.ai_runs
  where ai_runs.id = run_id and ai_runs.user_id = requested_user_id
  for update;
  if not found then raise exception 'AI run not found'; end if;

  update public.ai_runs
  set state = 'failed',
      error_code = left(coalesce(requested_error_code, 'generation_failed'), 100),
      latency_ms = greatest(0, requested_latency_ms),
      completed_at = now()
  where ai_runs.id = run_id and ai_runs.user_id = requested_user_id;

  if exists (
    select 1 from public.usage_ledger
    where usage_ledger.ai_run_id = run_id
      and usage_ledger.user_id = requested_user_id
      and usage_ledger.reason = 'reserve'
  ) and not exists (
    select 1 from public.usage_ledger
    where usage_ledger.ai_run_id = run_id
      and usage_ledger.user_id = requested_user_id
      and usage_ledger.reason = 'refund'
  ) then
    insert into public.usage_ledger(user_id, ai_run_id, operation, units, reason)
    values(requested_user_id, run_id, run_operation, 1, 'refund');
  end if;
end
$$;

revoke all on function public.fail_ai_run_and_refund(uuid, uuid, text, integer) from public, anon, authenticated;
grant execute on function public.fail_ai_run_and_refund(uuid, uuid, text, integer) to service_role;
