create table public.namedrop_shortlists (
  id uuid primary key default gen_random_uuid(),
  invite_token uuid unique,
  invite_expires timestamptz
);

create table public.namedrop_shortlist_members (
  shortlist_id uuid not null references public.namedrop_shortlists(id) on delete cascade,
  user_id uuid primary key references auth.users(id) on delete cascade
);
create index namedrop_shortlist_members_list on public.namedrop_shortlist_members (shortlist_id);

create table public.namedrop_shared_picks (
  shortlist_id uuid not null references public.namedrop_shortlists(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  added_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (shortlist_id, name, added_by)
);

alter table public.namedrop_shortlists enable row level security;
alter table public.namedrop_shortlist_members enable row level security;
alter table public.namedrop_shared_picks enable row level security;
revoke all on public.namedrop_shortlists, public.namedrop_shortlist_members, public.namedrop_shared_picks from anon, authenticated;
grant select on public.namedrop_shortlist_members to authenticated;
grant select, insert, delete on public.namedrop_shared_picks to authenticated;
create policy "Read own membership" on public.namedrop_shortlist_members for select
  to authenticated using (user_id = (select auth.uid()));
create policy "Members read shared picks" on public.namedrop_shared_picks for select
  to authenticated using (shortlist_id in (select shortlist_id from public.namedrop_shortlist_members));
create policy "Members add their own shared picks" on public.namedrop_shared_picks for insert
  to authenticated with check (
    shortlist_id in (select shortlist_id from public.namedrop_shortlist_members)
    and added_by = (select auth.uid())
  );
create policy "Members remove their own shared picks" on public.namedrop_shared_picks for delete
  to authenticated using (
    shortlist_id in (select shortlist_id from public.namedrop_shortlist_members)
    and added_by = (select auth.uid())
  );

create function public.namedrop_invite()
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  account_id uuid := auth.uid();
  list_id uuid;
  token uuid := pg_catalog.gen_random_uuid();
begin
  if account_id is null then
    raise exception 'Sign in first' using errcode = '42501';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(account_id::text, 1));
  select shortlist_id into list_id from public.namedrop_shortlist_members where user_id = account_id;
  if list_id is null then
    insert into public.namedrop_shortlists default values returning id into list_id;
    insert into public.namedrop_shortlist_members values (list_id, account_id);
  end if;
  perform 1 from public.namedrop_shortlists where id = list_id for update;
  if (select count(*) from public.namedrop_shortlist_members where shortlist_id = list_id) >= 2 then
    raise exception 'Your shortlist already has two members';
  end if;
  update public.namedrop_shortlists
    set invite_token = token, invite_expires = now() + interval '24 hours' where id = list_id;
  return token;
end;
$$;

create function public.namedrop_join(token uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  account_id uuid := auth.uid();
  list_id uuid;
begin
  if account_id is null then
    raise exception 'Sign in first' using errcode = '42501';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(account_id::text, 1));
  select id into list_id from public.namedrop_shortlists
    where invite_token = token and invite_expires > now() for update;
  if list_id is null then
    raise exception 'This invite has expired or has already been used';
  end if;
  if exists (select 1 from public.namedrop_shortlist_members where user_id = account_id) then
    raise exception 'You already belong to a shortlist';
  end if;
  if (select count(*) from public.namedrop_shortlist_members where shortlist_id = list_id) >= 2 then
    raise exception 'This shortlist already has two members';
  end if;
  insert into public.namedrop_shortlist_members values (list_id, account_id);
  update public.namedrop_shortlists set invite_token = null, invite_expires = null where id = list_id;
end;
$$;

revoke all on function public.namedrop_invite(), public.namedrop_join(uuid) from public, anon;
grant execute on function public.namedrop_invite(), public.namedrop_join(uuid) to authenticated;
