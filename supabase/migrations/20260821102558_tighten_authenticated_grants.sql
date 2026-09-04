revoke truncate, references, trigger on all tables in schema public from authenticated;

revoke all on public.ai_runs, public.usage_ledger, public.subscriptions from authenticated;
grant select on public.ai_runs, public.usage_ledger, public.subscriptions to authenticated;
