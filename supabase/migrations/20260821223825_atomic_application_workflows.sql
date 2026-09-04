create or replace function public.log_application_atomic(
  requested_user_id uuid,
  requested_job_id uuid,
  requested_status public.application_status
)
returns table(id uuid, status public.application_status)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  application_id uuid;
  application_status public.application_status;
  was_inserted boolean := false;
begin
  if not exists (
    select 1 from public.jobs
    where jobs.id = requested_job_id and jobs.user_id = requested_user_id
  ) then raise exception 'job not found'; end if;

  insert into public.applications(user_id, job_id, status, updated_at)
  values(requested_user_id, requested_job_id, requested_status, now())
  on conflict (user_id, job_id) do nothing
  returning applications.id, applications.status
  into application_id, application_status;

  if application_id is null then
    select applications.id, applications.status
    into application_id, application_status
    from public.applications
    where applications.user_id = requested_user_id
      and applications.job_id = requested_job_id;
  else was_inserted := true; end if;

  if was_inserted then
    insert into public.application_events(user_id, application_id, event_type, details)
    values(requested_user_id, application_id, 'application_logged', jsonb_build_object('status', application_status));
  end if;

  return query select application_id, application_status;
end
$$;

revoke all on function public.log_application_atomic(uuid, uuid, public.application_status) from public, anon, authenticated;
grant execute on function public.log_application_atomic(uuid, uuid, public.application_status) to service_role;

create or replace function public.update_application_atomic(
  requested_user_id uuid,
  requested_application_id uuid,
  requested_status public.application_status default null,
  requested_notes text default null,
  requested_event_type text default null,
  requested_event_at timestamptz default null,
  requested_event_note text default null
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  existing_status public.application_status;
  resulting_status public.application_status;
  event_record jsonb := null;
begin
  if requested_status is null and requested_notes is null and requested_event_type is null then raise exception 'no application change supplied'; end if;
  if requested_notes is not null and char_length(requested_notes) > 10000 then raise exception 'notes are too long'; end if;
  if requested_event_type is not null and requested_event_type not in ('follow_up_planned','interview_scheduled','manual_note') then raise exception 'unsupported application event'; end if;
  if requested_event_note is not null and char_length(requested_event_note) > 1000 then raise exception 'event note is too long'; end if;

  select applications.status into existing_status
  from public.applications
  where applications.id = requested_application_id and applications.user_id = requested_user_id
  for update;
  if not found then raise exception 'application not found'; end if;

  resulting_status := coalesce(requested_status, existing_status);
  update public.applications
  set status = resulting_status,
      notes = coalesce(requested_notes, applications.notes),
      applied_at = case when requested_status = 'applied' then coalesce(applications.applied_at, current_date) else applications.applied_at end,
      updated_at = now()
  where applications.id = requested_application_id and applications.user_id = requested_user_id;

  if requested_status is not null and requested_status is distinct from existing_status then
    insert into public.application_events(user_id, application_id, event_type, details)
    values(requested_user_id, requested_application_id, 'status_changed', jsonb_build_object('status', requested_status));
  end if;

  if requested_event_type is not null then
    insert into public.application_events(user_id, application_id, event_type, event_at, details)
    values(requested_user_id, requested_application_id, requested_event_type, requested_event_at, jsonb_build_object('note', coalesce(requested_event_note, '')))
    returning jsonb_build_object('id', application_events.id, 'event_type', application_events.event_type, 'event_at', application_events.event_at, 'details', application_events.details, 'created_at', application_events.created_at)
    into event_record;
  end if;

  return jsonb_build_object('application', jsonb_build_object('id', requested_application_id, 'status', resulting_status), 'event', event_record);
end
$$;

revoke all on function public.update_application_atomic(uuid, uuid, public.application_status, text, text, timestamptz, text) from public, anon, authenticated;
grant execute on function public.update_application_atomic(uuid, uuid, public.application_status, text, text, timestamptz, text) to service_role;
