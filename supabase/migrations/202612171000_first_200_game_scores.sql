-- Scores from the Reflex Challenge, the game that opens join.choner.io.
--
-- One row per player, keeping their best score. A player is a random id the
-- page makes and keeps in the browser (localStorage). It is never sent back
-- to anyone else: the board returns a rank, a label and a score, nothing that
-- could be used to post as someone else.
--
-- A score is saved the moment the game ends, before any signup. When that
-- player then registers, attach_first200_score() links the row to their
-- registration, and the board shows their first name read from the
-- registration at query time. Nothing personal is copied into this table, so
-- deleting a registration (on delete set null) puts the row back to
-- "Player 4821".
--
-- RLS is on with no policies. The page reaches the table only through the
-- three security definer functions below, with the publishable key, like
-- log_first200_step().

create table if not exists public.first200_scores (
  id              uuid primary key default gen_random_uuid(),
  player          uuid not null unique,
  score           integer not null,
  catch_pts       integer not null,
  fire_pts        integer not null,
  find_pts        integer not null,
  -- The number in "Player 4821" for a row with no registration yet.
  tag             integer not null default (1000 + floor(random() * 9000))::integer,
  plays           integer not null default 1,
  registration_id uuid references public.prelaunch_registrations(id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  -- The game's own limits: Catch is 5 x 100, Find them is 300 + 150, and
  -- Quick Fire is 20 a hit plus 5 a combo hit, which no one reaches 1,000 of
  -- in ten seconds.
  constraint catch_range check (catch_pts between 0 and 500),
  constraint fire_range  check (fire_pts  between 0 and 1000),
  constraint find_range  check (find_pts  between 0 and 450),
  constraint score_sum   check (score = catch_pts + fire_pts + find_pts)
);

create index if not exists first200_scores_board_idx
  on public.first200_scores (score desc, created_at);
create index if not exists first200_scores_updated_idx
  on public.first200_scores (updated_at);
create index if not exists first200_scores_registration_idx
  on public.first200_scores (registration_id);

alter table public.first200_scores enable row level security;
revoke all on public.first200_scores from public, anon, authenticated;

-- The flow counter learns the game's steps: the game started, the score
-- screen was reached, and Reserve my spot was tapped.
alter table public.first200_steps drop constraint if exists first200_steps_step_check;
alter table public.first200_steps add constraint first200_steps_step_check check (step in
  ('welcome','t1','goal','struggle','agegender','mode','location','activity','confirm',
   'game','game_done','reserve'));

-- ---------------------------------------------------------------------------
-- Save a score. Keeps the player's best; counts every play. Returns the best
-- score and its rank, or null when the score was refused.
create or replace function public.submit_first200_score(
  p_player uuid, p_catch integer, p_fire integer, p_find integer)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.first200_scores;
begin
  if p_player is null
     or p_catch is null or p_catch not between 0 and 500
     or p_fire  is null or p_fire  not between 0 and 1000
     or p_find  is null or p_find  not between 0 and 450 then
    return null;
  end if;

  -- A flood guard, not a precise limit: the page has had a few hundred visits
  -- a day, so 3,000 saves in an hour is someone scripting it.
  if (select count(*) from public.first200_scores where updated_at > now() - interval '1 hour') >= 3000 then
    return null;
  end if;

  -- A game takes well over 20 seconds, so a second save sooner than that from
  -- the same player is a script.
  if exists (select 1 from public.first200_scores
             where player = p_player and updated_at > now() - interval '20 seconds') then
    return null;
  end if;

  insert into public.first200_scores as s (player, score, catch_pts, fire_pts, find_pts)
  values (p_player, p_catch + p_fire + p_find, p_catch, p_fire, p_find)
  on conflict (player) do update set
    plays      = s.plays + 1,
    updated_at = now(),
    score      = greatest(s.score, excluded.score),
    catch_pts  = case when excluded.score > s.score then excluded.catch_pts else s.catch_pts end,
    fire_pts   = case when excluded.score > s.score then excluded.fire_pts  else s.fire_pts  end,
    find_pts   = case when excluded.score > s.score then excluded.find_pts  else s.find_pts  end
  returning * into v_row;

  return json_build_object(
    'best', v_row.score,
    'rank', (select count(*) + 1 from public.first200_scores
             where score > v_row.score
                or (score = v_row.score and created_at < v_row.created_at)));
end;
$$;

-- ---------------------------------------------------------------------------
-- The board: the top p_limit (at most 100), plus the caller's own row if it
-- falls below them. Ties go to whoever set the score first.
create or replace function public.get_first200_board(p_player uuid default null, p_limit integer default 50)
returns table (rank bigint, label text, score integer, me boolean)
language sql
stable
security definer
set search_path = public
as $$
  with ranked as (
    select s.player, s.score,
           row_number() over (order by s.score desc, s.created_at) as rank,
           coalesce(nullif(split_part(trim(r.full_name), ' ', 1), ''), 'Player ' || s.tag) as label
    from public.first200_scores s
    left join public.prelaunch_registrations r on r.id = s.registration_id
  )
  select rank, left(label, 20), score, (player = p_player) as me
  from ranked
  where rank <= least(greatest(coalesce(p_limit, 50), 1), 100)
     or player = p_player
  order by rank;
$$;

-- ---------------------------------------------------------------------------
-- Link a player's score to their registration once they sign up. The claim
-- token proves the registration is theirs: the signup endpoint returns it only
-- to the browser that registered. Returns nothing either way, so it cannot be
-- used to test tokens. A registration names one row: playing on a second
-- phone moves the name to that phone's row.
create or replace function public.attach_first200_score(p_player uuid, p_token text)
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
