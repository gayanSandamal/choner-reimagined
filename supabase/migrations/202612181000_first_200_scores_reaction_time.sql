-- The Reflex Challenge scores a reaction time instead of points (18 Dec 2026).
--
-- The score is now the average of three stage times in milliseconds, lower is
-- better: Catch (average catch time plus 100 ms per early or missed tap), Quick
-- Fire (average time from a dot appearing to the tap plus 20 ms per missed tap)
-- and Find them (time to the right tap plus 500 ms per wrong pick). The page
-- shows it in seconds with three decimals.
--
-- The table had no rows when this ran, so it is rebuilt rather than migrated.
-- Everything else from 202612171000 stays: one row per player keeping their
-- best, names read from the registration at query time, RLS on with no
-- policies, and the same three functions (submit takes the stage times now).

drop function if exists public.submit_first200_score(uuid, integer, integer, integer);
drop function if exists public.get_first200_board(uuid, integer);
drop function if exists public.attach_first200_score(uuid, text);
drop table if exists public.first200_scores;

create table public.first200_scores (
  id              uuid primary key default gen_random_uuid(),
  player          uuid not null unique,
  reflex_ms       integer not null,
  catch_ms        integer not null,
  fire_ms         integer not null,
  find_ms         integer not null,
  tag             integer not null default (1000 + floor(random() * 9000))::integer,
  plays           integer not null default 1,
  registration_id uuid references public.prelaunch_registrations(id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  -- Faster than 100 ms on a phone screen is not a person. The upper limits
  -- leave room for a slow player and for the penalties.
  constraint catch_range check (catch_ms between 100 and 3000),
  constraint fire_range  check (fire_ms  between 100 and 3000),
  constraint find_range  check (find_ms  between 120 and 30000),
  constraint reflex_avg  check (reflex_ms = round((catch_ms + fire_ms + find_ms) / 3.0))
);

create index first200_scores_board_idx on public.first200_scores (reflex_ms, created_at);
create index first200_scores_updated_idx on public.first200_scores (updated_at);
create index first200_scores_registration_idx on public.first200_scores (registration_id);

alter table public.first200_scores enable row level security;
revoke all on public.first200_scores from public, anon, authenticated;

-- Save a game. Keeps the player's best (lowest) time; counts every play.
-- Returns the best time and its rank, or null when the save was refused.
create function public.submit_first200_score(
  p_player uuid, p_catch_ms integer, p_fire_ms integer, p_find_ms integer)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.first200_scores;
  v_ms  integer;
begin
  if p_player is null
     or p_catch_ms is null or p_catch_ms not between 100 and 3000
     or p_fire_ms  is null or p_fire_ms  not between 100 and 3000
     or p_find_ms  is null or p_find_ms  not between 120 and 30000 then
    return null;
  end if;
  -- A flood guard, not a precise limit: 3,000 saves in an hour is a script.
  if (select count(*) from public.first200_scores where updated_at > now() - interval '1 hour') >= 3000 then
    return null;
  end if;
  -- A game takes well over 20 seconds, so a quicker second save is a script.
  if exists (select 1 from public.first200_scores
             where player = p_player and updated_at > now() - interval '20 seconds') then
    return null;
  end if;

  v_ms := round((p_catch_ms + p_fire_ms + p_find_ms) / 3.0);

  insert into public.first200_scores as s (player, reflex_ms, catch_ms, fire_ms, find_ms)
  values (p_player, v_ms, p_catch_ms, p_fire_ms, p_find_ms)
  on conflict (player) do update set
    plays      = s.plays + 1,
    updated_at = now(),
    reflex_ms  = least(s.reflex_ms, excluded.reflex_ms),
    catch_ms   = case when excluded.reflex_ms < s.reflex_ms then excluded.catch_ms else s.catch_ms end,
    fire_ms    = case when excluded.reflex_ms < s.reflex_ms then excluded.fire_ms  else s.fire_ms  end,
    find_ms    = case when excluded.reflex_ms < s.reflex_ms then excluded.find_ms  else s.find_ms  end
  returning * into v_row;

  return json_build_object(
    'best', v_row.reflex_ms,
    'rank', (select count(*) + 1 from public.first200_scores
             where reflex_ms < v_row.reflex_ms
                or (reflex_ms = v_row.reflex_ms and created_at < v_row.created_at)));
end;
$$;

-- The board, fastest first: the top p_limit (at most 100) plus the caller's
-- own row. "score" is the reaction time in ms. Ties go to whoever set it first.
create function public.get_first200_board(p_player uuid default null, p_limit integer default 50)
returns table (rank bigint, label text, score integer, me boolean)
language sql
stable
security definer
set search_path = public
as $$
  with ranked as (
    select s.player, s.reflex_ms,
           row_number() over (order by s.reflex_ms, s.created_at) as rank,
           coalesce(nullif(split_part(trim(r.full_name), ' ', 1), ''), 'Player ' || s.tag) as label
    from public.first200_scores s
    left join public.prelaunch_registrations r on r.id = s.registration_id
  )
  select rank, left(label, 20), reflex_ms, (player = p_player) as me
  from ranked
  where rank <= least(greatest(coalesce(p_limit, 50), 1), 100)
     or player = p_player
  order by rank;
$$;

-- Unchanged from 202612171000: link a player's row to their registration,
-- proved by the claim token the signup returns to their browser.
create function public.attach_first200_score(p_player uuid, p_token text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_reg uuid;
begin
  if p_player is null or p_token is null or length(p_token) < 20 then
    return;
  end if;
  select id into v_reg from public.prelaunch_registrations where claim_token = p_token;
  if v_reg is null then
    return;
  end if;
  update public.first200_scores set registration_id = null
   where registration_id = v_reg and player <> p_player;
  update public.first200_scores set registration_id = v_reg
   where player = p_player;
end;
$$;

revoke all on function public.submit_first200_score(uuid, integer, integer, integer) from public;
revoke all on function public.get_first200_board(uuid, integer) from public;
revoke all on function public.attach_first200_score(uuid, text) from public;
grant execute on function public.submit_first200_score(uuid, integer, integer, integer) to anon, authenticated;
grant execute on function public.get_first200_board(uuid, integer) to anon, authenticated;
grant execute on function public.attach_first200_score(uuid, text) to anon, authenticated;
