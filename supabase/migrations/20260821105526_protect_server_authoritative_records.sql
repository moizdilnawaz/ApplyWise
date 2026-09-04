revoke all on public.job_analyses, public.resume_versions, public.application_kits from authenticated;
grant select on public.job_analyses, public.resume_versions, public.application_kits to authenticated;

revoke insert, update on public.resumes from authenticated;
grant update (name, updated_at) on public.resumes to authenticated;
