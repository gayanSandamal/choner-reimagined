-- choner is free (decided 2 December 2026). The paid "Pro" plan was scaffolded
-- in May and switched off in July, but its pieces stayed: an empty
-- subscriptions table, the is_premium() check that read it, and an
-- is_premium flag on challenge templates that was false on all 24. Nothing
-- in the app reads any of them since build 13. Production had 0 subscription
-- rows when this was written.
--
-- Apply only once build 13 is the build in both stores: build 12 still opens
-- a realtime channel on subscriptions.

drop function if exists public.is_premium(uuid);
drop table if exists public.subscriptions;
alter table public.challenge_templates drop column if exists is_premium;
