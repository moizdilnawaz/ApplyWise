create index career_facts_source_document_id_idx on public.career_facts(source_document_id);
create index job_analyses_job_id_idx on public.job_analyses(job_id);
create index job_analyses_resume_version_id_idx on public.job_analyses(resume_version_id);
create index resumes_current_version_id_idx on public.resumes(current_version_id);
create index resume_versions_job_id_idx on public.resume_versions(job_id);
create index applications_job_id_idx on public.applications(job_id);
create index applications_resume_id_idx on public.applications(resume_id);
create index application_events_application_id_idx on public.application_events(application_id);
create index application_kits_job_id_idx on public.application_kits(job_id);
create index application_kits_resume_version_id_idx on public.application_kits(resume_version_id);
create index usage_ledger_ai_run_id_idx on public.usage_ledger(ai_run_id);

create policy "webhook_events_service_role_all"
on public.webhook_events
for all
to service_role
using (true)
with check (true);
