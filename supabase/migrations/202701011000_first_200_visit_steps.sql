-- Four more steps for the join page counter: did a visitor really see it?
--
-- The Dec 2026 boost brought 753 page opens from the Instagram and Facebook
-- apps and 12 game starts. "welcome" is counted when the page runs, which does
-- not say whether anyone looked. These do:
--   seen    the start card is drawn and the page is visible on screen
--   stay3   it has been visible for 3 seconds
--   stay10  it has been visible for 10 seconds
--   touch   first touch anywhere on the game page
-- Same rules as before: no id, no cookie, once per page load.
alter table public.first200_steps drop constraint if exists first200_steps_step_check;
alter table public.first200_steps add constraint first200_steps_step_check check (step in
  ('welcome','t1','goal','struggle','agegender','mode','location','activity','confirm',
   'game','game_done','reserve','seen','stay3','stay10','touch'));
