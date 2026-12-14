-- How far into the join.choner.io form visitors get.
--
-- Cloudflare shows visits but not steps, because the whole form is one page.
-- This counts each step a visitor reaches, once per page load. No id, no
-- cookie, no name or email: a row is only "someone reached step X at time T",
-- plus whether they came through an in-app browser (Instagram, Facebook) and
-- the ?src= tag if the link carried one.
--
-- The page calls log_first200_step() with the publishable key. Nobody can read
-- the table through the API: RLS is on with no policies, and only the function
-- (security definer) writes to it.

create table if not exists public.first200_steps (
  id     bigint generated always as identity primary key,
  at     timestamptz not null default now(),
  step   text not null check (step in
           ('welcome','t1','goal','struggle','agegender','mode','location','activity','confirm')),
  inapp  text check (inapp in ('instagram','facebook','other')),
  src    text check (char_length(src) <= 40)
);

create index if not exists first200_steps_at_idx on public.first200_steps (at);

alter table public.first200_steps enable row level security;
revoke all on public.first200_steps from public, anon, authenticated;

create or replace function public.log_first200_step(p_step text, p_inapp text default null, p_src text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  -- A flood guard, not a precise limit: the form has never had more than a
  -- few hundred visits a day, so 2,000 rows in an hour is someone scripting it.
  if (select count(*) from public.first200_steps where at > now() - interval '1 hour') >= 2000 then
    return;
  end if;
  insert into public.first200_steps (step, inapp, src)
  values (
    p_step,
    case when p_inapp in ('instagram','facebook','other') then p_inapp end,
    left(nullif(p_src, ''), 40)
  );
exception when check_violation then
  return;  -- an unknown step name is ignored, never an error the page sees
end;
$$;

revoke all on function public.log_first200_step(text, text, text) from public;
grant execute on function public.log_first200_step(text, text, text) to anon, authenticated;
