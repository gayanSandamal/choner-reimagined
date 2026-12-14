-- A demo partner for App Review (14 December 2026).
--
-- Apple rejected 1.0 twice under 5.6 because features looked hidden. The demo
-- account arrived already paired, so a reviewer never saw onboarding, Find,
-- Match found or planning the first session. Matching could not have shown
-- them either: a reviewer abroad is more than 5 hours from every Colombo
-- member, and a sample person never accepts.
--
-- So one account (the reviewer) gets one demo partner:
--   * the demo partner waits in the pool for Running, and is the reviewer's
--     match the moment the reviewer searches on Running, wherever they are;
--   * the demo partner says yes to the match, agrees to every planning
--     suggestion and confirms the plan, each right after the reviewer acts;
--   * the demo partner is invisible to everyone else: the matcher's pool
--     leaves them out, so no real member can ever be paired with them.
--
-- reset_review_demo() puts both accounts back to the start: the reviewer
-- before onboarding, the demo partner waiting. Run it before each review.
--
-- Nothing here changes what any other account sees or does.

create table if not exists public.demo_partners (
  user_id uuid primary key references auth.users(id) on delete cascade,
  partner_for uuid not null unique references auth.users(id) on delete cascade,
  template_id uuid not null references public.challenge_templates(id),
  preferred_location text,
  created_at timestamptz not null default now(),
  check (user_id <> partner_for)
);
alter table public.demo_partners enable row level security;
revoke all on public.demo_partners from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Acting as the demo partner
-- ---------------------------------------------------------------------------
-- The plan functions read auth.uid(). To have the demo partner answer through
-- the very same functions a person would use, the caller's identity is swapped
-- for the length of one call and then put back exactly as it was. Both
-- settings auth.uid() reads are swapped.

create or replace function public.demo_as(p_uid uuid)
returns jsonb language plpgsql set search_path = public
as $$
declare
  v_saved jsonb := jsonb_build_object(
    'sub', current_setting('request.jwt.claim.sub', true),
    'claims', current_setting('request.jwt.claims', true));
begin
  perform set_config('request.jwt.claim.sub', p_uid::text, true);
  perform set_config('request.jwt.claims',
    jsonb_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  return v_saved;
end; $$;

create or replace function public.demo_restore(p_saved jsonb)
returns void language plpgsql set search_path = public
as $$
begin
  perform set_config('request.jwt.claim.sub', coalesce(p_saved ->> 'sub', ''), true);
  perform set_config('request.jwt.claims', coalesce(p_saved ->> 'claims', ''), true);
end; $$;

revoke all on function public.demo_as(uuid) from public, anon, authenticated;
revoke all on function public.demo_restore(jsonb) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 1. The matcher never sees a demo partner
-- ---------------------------------------------------------------------------
-- The live body, with one line added to the where clause.

create or replace function public.get_match_pool()
returns jsonb
language sql
stable security definer
set search_path to 'public'
as $function$
  select coalesce(jsonb_agg(to_jsonb(c) order by c."joinedPoolAt"), '[]'::jsonb)
  from (
    select
      r.user_id                                as "userId",
      r.challenge_template_id                  as "challengeTemplateId",
      (uc.custom_habit_title is not null)      as "isCustomHabit",
      t.duration_days                          as "durationDays",
      coalesce(p.accountability_style, 'encouraging') as style,
      p.timezone                               as timezone,
      p.city                                   as city,
      (extract(epoch from r.created_at) * 1000)::bigint as "joinedPoolAt",
      coalesce(p.full_name, 'Someone')         as "fullName",
      t.title                                  as habit,
      t.activity_key                           as "activityKey",
      uc.mode                                  as mode,
      uc.days_per_week                         as "daysPerWeek",
      uc.capability_value                      as "capabilityValue",
      uc.commitment_value                      as "commitmentValue",
      p.age_range                              as "ageBand",
      p.gender                                 as gender,
      (uc.gender_preference = 'same_gender_only') as "sameGenderOnly",
      uc.pace                                  as pace,
      uc.skill_level                           as "skillLevel",
      uc.court_access                          as "courtAccess",
      uc.bike_access                           as "bikeAccess",
      uc.gym_access                            as "gymAccess",
      uc.same_gym                              as "sameGym",
      uc.time_of_day                           as "timeOfDay",
      coalesce(to_jsonb(uc.specific_days), '[]'::jsonb) as "specificDays",
      coalesce((
        select jsonb_agg(lt.tag)
        from public.location_tags lt
        where lt.location_value = uc.preferred_location
      ), '[]'::jsonb)                          as "locationTags",
      coalesce((
        select jsonb_agg(jsonb_build_object(
          'question_key', cr.question_key,
          'choice_key',   cr.choice_key,
          'custom_text',  cr.custom_text))
        from public.challenge_reflections cr where cr.user_id = r.user_id
      ), '[]'::jsonb)                          as reflections,
      coalesce((
        select jsonb_agg(x.other_id)
        from (
          select case when pm.user_a = r.user_id then pm.user_b else pm.user_a end as other_id
          from public.partner_matches pm
          where (pm.user_a = r.user_id or pm.user_b = r.user_id)
            and pm.status in ('declined', 'expired', 'ended')
          union
          select ub.blocked_id from public.user_blocks ub where ub.blocker_id = r.user_id
          union
          select ub.blocker_id from public.user_blocks ub where ub.blocked_id = r.user_id
        ) x
      ), '[]'::jsonb)                          as "previouslyUnmatchedWith"
    from public.partner_match_requests r
    join public.user_challenges uc     on uc.id = r.user_challenge_id
    join public.challenge_templates t  on t.id  = r.challenge_template_id
    join public.profiles p             on p.id  = r.user_id
    where r.status = 'waiting'
      and uc.status = 'active'
      and uc.partner_state in ('finding', 'solo')
      -- A demo partner is only ever the reviewer's match (202612141000).
      and not exists (select 1 from public.demo_partners d where d.user_id = r.user_id)
  ) c;
$function$;

-- ---------------------------------------------------------------------------
-- 2. The reviewer searches → the demo partner is their match, already a yes
-- ---------------------------------------------------------------------------
-- join_match_pool marks the challenge 'finding' after writing the waiting
-- request, so that is the moment both sides are in the pool. The match is
-- written by create_partner_match, the same function the matcher uses, and
-- announced with the same wording the matcher sends.

create or replace function public.demo_match_on_search()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  d public.demo_partners;
  v_name text;
  v_habit text;
  v_ok boolean;
begin
  select * into d from public.demo_partners where partner_for = new.user_id;
  if d.user_id is null or new.challenge_template_id is distinct from d.template_id then
    return null;
  end if;

  select split_part(coalesce(full_name, 'Your match'), ' ', 1) into v_name
  from public.profiles where id = d.user_id;
  select title into v_habit from public.challenge_templates where id = d.template_id;

  v_ok := public.create_partner_match(
    new.user_id, d.user_id, d.template_id,
    null,
    v_name || ' responds to warmth rather than pressure. Based in Colombo.',
    new.user_id, 100, null, null, '["demo partner for App Review"]'::jsonb);

  if not v_ok then
    return null;
  end if;

  update public.partner_matches set b_confirmed = true, updated_at = now()
  where user_a = new.user_id and user_b = d.user_id and status = 'pending';

  begin
    perform public.notify_user(new.user_id, 'partner_matched', 'We found you a match',
      v_name || ' is doing ' || lower(coalesce(v_habit, 'the same habit'))
        || ' too. You both have 24 hours to accept.',
      '/find/match', null, null);
  exception when others then
    raise notice 'demo_match_on_search: announcement failed, match unaffected';
  end;

  return null;
end; $$;

drop trigger if exists demo_match_on_search on public.user_challenges;
create trigger demo_match_on_search
after update of partner_state on public.user_challenges
for each row
when (new.partner_state = 'finding')
execute function public.demo_match_on_search();

-- ---------------------------------------------------------------------------
-- 3. The reviewer suggests something → the demo partner agrees
-- ---------------------------------------------------------------------------

create or replace function public.demo_accept_proposal()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  v_demo uuid;
  v_saved jsonb;
begin
  -- A place is answered from pair_plans instead (demo_accept_place below):
  -- propose_plan_value marks the place 'proposed' only after this insert,
  -- which would overwrite an agreement made here.
  if new.status <> 'open'
     or new.field not in ('distance', 'cadence', 'mode', 'time', 'day_time') then
    return null;
  end if;

  select d.user_id into v_demo
  from public.demo_partners d
  join public.pair_plan_members m on m.user_id = d.user_id and m.plan_id = new.plan_id
  where d.partner_for = new.proposed_by;
  if v_demo is null then
    return null;
  end if;

  v_saved := public.demo_as(v_demo);
  begin
    perform public.accept_plan_proposal(new.id, null);
  exception when others then
    raise notice 'demo_accept_proposal: %', sqlerrm;
  end;
  perform public.demo_restore(v_saved);
  return null;
end; $$;

drop trigger if exists demo_accept_proposal on public.pair_proposals;
create trigger demo_accept_proposal
after insert on public.pair_proposals
for each row execute function public.demo_accept_proposal();

-- The place: answered once the plan itself says a place is on the table.
create or replace function public.demo_accept_place()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  v_demo uuid;
  v_proposal uuid;
  v_saved jsonb;
begin
  select d.user_id, pr.id into v_demo, v_proposal
  from public.demo_partners d
  join public.pair_plan_members m on m.user_id = d.user_id and m.plan_id = new.id
  join public.pair_proposals pr on pr.plan_id = new.id and pr.field = 'place'
   and pr.status = 'open' and pr.proposed_by = d.partner_for
  order by pr.created_at desc
  limit 1;
  if v_proposal is null then
    return null;
  end if;

  v_saved := public.demo_as(v_demo);
  begin
    perform public.accept_plan_proposal(v_proposal, null);
  exception when others then
    raise notice 'demo_accept_place: %', sqlerrm;
  end;
  perform public.demo_restore(v_saved);
  return null;
end; $$;

drop trigger if exists demo_accept_place on public.pair_plans;
create trigger demo_accept_place
after update of meeting_location_status on public.pair_plans
for each row
when (new.meeting_location_status = 'proposed')
execute function public.demo_accept_place();

-- The reviewer says hi → the demo partner answers. Planning waits for the
-- reply, so without this the reviewer stops at "Waiting for Sam to reply".
create or replace function public.demo_reply_hi()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  v_demo uuid;
  v_saved jsonb;
begin
  if new.template_key <> 'opener' then
    return null;
  end if;

  select d.user_id into v_demo
  from public.demo_partners d
  join public.pair_plan_members m on m.user_id = d.user_id and m.plan_id = new.plan_id
  where d.partner_for = new.sender_id;
  if v_demo is null then
    return null;
  end if;

  v_saved := public.demo_as(v_demo);
  begin
    perform public.send_pair_message(new.plan_id, 'lets_go');
  exception when others then
    raise notice 'demo_reply_hi: %', sqlerrm;
  end;
  perform public.demo_restore(v_saved);
  return null;
end; $$;

drop trigger if exists demo_reply_hi on public.pair_messages;
create trigger demo_reply_hi
after insert on public.pair_messages
for each row execute function public.demo_reply_hi();

revoke all on function public.demo_reply_hi() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 4. The reviewer answers their amount or confirms → the demo partner too
-- ---------------------------------------------------------------------------

create or replace function public.demo_follow_member()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  m public.pair_plan_members;
  v_saved jsonb;
begin
  select dm.* into m
  from public.demo_partners d
  join public.pair_plan_members dm on dm.user_id = d.user_id and dm.plan_id = new.plan_id
  where d.partner_for = new.user_id;
  if m.user_id is null then
    return null;
  end if;

  v_saved := public.demo_as(m.user_id);
  begin
    if new.distance_answer is not null
       and new.distance_answer is distinct from old.distance_answer
       and m.distance_answer is null then
      perform public.set_distance_answer(new.plan_id, new.distance_answer);
    end if;
    if new.confirmed_at is not null and old.confirmed_at is null and m.confirmed_at is null then
      perform public.confirm_plan(new.plan_id);
    end if;
    -- Session day: "I'm here" and "Finished" are answered the same way.
    if new.here_at is not null and old.here_at is null and m.here_at is null then
      perform public.set_arrival(new.plan_id, 'here');
    end if;
    if new.finished_at is not null and old.finished_at is null and m.finished_at is null then
      perform public.finish_session(new.plan_id);
    end if;
  exception when others then
    raise notice 'demo_follow_member: %', sqlerrm;
  end;
  perform public.demo_restore(v_saved);
  return null;
end; $$;

drop trigger if exists demo_follow_member on public.pair_plan_members;
create trigger demo_follow_member
after update of distance_answer, confirmed_at, here_at, finished_at on public.pair_plan_members
for each row execute function public.demo_follow_member();

-- Session day: the reviewer shows their code → the demo partner scans it.
create or replace function public.demo_scan_code()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  v_demo uuid;
  v_saved jsonb;
begin
  select d.user_id into v_demo
  from public.demo_partners d
  join public.pair_plan_members m on m.user_id = d.user_id and m.plan_id = new.id
  where d.partner_for = new.qr_issued_by;
  if v_demo is null then
    return null;
  end if;

  v_saved := public.demo_as(v_demo);
  begin
    perform public.verify_session_qr('choner:plan:' || new.id || ':' || new.qr_nonce);
  exception when others then
    raise notice 'demo_scan_code: %', sqlerrm;
  end;
  perform public.demo_restore(v_saved);
  return null;
end; $$;

drop trigger if exists demo_scan_code on public.pair_plans;
create trigger demo_scan_code
after update of qr_nonce on public.pair_plans
for each row
when (new.qr_nonce is not null and new.status = 'confirmed')
execute function public.demo_scan_code();

revoke all on function public.demo_scan_code() from public, anon, authenticated;

revoke all on function public.demo_match_on_search() from public, anon, authenticated;
revoke all on function public.demo_accept_proposal() from public, anon, authenticated;
revoke all on function public.demo_accept_place() from public, anon, authenticated;
revoke all on function public.demo_follow_member() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 5. Back to the start
-- ---------------------------------------------------------------------------
-- Service role only. Takes the reviewer and the demo partner back to the
-- beginning: the reviewer signed in but before onboarding, the demo partner
-- waiting in the pool for the reviewer's search. Touches no other account.

create or replace function public.reset_review_demo()
returns jsonb language plpgsql security definer set search_path = public
as $$
declare
  d public.demo_partners;
  v_uc uuid;
  v_saved jsonb;
  v_ids uuid[];
begin
  select * into d from public.demo_partners limit 1;
  if d.user_id is null then
    raise exception 'no demo partner set up';
  end if;
  v_ids := array[d.user_id, d.partner_for];

  delete from public.pair_plans where user_a = any(v_ids) or user_b = any(v_ids);
  delete from public.partner_matches where user_a = any(v_ids) or user_b = any(v_ids);
  delete from public.partnerships where user_a = any(v_ids) or user_b = any(v_ids);
  delete from public.partner_match_requests where user_id = any(v_ids);
  delete from public.partner_search_attempts where user_id = any(v_ids);
  delete from public.partner_nudges where from_user_id = any(v_ids) or to_user_id = any(v_ids);
  delete from public.user_challenges where user_id = any(v_ids);
  delete from public.challenge_reflections where user_id = any(v_ids);
  delete from public.notifications where user_id = any(v_ids);
  delete from public.session_shares where user_id = any(v_ids);
  delete from public.milestones where shared_by = any(v_ids);
  delete from public.challenge_invites where invited_by = any(v_ids);
  delete from public.user_blocks where blocker_id = any(v_ids) or blocked_id = any(v_ids);

  -- The reviewer: signed in, before onboarding. Name and sign-in untouched.
  update public.profiles
  set onboarding_complete = false,
      primary_goal = null, main_struggle = null, stress_level = null,
      accountability_style = null, age_range = null, gender = null,
      avatar_url = null, photo_status = 'no_photo', photo_confirmed_at = null,
      updated_at = now()
  where id = d.partner_for;

  -- The demo partner: onboarded, on the habit, waiting for the reviewer.
  update public.profiles
  set onboarding_complete = true, accountability_style = 'encouraging',
      age_range = '25-34', city = 'Colombo', updated_at = now()
  where id = d.user_id;

  v_saved := public.demo_as(d.user_id);
  begin
    v_uc := public.start_user_challenge(d.user_id, d.template_id, 'partner', null);
    perform public.join_match_pool(
      v_uc, 'Asia/Colombo', 'together', d.preferred_location, 'no_preference',
      'moderate', null, null, null, null, null, null, false);
  exception when others then
    perform public.demo_restore(v_saved);
    raise;
  end;
  perform public.demo_restore(v_saved);

  update public.user_challenges set time_of_day = 'morning' where id = v_uc;

  return jsonb_build_object('ok', true, 'demo_challenge', v_uc);
end; $$;

revoke all on function public.reset_review_demo() from public, anon, authenticated;
grant execute on function public.reset_review_demo() to service_role;

notify pgrst, 'reload schema';
