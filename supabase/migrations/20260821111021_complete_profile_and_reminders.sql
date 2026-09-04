alter table public.profiles
  add column preferred_locations text[] not null default '{}',
  add column current_level text not null default ''
    check (current_level in ('', 'entry', 'mid', 'senior', 'lead'));

alter table public.application_events
  add column event_at timestamptz;

create index application_events_upcoming_idx
  on public.application_events(user_id, event_at)
  where event_at is not null;
