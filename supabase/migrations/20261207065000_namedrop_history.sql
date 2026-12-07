create table public.namedrop_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  event_id text not null check (char_length(event_id) <= 64),
  change jsonb not null check (
    jsonb_typeof(change) = 'object'
    and change ? 'kind'
    and change->>'kind' in ('rate', 'unrate', 'save', 'fresh', 'import', 'reset')
    and octet_length(change::text) <= 1048576
  ),
  created_at timestamptz not null default now(),
  unique (user_id, event_id)
);

create index namedrop_events_user_order on public.namedrop_events (user_id, id);

alter table public.namedrop_events enable row level security;
revoke all on public.namedrop_events from anon, authenticated;
grant select on public.namedrop_events to authenticated;
create policy "Read own events" on public.namedrop_events for select
  to authenticated using (user_id = (select auth.uid()));
create function public.namedrop_append_events(expected_user uuid, entries jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare
  account_id uuid := auth.uid();
begin
  if account_id is null or account_id is distinct from expected_user then
    raise exception 'Sign in to save picks' using errcode = '42501';
  end if;

  if jsonb_typeof(entries) is distinct from 'array' or jsonb_array_length(entries) > 25 then
    raise exception 'Invalid batch' using errcode = '22023';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(account_id::text, 0));
  insert into public.namedrop_events (user_id, event_id, change)
    select account_id, entry->>'event_id', entry->'change'
    from pg_catalog.jsonb_array_elements(entries) with ordinality as item(entry, position)
    order by position
    on conflict (user_id, event_id) do nothing;
end;
$$;

revoke all on function public.namedrop_append_events(uuid, jsonb) from public, anon;
grant execute on function public.namedrop_append_events(uuid, jsonb) to authenticated;
