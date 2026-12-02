# Decisions Log

Running record of conclusions reached in working sessions with Claude Code. Not a polished spec — see `docs/` for those. Gitignored: local-only, not part of the committed history.

---

## 2026-09-18 — Track A (daily loop) takes priority over Track B (matching/onboarding polish)

**Context:** The recent build cycle (capability/beginner/commitment model, nine activities, location tag system, Find tab redesign — see `Choner_Claude_Code_Master_Briefing.md`) improved matching and onboarding, but none of it touches what happens *after* two people are paired. Asel (LAN) had earlier flagged, as a condition for getting to "100 real users, not friends, not family," that the app currently ends right where the product should begin: no photo check-in, no way to see a partner showed up, no shared visual proof of streak.

**Two tracks identified:**
- **Track A — the daily loop.** Photo check-in, partner-showed-up visibility, shared streak proof. Flagged as urgent months ago (Asel's "100 real users" ask). Neither track depends on the other being done first.
- **Track B — matching/onboarding polish.** Just completed. Makes matching smarter and onboarding better, but doesn't touch post-pairing behavior.

**Tension:** Sophisticated matching is close to wasted effort with no working daily loop — you could pair someone successfully and the product still ends there. Conversely, the old crude matching logic isn't good enough to launch to strangers either. Both are real and well-specified; the master briefing deliberately didn't rank them.

**Conclusion:** Track A (daily loop) is the more urgent of the two, given Asel's specific ask was real users who will not stick around without something to do together daily. Track B's matching work remains necessary before a stranger-facing launch, but is not the next thing to build.

**Decided by:** user + Gayan (confirmed explicitly in conversation, not left ambiguous in the briefing doc).

---

## 2026-09-18 — Partner communication: scoping the daily-loop problem

**Context:** Track A's daily loop needs matched partners to coordinate specifics of their activity/goal (time, location, whether today's session is happening) — but the ask is explicitly **not** a general chat service.

**Options considered:** see conversation for full write-up (structured shared "today's plan" object, canned quick-replies for logistics, scoped/rate-limited free text, async voice notes, or a layered combination). Recommendation given: solve the coordination need structurally first (shared plan object + canned quick-replies), defer open-ended free text given stranger-pairing moderation/safety cost. No final decision recorded yet — pending user/Gayan sign-off.

---

## 2026-09-19 — Artifact vs app audit: what was fixed, what was deferred

**Fixed (uncommitted, for local testing):** bottom nav resized to the artifact (pill ~66pt, 22px icons, 10px labels, no active dot, inactive icons white / labels 40%); both bars now float (tab bar is an absolute overlay 16pt off the bottom, screens use top-edge safe area only and pad for the pill; top bar margin 14 to 6 with its shadow drawn over content); splash is now the wordmark "choner." only; welcome is now logo image (`assets/choner-logo.png`, extracted from the artifact) + two-line tagline, existing Sign in / Sign up / invite-code buttons kept.

**Deferred:** Home prompt (starting point). Root cause found: onboarding step 8 writes `commitment_value`, and `get_starting_point_status` treats a non-null commitment as "already answered", so the prompt never fires after onboarding. Needs a migration with its own "answered" marker. Not done, do not run `npm run reset:challenges` to work around it (wipes everyone's check-ins on the shared DB).

**Decided / no change:** button glow stays. `theme.shadow.glow` already equals the artifact's button shadow (0 10px 26px rgba(253,91,1,.32)). Confirm-password on sign-up and back buttons on sign-in/sign-up already exist in the app; the artifact's sign-up lacks confirm-password, so the app is right.

**Known follow-ups:** native OS splash (`app.json` splash image) still shows the old heart mark and needs a rebuild + new asset to match; the traced `chonerMarkXml` logo has dark speckle fringes on light backgrounds (still used by the onboarding animated logo).

---

## 2026-09-19 — Sign-in / sign-up rebuilt to the artifact

Earlier note that "confirm password and back buttons already exist" was true for the fields but missed the point: the user wanted the screens to match the artifact. Rebuilt both: floating navy top bar with back arrow + title ("Log in" / "Create account"), light headline with bold tail, labelled 16pt-radius inputs with eye toggle, gradient button with glow, and a text link to the other screen (replaces the outline button). Confirm password kept (artifact lacks it, app is right). Switching between the two screens uses `replace` so the back button doesn't loop. Forgot-password, reset-password and verify-email still use the old layout.

---

## 2026-09-21 — Find flow (Running) prototype

Built an interactive artifact from `Choner_Find_Tab_Full_Flow_Running.md`: https://claude.ai/artifact/YLKUahXoetAvC6JK2Kzw7M. 25 screens across phases P1 to P10 with a shared negotiation component and a "View as" toggle for Dinesh / Gayan.

**Open questions raised by the spec (not resolved):** (1) Phase 2 says "only three fields" but lists two, gender preference and area. (2) The "Finish" tap is a proposed resolution, not confirmed. (3) No fallback defined when someone declines the phone-number exchange. (4) Effort conflicts (Easy vs Steady): the prototype omits "meet in the middle" because the levels are adjacent, which is my call.

**Copy changes vs the spec:** emoji replaced with line icons and em dashes removed, per the design system rules.

---

## 2026-09-21 — Find flow prototype: effort step removed, photos added

Removed "What kind of run sounds good?" (Phase 7) and its conflict screen from the Running find flow. After distance or duration is agreed the flow goes straight to Together / Together, Apart. Effort no longer appears in the confirmation, day-of or finish screens. Phases renumbered: mode is P7, Together is 8A, Together Apart is 8B, completion is P9 (the source spec still uses the old numbers and still contains Phase 7). Both partners' profile photos now appear on Match found, Choner steps in, Finish, and both completion states (partner's photo dimmed until they check in). Photos are illustrated placeholders until real images are supplied.

---

## 2026-09-22 — Find flow prototype: 20-point review round

Applied Dinesh's 20 review points to the Find flow artifact (same URL, version 4). Decisions baked in:
- Mode names: "Run together" and "Run separately, together" (replaces "Together, Apart"). Description: "Go for your run without meeting up, but stay accountable to each other."
- Meeting place is a typed free-text suggestion. One person suggests, the other says "Sounds good" or suggests another; after two proposals "Need help choosing a place?" hands off to Choner/founders. Recorded (tracked): location_suggested_by, location_final, number_of_location_proposals, location_agreed_without_founder_help, founder_help_required. Stored at minimum: meeting_location_name, meeting_location_text, meeting_location_status. The artifact shows these live in the notes panel on the Where screen.
- Time is a day selector plus a time input everywhere (together, separately-together, and rescheduling).
- Back button steps out of a sub-state first (a suggestion being typed or sent, a photo prompt), then returns to the previous screen.
- "Doing it later" tells the partner it will be done later today, then a button marks it complete and notifies them.
- "Can't today" opens a day/time picker with the line "Your partner is counting on you."
- Say Hi has a single opener: "Hey, ready to do this?" (replies unchanged).
- Names and photos follow whoever is looking (View as).

---

## 2026-09-22 — Find/Challenges split, Report & Block, and remaining discussion items built into the artifact

Same artifact URL (version 5): https://claude.ai/artifact/YLKUahXoetAvC6JK2Kzw7M. Major reorganization plus the confirmed items from the prior discussion round.

**Find/Challenges tab split (option a from the walkthrough):** Landing through Match Found stays in Find (P1-P3). A new screen, "Plan your first run" (C1), sits between Find's hand-off and Say Hi — it's a genuinely new sub-state Challenges doesn't have yet ("partnered, first session not agreed"), gating the TODAY card the way `challenges.tsx` currently doesn't. Say Hi through completion (C2-C7, phases 6A/6B) now render under the Challenges bottom-nav tab. Find gets a new post-pairing purpose: a "You're all set" hand-off (mirrors the real `find.tsx` PairedState) plus a link to a new view-only "Also running" screen.

**"Also doing this" feed:** scoped to anyone with Running as their current active challenge, app-wide, no location filter (confirmed over pool-only or geo-scoped). Profile picture (initials avatar) + first name + what they've committed to. No tap-through, no message, no match action. Flagged as needing a real empty/sparse-state design before shipping, given likely low per-activity counts at ~100 users.

**Report & Block:** built into the artifact per `Choner_Report_Block_Spec.md`. Option A category list (flat, no visual distinction) confirmed. Report reachable from Match Found via an inline link; Block+Report reachable via a "···" menu from Say Hi onward. Both route to a single "ended" screen whose copy is proven symmetric via the View-as toggle — the neutral "This match has ended" line never changes regardless of viewer, only the actor's own confirmation line differs (and only for the actor).

**Phone exchange removed:** the whole "Want to exchange phone numbers?" screen is gone, superseded by the temporary in-app chat decision. Confirm screen now shows "A quick chat opens once you're both at the meeting place." plus the standing safety line "For your safety, keep the conversation in the app and hold off on sharing personal details." (also shown on Say Hi). The temporary chat itself is explicitly NOT modelled in this artifact — it's a real app feature to spec and build separately.

**Google Places (illustrative):** the Where field now shows a live-filtered suggestion dropdown from a small canned Colombo place list as the type-ahead stands in for the real Google Places Autocomplete call. Confirmed direction: restrict via `locationRestriction` to a Colombo bounding box, proxied through a new Supabase edge function so the API key never ships client-side.

**Photo privacy copy (confirmed, changed):** "Only visible to each other as a view-once photo after you've both shared. Saved to your profile."

**Share to inspire:** done-b (You both showed up) now has a Share to inspire / Not now choice, previewing what posts to Community using MilestoneRow's exact pattern (overlapping avatars, plain-language line, badge). Confirmed trigger: every time both partners complete a session together, not just streak/full-completion milestones — this needs a new trigger added to the real `SharePrompt` component, in addition to its existing ones.

**Reschedule reuse confirmed:** the "Won't be able to make it today" path (from the day-of three-option notification) reuses the existing "Can't today" reschedule UI rather than a second build, and the temporary chat stays open until both sides confirm the new time, not the instant one taps reschedule. Noted in the Day of screen's notes, not modelled step-by-step since it depends on the chat feature.

---

## 2026-09-22 — Match Found bug fix (dual-sided accept) + report scoping

Same artifact URL (version 6): https://claude.ai/artifact/YLKUahXoetAvC6JK2Kzw7M.

**Bug fixed:** Match Found previously tracked one shared "accepted" flag, so there was no way for Gayan to accept independently — a real gap, not just a display issue. Acceptance is now tracked per person; switching View as shows each side's own accept/decline screen. Added the missing "Find someone else" (declines this match, stays in the pool) and "Stop looking" (leaves the pool) actions to the waiting-for-partner state, matching the real find.tsx. Added a line describing the push notification that would summon the other person to their own accept screen in the real app (not modelled as a literal notification, since the artifact has no push).

**Report category restriction, confirmed:** Fake profile / Something else only until the pair has actually met (QR scan for Run together, or a first check-in for Run separately, together) — then all six categories. No one-liners anywhere, per instruction to keep it simple. Category set is computed globally (one `metUp()` check) so it applies consistently everywhere Report opens, not just Match Found.

**Find tab is now truly persistent:** "Matched" (renamed from the old one-time "You're all set" hand-off) is reachable right after both accept, shows the partner's photo, and carries the Report/Block menu. It's grouped under Find itself now (P4/P5) rather than a separate "after pairing" group, and sits right after Match Found in the phase order — reflecting that this is what Find always shows once paired, not a one-off screen.

**Copy:** "Something not right? Report" -> "Report". Decline copy confirmed: "No problem, we'll keep looking for someone else who fits." — shown once on arrival at Searching after declining, not built as a separate confirmation screen (noted for the real app, not modelled as its own artifact screen per instruction).

---

## 2026-09-23 — 16-point copy/UX round, two real bugs fixed, locked for the actual build

Same artifact URL (version 7): https://claude.ai/artifact/YLKUahXoetAvC6JK2Kzw7M.

**Real bugs found and fixed (apply to the actual app build too, not just the prototype):**
- Chat bubbles in Say Hi were hardcoded to always show Dinesh's message on the right, regardless of viewer &mdash; correct for Dinesh, backwards for Gayan. Fixed: bubble side now follows whoever is looking; your own message is always on the right.
- The distance-selection screen ("How far would you like to run?") wrote to one shared variable regardless of viewer, so a value picked while looking as Dinesh could bleed into what Gayan's screen showed. Fixed: only the person actually answering can edit their own value; the partner's screen shows their already-recorded answer, read-only.
- "I'm on my way" / "I'm here" on the day-of screen was a single shared flag, not tracked per person &mdash; one person tapping it would incorrectly show as both having arrived. Now tracked independently per person.

**Behavior changes:**
- Searching: replaced "usually a day or two" with "we'll notify you the moment we find a match," and after a wait (5s in the demo, standing in for a longer real wait) the copy shifts to make clear closing the app is fine. Back button added (was missing).
- Match Found: acceptance is asymmetric and independent per person (already fixed last round); this round adds the heading change and drops the "Your match" eyebrow.
- Day of: requires both people to confirm they're at the meeting place before anything happens. Only then does the temporary chat open, followed by a separate, explicit "Open QR verification" button &mdash; QR no longer auto-opens the instant one person taps "I'm here."
- Confirm screen: removed the "Jump to the day" shortcut. Nothing fast-forwards a real user to the day of.
- Distance only for Running/Jogging, Walking and Cycling &mdash; no duration option for these activities.
- "Also doing this" broadened from same-activity-only to everyone active on Choner, any activity, per your explicit reversal of the earlier same-activity-only decision. Button renamed to "See Who Else Is Here."

**Copy locked in:** "You found a Match." (Match Found), "You found your Match." (Say Hi), "Someone else is looking for you too." (Find landing, no onboarding data fabricated), "Report" (was "Something not right? Report"). Removed one-liners: "Partners on Running. Track it from Challenges." (redundant with the Go to Challenges button), "Find handed you off the moment you both accepted..." (Plan your first run), "View only. There's no way to message or match with anyone here." (Also doing this).

## 2026-09-24 — Onboarding partner path resolved; custom habits removed

Context: the onboarding "How do you want to do this?" screen let "Find the right partner" bypass the Find tab (no gender preference or area, different searching experience). Reference: Choner_Onboarding_Partner_Path_Resolution.md.

Decisions (Dinesh):
- The choice screen itself is unchanged. What changes is what happens after a card is tapped.
- Invite completes inside onboarding: share a link (WhatsApp, Messages, Copy link) with an editable default message built from the challenge, e.g. "Dinesh is challenging you to run 3 kms, 3x a week. Are you up for it?", then "Invite sent", then Home (Invited state). Email stays as an optional second way (assumed, not explicitly confirmed).
- Find becomes a two-screen detour: (1) "Have you done this before?" (capability, or beginner start), (2) gender preference + area. Then straight into the shared radar in its searching state, then Home (Finding state). One shared radar component for onboarding and the Find tab.
- The onboarding Starting point screen (how much, how often) IS the commitment answer. The Find detour asks capability only. This makes the earlier "Home prompt suppressed by setChallengeTarget" behaviour expected rather than a bug.
- Backing out of the detour saves the answers; Home and the Find tab show "Finish setting up your search" and resume.
- Custom habit creation ("+ Create your own") is removed from the flow, along with the custom-habit branches (skip target, hide Find).
- Three searches a day still applies to both entry points.
Open: ending destination after the radar (Home assumed), matching-time copy ("usually a day or two" vs notify-on-match), final invite message wording.

## 2026-09-25 — Home tab restructured (Choner_Home_Tab_Product_Structure_MVP.md)

Implemented in the app-flow prototype (https://claude.ai/artifact/4Sk5AwVK4f4BouSWks8gon). Home is a state, not a dashboard. Order: greeting, Your Choner (hero), Shared Relationship, Choner Pulse, Recent Choner Activity, Coming Up.

Hero states: A no partner (Find my partner), B partner found (Plan your first run), C planned (View commitment), D together on the day (I'm on my way, I'm here, QR, Finish), E separately on the day (Start my run, then You both showed up), F nothing due (You're all set + next commitment), plus post-completion (You both showed up + kept count + next commitment).
Streak = one shared commitment completed by BOTH people, shown as "N commitments kept". Never "N day streak".
"See who else is here" stays on the Find tab only. Challenges owns "what have I committed to" (active, upcoming, past).
Removed from Home: daily log-a-task list, check-ins timeline, "Running late today?" note, photo-proof camera (day-of flow in Challenges). Solo users cannot log (consistent with "no Solo mode").
Onboarding cadence options changed to 1x, 2x, 3x a week, Daily (doc example is "Run 2x this week").

Assumptions / open (flagged in the prototype notes):
- Pulse + Recent Activity numbers must be real aggregates, never invented; need a minimum threshold and an early-days fallback. Pulse categories do not cover habit challenges (water, breathing, journaling).
- Doc is silent on the "Your reason" line and the community share prompt: kept as one slim line / shown only after a completion at 7+ kept. Confirm or remove.
- How the second weekly session is scheduled (assumed: picked in the plan step, same time).
- Whether a missed commitment resets the "in a row" count.
- Emoji in the doc replaced by line icons per the design system; no wave in the greeting.
- Pulse heading: five options; "Choner is moving" used. Option 2 clashes with the Recent Activity heading.
- Final visual for the evolving shared relationship left for later (placeholder heart).

## 2026-09-25 (later) — Photo screen, solo removed, copy and location fixes

Applied to the app-flow prototype and, where relevant, the Find and Challenges prototype.
- New onboarding screen AFTER the Reveal: live camera photo (camera only, no gallery), with "Set up later". Status stored as photo_confirmed / no_photo. Shown as "Photo confirmed" / "No photo yet", never "verified". Profile offers "Add your photo" if skipped. Source: Choner_31_Changes_Full_Detail.md #1 #2, Branch Plan Branch 3.
- Solo mode removed: no "Continue solo, for now". Everyone chooses Invite or Find. (The "I'll explore on my own" skip on the onboarding intro is a different thing and was left; confirm.)
- Partner-choice subtitle now "Choner works better when someone is counting on you."
- Invite option sub text: "A friend or sibling, anyone on the same path." (same wording on the invite screen)
- Removed "You can invite someone any time from Home."
- The long dash character is removed everywhere in copy (replaced with commas, colons or full stops).
- Find locations: max 2, closable chips, keyboard closes after a pick, suggestions only appear once typing starts. "Typical Pace" removed from every activity (it does not exist in either prototype, so only the app needs the removal).
- Challenge screen: title "Pick what you'll start with"; the "Seven days, one habit..." line removed; custom challenge creation removed everywhere.
- Secondary CTAs on Home/invite (Resend, See your journey, Change the plan) moved to the orange gradient button; SIGN UP and BACK TO SIGN IN stay outlined as in the app.

## 2026-09-25 (later) — Home states artifact + Choner Pulse and Just Happened

Built a standalone interactive Home prototype covering every state (Choner_Home_Choner_Pulse_Live_Moments_MVP.md + the earlier Home structure doc).
- Home flow: header, Your First / Next Commitment, Shared Heart / Relationship, Choner Pulse, Just Happened, Coming Up.
- Choner Pulse is ONE card (replaces "Choner is moving" + "People are showing up"): big count, four tappable activity tiles (open Find filtered to that activity), optional daily summary chips (+8 commitments, +2 new pairs, +5 completed). No profiles in the Pulse.
- Just Happened: short rotating visual moments (pair graphic, counts), not a feed.
- Heart stays: "You + ?" before a partner, "You + Gayan" after; the heart grows at 1, 5, 10, 25, 50 commitments kept.
- Home "Why" line and SharePrompt are not in the doc's Home flow and are not in this prototype. Confirm whether they return elsewhere.
Open: Pulse/Just Happened numbers must be real aggregates with a minimum threshold (a Quiet variant is drawn); "Moved", "Missed", "Challenge complete" and "Match ended" states are derived, not in the doc; what happens to the partner when a challenge completes.

## 2026-09-25 (later) — Home vs other tabs: ownership decisions

One owner per function; Home shows status and the next action, and opens the owner's screen.
- Day-of (I'm on my way, I'm here, QR, Start my run, Finish): Challenges owns. Home is a shortcut. One-tap actions (I'm on my way, I'm here, Finish, Accept a moved plan) work inline on Home and call the same action as Challenges. QR and "Start my run" open the Challenges screens.
- Planning and recovery (Plan, Move it): Challenges owns; Home buttons open the Challenges screen.
- Searching: Home shows only a small pulsing "Searching" indicator that opens Find. Find owns the radar and Stop looking. No second radar on Home.
- "Find my partner" on Home opens the Find tab and starts the search. Invite stays a small share sheet on Home.
- Coming Up is removed from Home (Challenges owns upcoming commitments).
- "Choose a challenge" opens the Challenges browse screen.
- "See your journey" stays a Home-only screen (decided against merging with Challenges history; watch for drift with Challenges' past-commitments list).
- Just Happened stays anonymous system counts. Community stays user-shared and named. Home never shows Community posts.
Build note: one shared component and route per function; the other tab renders an entry point.

## 2026-09-25 (later) — Home layout tweaks
- "Choner Pulse" heading in title case (not all caps); "Just Happened" set the same way for consistency.
- Home order is now: greeting, the shared heart (on top), Your First / Next Commitment, Choner Pulse, Just Happened. This differs from the earlier doc order (commitment before heart).
- Just Happened is a square, dark navy card, live (changes by itself), and not tappable.
- Top bar and bottom nav both float: content scrolls beneath them, no white layer behind. (Home prototype only so far; the app-flow and Find prototypes still use the old fixed bars.)

## 2026-09-25 (later) — Tab order and badges
- Tab order is now Home, Find, Challenges, Community (was Home, Challenges, Find, Community). Reason: acquisition first, the product loop (find someone, then commit, then show up). Trade-off noted: a returning paired user's two most-used tabs are no longer adjacent.
- Badges (small orange dot on the tab icon): Find when a search has a match to accept; Challenges when a step needs the user today (plan the first run, planned run on the day, "your turn", a moved plan, a missed session); Home never.
- Added a "Match to accept" state in the Home prototype (Find owns accepting; Home points to it).
- Applied the new tab order to all three prototypes. Badges exist in the Home prototype only.

## 2026-09-26 — Challenges tab spec (Choner_Challenges_Tab_Product_UX_Specification_MVP.md): first decisions

Cross-reference of the spec against the app found the spec uses a different product unit from the code (7-day challenge + daily task check-in). Decisions (Dinesh):
- Unit of progress: a shared commitment (a session, e.g. "Run 2x this week"), as in the spec.
- Streak: number of commitments BOTH partners completed, as in the spec. Not days.
- Sessions: several per week. When one session is completed, the next session's plan comes up immediately, with the streak visual.
- Cadence: 1x, 2x or 3x a week.
- Solo mode: removed everywhere (code still has partner_state 'solo', the solo panel, "Half a heart is still a start", "Solo" page label).
- History: a list of finished challenges, not tappable (keeps today's behaviour, overrides the spec's tappable history).
- One-sided miss: needed. A simple screen, and the miss is recorded (today only a check-in choice exists, no record).
- Journey timeline: not needed at this stage.
- Remove all overlaps with other tabs and all duplicates (solo panel invite/find, finding "invite instead", invited resend links, MatchBanner, SharePrompt on both Home and Challenges, daily Mark as done on both Home and Challenges, etc.).
Next: go section by section (spec needs, overlaps, bugs, spec gaps, order) and decide how to build each.

### Section 1 decisions (what the spec needs that doesn't exist) — 2026-09-26
- Duration: rolling weekly, no end date. Continues with the same partner until someone ends it.
- Weeks: calendar weeks, Monday to Sunday. Week 1 starts on the day both accept and runs to that Sunday; after that, full Mon to Sun weeks.
- Short week 1: the target scales to the days left (e.g. 2x a week, matched on Friday = 1 session in week 1; never an impossible week).
- Planning: one session at a time. As soon as a session is completed, the next session's plan comes up immediately, with the streak visual.
- Miss: a session is missed if a person hasn't checked in by midnight of the planned day, in their own local time. "Doing it later" counts if done before midnight. If either misses, the shared streak ends (subject to repair).
- One-sided miss screen: the person who missed sees "What happened?" with the existing reasons (too tired, no time, weather, work, not feeling well, something else) + an optional line; recorded. Then "Plan the next one". The partner sees e.g. "Dinesh missed this one. Your streak ended at 6. Ready for the next one?"
- Streak repair: after a miss, both see "Repair your streak with Gayan". They plan one extra session within 3 days; if BOTH complete it, the streak continues (the miss stays recorded). Otherwise it ends. One repair per week.
- Move: needs both to agree. If the other doesn't answer before the original day ends, the original plan stands (miss rules apply). Cancel: needs both; recorded as cancelled; no streak change either way.
- Streak numbers: current streak only ("6 commitments kept"; "Your streak ended at 6. Ready for the next one?"). No best/total yet.
- Detail screens: one Session Details screen only (day, time, place, mode, You/Gayan status, one action: view plan / open today's session / move / cancel). No commitment-level screen. History rows stay non-tappable.
- Ending: "End this challenge" in the challenge's menu; either person can end. Goes to History as "Ended"; neutral copy "This challenge has ended." Changing activity or cadence = end, then start a new one.
- MVP activity list (every activity gets weekly sessions, together or separately):
  Running, Jogging, Yoga, Walking, Cycling, Workouts.
  Workouts are not home-only: they can be done together at a meetup or separately anywhere. Exercises:
  Push-ups (standard, reps e.g. 20), Squats (bodyweight, reps e.g. 30), Lunges (walking, reps per leg), Sit-ups (reps e.g. 30),
  Pull-ups (reps e.g. 10), Plank (standard, time e.g. 60 sec), Burpees (reps e.g. 15), Jumping jacks (reps or time),
  Stretching routine (general, time e.g. 10 min).
  Dropped for MVP: Gym/weight training, Badminton, Futsal, Indoor cricket, and all habit challenges (water, breathing, journaling, no caffeine, wind-down walk, bedtime stretch).
  Note: Pull-ups are back in (they had been cut earlier to avoid an equipment filter).

### Section 2 decisions (overlaps with other tabs) — 2026-09-26
Rule: one owner per function, no duplicates.
- Challenges tab shows NO partner discovery: remove the solo panel (Invite someone / Find a partner), the finding "Invite someone you know instead" link, and the invited "Resend invite / Invite someone else" links. Challenges only shows the partner status (Searching / Pending / You + Gayan).
- MatchBanner removed from Challenges: accepting a match is Find's job; Challenges shows "Waiting for Gayan to accept" as a status.
- Nudge and "Running late today?": both live on the Session Details screen only (and the day-of flow), tied to that session. Neither on Home nor on the Challenges tab surface.
- Report / Block: Find owns the full menu on the partner card. Session Details keeps a small "Report a problem" link (same sheet) so safety is reachable at a meetup.
- One active challenge per user for MVP. Remove "Find another partner" (Find) and the Browse challenges entry points on Home and Find. A new challenge is started only after the current one is ended, from one place: the Challenges tab ("Start a new challenge").
- Daily "Mark as done": removed from both Home and the Challenges tab; logging happens only inside the session (day-of) flow.
- Share prompt: only on the session completion screen (not on Home, not as a standing Challenges card).
- Heart + pair row: one shared component. Home shows it on top; the Challenges active-commitment card shows the "You + Gayan" relationship line.

### Section 3 decisions (bugs) — 2026-09-26
- Do not patch the old 7-day Challenges screen. Fold every bug into the rebuild and give Gayan these as acceptance checks:
  1. No solo mode or solo copy anywhere ("Half a heart is still a start", "Solo" label, solo panel). partner_state 'solo' is not a reachable UI state.
  2. The 'matched' state (partner found, not accepted) has its own "Waiting for Gayan to accept" state, never the solo fallback.
  3. No day-based copy ("Day N done", "N of N days. Not one missed.", "Miss a day and you both start over"); streak = commitments kept.
  4. No logging without a partner (no "going solo until then").
  5. Every activity (Running, Jogging, Yoga, Walking, Cycling, Workouts) can plan sessions; no running/walking/cycling-only gate.
  6. Plan / meetup actions never fail silently (no empty .catch); show a message.
  7. Pull-to-refresh reloads the plan/session and history as well as the challenge, streak and partner status.
  8. A failed partner-status load shows an error state, never a silent "your partner".
  9. Dates format with an explicit locale.
  10. No shaming copy; misses use neutral language ("Your streak ended at 6. Ready for the next one?").
  11. Every tappable element leads somewhere (the old non-tappable "Past challenges" toggle is replaced by the History list, which is non-tappable by decision and not styled as a button).
  12. "Start another challenge" never jumps straight to a marketplace; new challenges start only after ending the current one.

### Section 4 decisions (gaps and contradictions in the spec) — 2026-09-26
- Onboarding goals: keep all four as motivation; map each to the new activities and recommend by goal:
  Move more -> Running, Jogging, Cycling, Walking; Sleep better -> Walking, Yoga, Stretching routine; Reduce stress -> Yoga, Walking; Improve energy -> Workouts, Running.
  The challenge step shows only the 6 MVP activities. Drop all "7-day challenge" copy; describe by cadence (e.g. "Run 2x a week").
- No partner yet (Challenges card): status only ("Partner: not found yet", or "Searching..." only while a search is actually running) plus ONE quiet action "Go to Find" that switches tab. No search or invite inside Challenges.
- Match ends mid-challenge (report or block): the challenge continues, waiting for a new partner (same activity and cadence); the streak ends quietly because it belonged to that pair. Copy: "This match has ended. Your challenge continues."
- Home "See your journey" button: removed for MVP. Home keeps the growing heart (1/5/10/25/50) with its milestone dots. No journey screen until the Journey is built.
- Already covered by earlier decisions: second session per week (planned one at a time), miss cutoff (midnight local), unanswered move (original plan stands), daily cadence and habits (dropped).
- Design system still applies to anything built from the spec: line icons, no emoji, no long dashes, no red cross for a miss (neutral "Missed" treatment).

### Section 5 decision (build order) — 2026-09-26
- Prototype first, then a handover .md for Gayan and his Claude Code.
- Challenges tab prototype published: https://claude.ai/artifact/6ZrGVeuv7gRSoP2tmWkRav. Next: update the Home and app-flow prototypes to match (weekly commitments, 6 activities, no See your journey, no Browse entry points), then write the handover.

## 2026-09-26 — App-flow (splash to Home) prototype updated to the Challenges decisions
https://claude.ai/artifact/4Sk5AwVK4f4BouSWks8gon
- Challenge picker: the six MVP activities ordered by goal (Recommended badge on the first), Workouts asks which exercise; habit challenges and all "7-day challenge" copy removed.
- Starting point: 1x, 2x or 3x a week (Daily removed); amount per session.
- Invite message now reads e.g. "Dinesh is challenging you to run 3 km, 2x a week."
- Home: heart on top ("You + ?" / "You + Gayan", grows, no See your journey), then the commitment, Choner Pulse (one card, tiles open Find), Just Happened (square, dark, live). Coming Up, the reason line and the share prompt removed from Home. Searching shows a small indicator that opens Find.
- After both show up: kept count + "Plan the next one" (one session at a time).
- Browse challenges replaced by "Create my first commitment" (only when there is no active challenge). Journey screen removed.
- Challenges tab summary rebuilt (active commitment, this week, kept, history); full states link to the Challenges tab prototype.
- Floating top bar and bottom nav; Challenges badge when a step needs the user.
- Fixed a copy bug from the earlier dash removal (stray " , " in several sentences).
Not yet updated: the standalone Home prototype still has "See your journey" and the old challenge names.

## 2026-09-26 — Auth button colours fixed (app-flow prototype)
- Bug: SIGN IN (Welcome), RESEND EMAIL (Verify email), SEND RESET LINK (Forgot password) and SAVE PASSWORD (Reset password) rendered white with dark text, because the button shape class shared a name with the choice-chip class and lost the orange gradient.
- Fix: primary buttons use the orange gradient (#FD8302 to #FD5B01) with white text; secondary (SIGN UP, BACK TO SIGN IN) are white with an orange outline and orange text. Every .btn on every screen was checked and all carry the gradient. Home and Challenges prototypes do not have this clash.
- Note for the app build: keep chip styles and button styles on separate class names/components so a chip style can never override a button.

## 2026-09-26 — Email verification and invite code findings

### Bug: verification (and reset) links don't sign the user in
- signUp sets emailRedirectTo = choner://verify-email. Tapping the link verifies the account on Supabase, which then opens the app at /verify-email with the login tokens in the link.
- The app ignores the tokens (lib/supabase.ts detectSessionInUrl: false, and no code reads the link), so no session is created. The user lands back on "Check your email", not signed in, with "your inbox" in the text and Resend disabled (no email param). Only way on: Back to sign in and log in manually.
- The reset-password link has the same gap, so Save password fails without the session.
- Fix for Gayan: read the tokens from the incoming link and create the session; show a new "You're verified" screen (Continue -> onboarding, or Home, or the invite result if they came from a code); add a "This link has expired" screen (asks for the email, sends a fresh link, Back to sign in). Add choner://verify-email and choner://reset-password to Supabase's allowed redirect URLs.
- Both new screens added to the app-flow prototype (A3a "Email verified", A3b "Link expired").

### Invite code: where it exists today
- The "code" is the invite token: a 36-character hex string generated by the database (challenge_invites.token = encode(gen_random_bytes(18),'hex')).
- It only appears inside the invite EMAIL (invite-email function): "Install Choner, then tap I have an invite code on the welcome screen and enter: <token>".
- The inviter never sees it in the app. The share-link flow (WhatsApp/Messages/Copy) sends only choner://invite/<token>, no code, and a choner:// link is not tappable for someone without the app.
- Entering it: Welcome -> "I have an invite code" -> app/invite/code.tsx -> app/invite/[token].tsx.
- Problems: 36 characters is impractical to type; shared-link invitees never get a code; the custom-scheme link doesn't open anything if the app isn't installed.
- Open decision: short human code (e.g. 6 characters), shown on the "Invite sent" screen and included in the shared message, and an https link that falls back to the store.

## 2026-09-26 — Invites and search: one at a time; short invite code
Decision (Dinesh): an invite and a search never run together. Starting an invite stops the search; starting a search cancels the invite (its link and code stop working). Both ask first.
Built into all three prototypes (app-flow, Home, Challenges):
- Find tab holds every partner state on one screen: No partner (radar "Find a match" + "Invite someone you know" + small "Have an invite code?" link), Searching (radar + Stop looking + Invite instead), Invite waiting (code in large letters, Copy, Share again, Invite someone else, Find a match instead, Cancel invite), Paired.
- Short 6-character invite code (e.g. RUN4K7), created with the invite, sent inside the shared message with the link, used once, gone when the friend joins or the invite is cancelled. Link: https://choner.app/i/<code>.
- Home: invited state shows "See your invite" (opens Find). No code on Home. Challenges: status "Partner: invited, waiting to join" + Go to Find. No code on Challenges.
- Signed-in users enter a code from Find ("Have an invite code?"); signed-out users from Welcome.
Still open: (1) invitee who already has an active challenge enters a code (end theirs first / replace / block); (2) does an unused code expire (e.g. 7 days)?
Backend needed: today the code is the 36-character challenge_invites.token; add a short unique code column and look invites up by it; https link instead of choner://.

## 2026-09-26 — Welcome screen and auth styling
- Welcome: logo image and both tagline lines removed. It now shows only the wordmark "choner." (the logo and slogan live on the onboarding intro). Buttons: "Sign in" (filled orange) and "Sign up" (orange outline), both the standard app button size, 18px radius, sentence case. "I have an invite code" stays a ghost button.
- Verify email, Forgot password and Reset password restyled to match Sign in / Sign up: sentence case headings and labels, standard input fields, standard buttons. The old uppercase pill styling is gone from the whole prototype.
- Removed "Takes about a minute." from the Sign up screen and the onboarding intro.

## 2026-09-26 — Post-auth routing fixed (app-flow prototype)
Three routing bugs found and fixed; all entry paths re-traced.
1. Email verified -> Continue went to Home when the signed-in account was already onboarded. Verifying an email only ever happens right after sign-up, so Continue now always goes to the onboarding intro (or to the invite result when a code is pending).
2. Invite result -> Continue went straight to the "why" screen for everyone. A brand-new invitee then reached Home with NO profile (no goal, struggle, style, age, gender or energy), which matching and tone both depend on. Now: a new account goes to the onboarding intro and builds a profile, skipping only the challenge picker and the starting point (they inherit their partner's challenge) and finishing on the why; an existing account still goes straight to the why, prefilled and skippable.
   This is a real bug in the app: app/invite/[token].tsx replaces to /onboarding/why for everyone.
3. An invalid code entered while signed out became "success" after signing in, because the pending code was never re-checked. It now shows the error state.
4. Reset password no longer hardcodes Home; the index gate decides (onboarding if the profile is incomplete).
Paths verified: sign up -> verify -> intro; demo sign in -> Home; unverified sign in -> "confirm your email"; invite code signed out -> sign up -> verify -> invite result -> intro -> full onboarding (challenge + starting point skipped) -> why -> Home (partnered); invite code signed in and onboarded -> why -> Home; forgot -> reset -> Home; reset for a new account -> intro; expired link -> back to sign in; explore -> Home; invalid code -> error.

## 2026-09-26 — Onboarding skips and where the "why" lives
Finding: today Edit profile only has name, photo, goal and style. Struggle, age and gender were skippable AND had no way to be set afterwards, and matching depends on age + gender.

Decisions (Dinesh):
- "Skip for now" REMOVED from Goal, Struggle and About you (age + gender). Continue stays disabled until answered. Gender keeps "Prefer not to say" as the proper opt-out.
- KEPT: "Set up later" on the photo (optional by design, locked decision, Profile offers "Add your photo") and "Skip for now" on the why (four questions must never block someone eager; Profile can edit it).
- TO BUILD: add struggle, age and gender to Edit profile so nothing is permanently stuck (people move age bands, struggles change).
- The why answers had nowhere to appear after the reason line was removed from Home. They now surface on Session Details: one line, "Why Gayan is doing this: I've tried before and stopped.", attributed by name. Your own why stays editable from Profile.
Applied to the app-flow and Challenges prototypes.

## 2026-09-26 — Photo screen, Edit profile, icon-button bug

### Photo badge wording: NOT "verified"
Dinesh asked for the photo screen to say it earns a "photo verified badge". Written as "Photo confirmed" instead, because 2026-09-21 locked (Choner_31_Changes_Full_Detail.md #2): never label or imply identity verification. Choner only checks the photo was taken live, not who is in it; calling it "verified" is a safety claim we cannot stand behind when two strangers meet in person. Flagged to Dinesh for a final call.
New copy on the onboarding photo screen, under the camera: the "Photo confirmed" badge itself, plus "A photo earns this badge on your profile, so a match can see you are a real person. You can retake it any time in Profile."

### Edit profile (locked for the handover)
- Today app/profile/edit.tsx has name, photo, primary goal and style only.
- TO BUILD: add struggle, age and gender. Without them those three are set once at onboarding and can never be corrected, and matching depends on age and gender. This is what makes removing the onboarding skips safe.
- Energy is deliberately excluded: it asks how you feel THIS week, so it is re-asked, not edited.
- Changing age or gender should re-run matching preferences on the next search.
- Saves to the same columns onboarding writes: primary_goal, main_struggle, accountability_mode, age_range, gender.
- An Edit profile screen was added to the app-flow prototype (Profile -> Edit profile).

### Bug: buttons with an icon
Any button given an icon but not the row layout rendered the SVG at full width and broke the button ("Take photo", "Share invite", "Send a new link"). Fixed at the source: a button with an icon now always gets the flex row layout. Same fix applied in all three prototypes. For the app build: the icon prop should imply the row layout rather than needing a second flag.

### Also
- Profile's photo row is always shown now: "Add your photo", or "Retake your photo" once there is one.

## 2026-09-26 — Onboarding cut from 15 screens to 10
Principle (Dinesh): onboarding must not do another tab's work.

New onboarding, in order: Intro, Goal, Struggle, Style, About you, Energy, Reveal, Add your photo, Pick a challenge, Partner choice. Nothing else.

REMOVED / MOVED:
- Starting point (how much, how often): REMOVED. The commitment is shared, so both people set it when they plan their first session. Nobody inherits a number they never agreed to.
- "Find: done this before" (capability): DROPPED ENTIRELY. Matching now uses activity + age + gender + location only. Trade-off accepted: the algorithm loses its deliberate-asymmetry input (pairing a steady person with someone stretching).
- "Find: two quick questions" and "Find: searching": MOVED BACK INTO THE FIND TAB. They were only ever in onboarding because "Find the right partner" was a shortcut.
- Your why: MOVED to just after the first session is planned. It is asked once, at the moment it means something, and it is shown on Session Details. Editable from Profile afterwards.

Partner choice is now a HANDOFF, not a flow: both cards end onboarding and open the Find tab. "Find the right partner" opens Find at its two questions, then the radar; "Invite someone you know" opens Find at the invite sheet with the code. This fixes Dinesh's point that a user who matched during onboarding never saw the Find tab.

Nothing is agreed until the pair agrees it: before the first plan the challenge shows as just "Running" with "You'll agree how much and how often together", and no x/y weekly counts anywhere. After the first plan it reads "Run 2x a week, 3 km each time". Applied to all three prototypes.

Invitees: Intro through Add your photo, then straight to Home (they inherit the partner's challenge and already have a partner). They get the why when the pair plans their first session.

## 2026-09-26 — Partner choice: three fixes
1. Select then Continue. The two cards are now selectable and a Continue button (disabled until one is picked) ends onboarding. Matches every other onboarding screen, and stops a single accidental tap from launching a partner search.
2. BUG fixed: "Invite someone you know" did nothing. When the screen became a pure handoff, the button kept logic that only navigated if you were NOT already on that screen, so it just redrew. It now opens the invite sheet.
3. "Find the right partner" no longer jumps into the questions. Continue lands on the Find tab in its landing state with the radar waiting; tapping the radar is the intent gesture, and only then come the two questions and the search. This restores the "pure intent gesture" from the original Find spec.
Invite path: Continue opens the invite sheet (message + 6-character code) inside the Find tab.

## 2026-09-26 — Invite message is activity only
The default invite message carried the distance and cadence ("...to run 3 km, 2x a week"), left over from the removed Starting point screen. An invite always goes out BEFORE a partner exists, so nothing is agreed yet and the message must not claim otherwise.
New format: "{Name} is challenging you to {activity}. Are you up for it?"
  run "go for a run", jog "go for a jog", walk "go for a walk", cycle "go for a ride", yoga "do yoga", workouts "do {exercise}" (e.g. "do pull-ups").
Still editable by the sender. A line under the box says how far and how often is not in the invite and will be agreed together once they join.
Minor open: "do plank" reads awkwardly; per-exercise grammar (a plank / planks) not worth building yet.

## 2026-09-26 — Five fixes (onboarding invite, copy, energy copy, explore)
1. BUG: Back from the invite screen did not return to Partner choice. The handoff cleared the history; it now pushes it, so Back goes to Partner choice from onboarding, and to Find or Home when the invite is started from there.
2. BUG: "Copy link" copied only the message. The share option is now "Copy" and it copies all three lines: the message, the link, and "Code: XXXXXX". The confirmation shows exactly what was copied. The share sheet says all three always travel together whichever option is picked.
3. Removed "You'll agree how much and how often together" from the Partner choice card. It now shows just the activity.
4. First-week copy must not imply a daily commitment (cadence is 1x, 2x or 3x a week):
   medium: "A steady pace: build the habit daily" -> "A steady pace: build the habit as you go"
   low: "A gentle start: one small win a day" -> "A gentle start: one small win at a time" (same problem, changed for consistency; revert if unwanted)
   high: unchanged ("A strong start: momentum from day one" refers to starting, not cadence)
5. Removed "I'll explore on my own" from the onboarding intro. Every user builds a profile: matching needs age and gender, and there is no route back into those questions from Home. The only way to an empty Home is now ending a challenge.

## 2026-09-26 - Welcome, auth legal line, invite needs-auth, reveal back

Prototype: Choner app - splash to Home (Version 18).

1. Welcome screen: the second button now reads "Create an account", not "Sign up". Same words
   everywhere the account is made (the Sign up screen's own title and button already said
   "Create account"), so nobody has to work out that the two are the same thing.
   The rail/screen name stays "Sign up" as an internal label only.

2. Welcome screen: the legal line ("By creating an account you agree to our Terms of use, privacy
   and policy & cookie policy") is removed. Welcome now carries the wordmark and the three ways in,
   nothing else.

3. The legal line moves to the bottom of the two screens where the agreement is actually made:
   - Sign up: "By creating an account you agree to our ..." (verbatim as it was on Welcome)
   - Sign in: "By continuing you agree to our ..." - signing in does not create an account, so the
     original wording would be wrong there. Change it back if you want the two identical.
   Both link to the same legal screens (Terms / Privacy / Health).
   OPEN ITEM: Sign up now states the agreement twice, once as the tick box ("I agree to Choner's
   Terms, Privacy Policy, and Health Disclaimer.") and once as the line at the bottom. One should go.
   The tick box is the one that records consent, so the line is the candidate for removal on that
   screen. Not changed yet - needs a decision.

4. Invite result, "One step first" (signed out, code entered): the single Continue button that sent
   people back to Welcome is replaced by the two real ways in, styled exactly as on Welcome:
   - "Sign in" (filled orange)
   - "Create an account" (orange outline)
   Welcome was a dead stop: it asked the person to choose again, on a screen that also offers
   "I have an invite code", which they had just used. The pending code survives either route and is
   redeemed the moment they are signed in (verified: enter code signed out -> Sign in -> demo
   account -> "You're in!"). Back from either screen returns to "One step first".

5. Onboarding Reveal (O7): added a back button. It was the only onboarding step with no way back,
   so an energy answer could not be changed once the person saw what it produced. Back returns to
   Energy (O6).

6. CSS: .acts (the stacked full-width button column) was scoped to .welcome only; it is now global,
   so the same button stack can be reused on any screen. This is what the invite result now uses.

## 2026-09-26 - Home delegates, Find owns every partner path

Prototypes: splash to Home (Version 19), Home states (Version 9).

THE RULE (applies to every tab, not just these two):

  1. A button on Home may only CHANGE TAB. It never opens a screen, a sheet or a dialog.
  2. It lands on the receiving tab's own TOP screen, never mid-flow.

Home was not just duplicating Find's buttons, it was running Find's work. The giveaway was in the
prototype itself: the invite screen was filed under Home (H3) but drew the FIND tab as active in its
own nav bar. A Find screen wearing a Home label.

What was removed from Home:

  | State            | Was                          | Did                                              |
  |------------------|------------------------------|--------------------------------------------------|
  | No partner       | Find my partner              | confirm dialog, then set the searching state FROM HOME |
  | No partner       | Invite someone you know      | opened the invite/share screen, never touching Find    |
  | Searching        | Invite someone you know ...  | same, opened the invite screen from Home               |
  | Half-done search | Continue                     | jumped into the MIDDLE of Find's questions (q2 or q3)  |
  | Half-done search | Invite someone instead       | opened the invite screen from Home                     |
  | Ended match      | Find my partner              | set the searching state from Home                      |

What Home shows now - one control per state, every one a pure tab switch:

  no partner / ended / half-done search  ->  [ Find a partner ]   -> Find tab, top screen
  searching                              ->  the pulsing "Searching >" row only, no button
  invited                                ->  [ See your invite ]  -> Find tab
  match found                            ->  [ See your match ]   -> Find tab

Find's own screen already carries all three doors (the radar, "Invite someone you know", "Have an
invite code?"), so the choice is made in one place, the search state can only be set from one place,
and the one-at-a-time confirm lives with the thing it guards.

Note on the "too many redirects" worry: a home surface handing you to the tab that owns the job is
the standard pattern (Instagram "Find people to follow" -> Search, Strava "Find friends" -> Athletes).
What felt heavy was not the tab switch, it was tap -> dialog -> a screen belonging to another tab,
with that tab lit up underneath. Three surfaces for one intent. It is one move now.

Housekeeping: the invite screen moved from the Home group (H3) to the Find group (T2d, "Find: invite
someone"). The now-unreachable find-open action was deleted from the Home prototype so Home cannot
set the search state even by accident.

STILL OPEN - the identical problem with the Challenges tab. Home's empty states show "Choose a
challenge" and "Start your next challenge", which open the challenge browser (filed under Home as H2,
but it draws CHALLENGES as active in its nav bar). Same shape as the Find overlap, not yet decided.

## 2026-09-26 - Challenges owns the challenge lifecycle

Prototypes: splash to Home (Version 20), Home states (Version 10).

THE RULE, SHARPENED. The earlier wording ("a Home button may only change tab, no sheets") was too
blunt: "Plan a session" is already a sheet opened from Home and that is correct. The real line is:

  Home may open a sheet ABOUT the commitment it is already showing (Plan a session, View session).
  Home may never open one that STARTS or ENDS another tab's lifecycle.
  Starting a search, sending an invite and picking a challenge are all a tab switch.

OWNERSHIP:
  Find       - every partner path: search, invite, code, stop, switch, cancel
  Challenges - the whole challenge lifecycle: create, end, cancel, history
  Home       - the current commitment, and only that

The picker was reached from four places with near-identical buttons, and drew CHALLENGES as its
active tab while filed under Home (H2) - the same tell as the invite screen.

  | Surface                     | Was                                  | Now                                   |
  |-----------------------------|--------------------------------------|---------------------------------------|
  | Home, no challenge          | "Choose a challenge" -> picker       | "Go to Challenges" -> Challenges tab  |
  | Home, challenge complete    | "Start your next challenge" -> picker| same label -> Challenges tab          |
  | Find, no challenge          | "Choose a challenge" -> picker       | "Go to Challenges" -> Challenges tab  |
  | Challenges, no challenge    | "Create my first commitment"         | unchanged - THIS is the owner         |
  | Challenges, complete        | (nothing)                            | "Create my next commitment" -> picker |
  | Challenges, active          | "Browse challenges / Start another"  | REMOVED. One active commitment at a   |
  |                             |                                      | time; a line says so instead          |

The just-finished moment follows the same rule, deliberately. Completing sends them to Challenges,
where the finished challenge lands in the history before they pick the next: finish, look at what
you did, then choose again. Considered and rejected: an inline exception for momentum.

The picker moved from the Home group (H2) to the Challenges group (T1a, "Challenges: create a
commitment"). On create it still lands on Home, which then asks for a partner - creating a
commitment is a setup action and setup actions finish on Home, the same way onboarding does.

NOTE FOR GAYAN: the no-challenge Home is currently unreachable in the splash-to-Home prototype.
Since "I'll explore on my own" was removed, onboarding always creates a challenge, and the only
route to an empty Home is ending or finishing one, which lives in the Challenges prototype. The
state is still specified and coded; use the "No challenge" preset in the Home states prototype to
see it.

OPEN, MINOR: label style is now mixed. Find and Challenges empty states say "Find a partner" (names
the goal) and "Go to Challenges" (names the destination). Pick one convention before build.

## 2026-09-27 - Copy fixes, the why becomes private, plan labelling

Prototype: splash to Home (Version 21).

COPY
1. Struggle (O3): removed "This is more common than you think."
2. Style (O4): subtitle replaced. Was "This shapes your nudges and how your partner challenge feels
   day to day." Now "This shapes how Choner supports you and how your partner challenge feels."
3. Reveal (O7): the summary row labelled "Your challenge" now reads "Your struggle". "Challenge"
   means the commitment everywhere else in the app, so the old label pointed at the wrong thing.

THE WHY IS PRIVATE - this is a behaviour change, not just copy.
4. Removed "Gayan sees one of these, so they know what they are showing up for" from Your why (H5a).
5. Removed the "Why Gayan is doing this" card from Session Details (H6). Nobody sees anybody else's
   why. It is a commitment device for the person who wrote it, and it comes back only to them, from
   Profile -> "Why you're doing this".
   Considered and rejected: keeping it shared but unannounced, and keeping it shared with lighter
   wording. The decision was to match the behaviour to the removed sentence rather than keep a
   quiet one.
   TO BUILD: whatever writes the reflection must not expose it to the partner. Check the RLS on
   the reflections table - it currently has to be partner-readable for the Session Details card.

THE WHY FLOW, for the record (it was asked about and was not written down anywhere):
   Your why (H5a)      asked ONCE, automatically, the moment the pair confirm their FIRST session.
                       Moved out of onboarding on purpose: it means something only once there is a
                       real session and a real person. One answer minimum, whole set skippable.
                       An invitee who already has a profile also lands here after accepting.
   Edit your why (H4)  reached from Profile -> "Why you're doing this", which shows the current
                       answer as its subtitle, or "Not answered yet". Same four questions.
   Both render the same component (reflect(), four questions, three answers each plus "Something
   else"). The old note saying Edit your why is "a modal from the reminder card on Home" was stale;
   that card was removed from Home. It is a Profile row.

PLAN A SESSION WITH A CADENCE OF 2 OR 3
6. Reported as a bug: pick 2x a week, then only one day can be chosen. It is not a bug, it is the
   locked "one session planned at a time" decision - but the screen never said so, which is why it
   read as one. Kept the model, labelled it:
     - a "Commitment 1 of 2 this week" heading above Day, shown only when the cadence is 2 or 3
     - it counts up as sessions are kept (verified: completing the first shows "Commitment 2 of 2")
     - footer now reads "One at a time. The next one is planned as soon as this one is done."
   Considered and rejected: asking for all N day+time pairs up front (reverses the locked decision,
   and a moved or missed first session then has to reshuffle an already-agreed second), and an
   optional "plan the rest too" (two paths to build and test for a rare want).

PROTOTYPE DEAD END (my gap, not a product issue)
7. Home in the searching state had no way forward: stripping it to one row on 26 September removed
   its last button, and unlike the invite path there was never a "simulate a match" control. Added
   "Simulate: you're matched" to Home (searching), the Find tab (searching) and the Find searching
   screen, and "Simulate: your friend joins with the code" to Home (waiting). Dashed prototype
   controls, not app UI.

ALREADY DONE, RE-CONFIRMED - the five Find location items were all applied earlier and are live in
both the Find prototype and the Find screen inside the app flow: maximum 2 locations, closable chips
with an x, the keyboard blurs when a chip is added, suggestions only appear once typing starts, and
"Typical Pace" appears in no prototype.

## 2026-09-28 - Tab order, and mode decided before location

Prototypes: splash to Home (Version 22), Home states (Version 11), Challenges tab (Version 7).

TAB ORDER
1. Now Home, Challenges, Find, Community. Was Home, Find, Challenges, Community.
   Changed in all three prototypes.

MODE BEFORE LOCATION - the real fix

The problem found: location was collected from EVERYONE in the Find form, before the match, and
used as a hard block. But whether it should block depends on a mode answer the app did not collect
until the FIRST PLAN, after the match. The Find prototype note even said it out loud: "No mode, no
distance, no time here." Meanwhile Choner_Matching_Algorithm_v2_Scoring.md 5.6 already specified
that zero shared location tags is a hard block for together and IRRELEVANT for separate - a rule
with no mode answer to key off.

Two consequences, the second worse than the first:
  a. Someone who only ever wants to do it separately had their pool cut by geography for nothing.
  b. Two people could match and only then discover they wanted incompatible modes. Nothing stopped
     a meet-in-person person being paired with someone who would never meet.

DECIDED:
2. "How do you want to do this?" moves into the Find form and is asked FIRST, before location,
   because it decides whether location is asked at all. Three options:
     In person              Meet up and do it side by side.
     Separately, together   Same commitment, your own place, your own time.
     Either works           Show me both. You will decide together.
3. It is a HARD FILTER, not a score. Allowed pairings:
     person + person     yes        person + either    yes
     either + either     yes        either + separate  yes
     separate + separate yes        person + separate  NEVER
   Nobody can match into a mode conflict any more. Rejected: weighting it in scoring to keep pools
   larger at launch, because that just moves the conflict to the first plan.
4. Location is asked ONLY of people who could actually meet (In person or Either). Someone who
   picked Separately never sees the question at all. Rejected: asking it as an optional field to
   keep them visible on the Choner Pulse area tiles.
5. Consequence at the first plan: "How will you do it?" no longer asks for the first time there.
   When either side chose Separately the pair cannot meet, so the mode is shown as a plain
   statement and NO place is asked, because there is nothing to agree. When both could meet, both
   options stay, so a rainy week can be done separately without changing the match.

Verified end to end in the prototype: In person shows the location question and blocks Continue
until a location is picked; Separately hides it and Continue is enabled on mode plus gender alone;
Either shows it again. Following each path through to the first plan: the in-person pair gets Day,
Time and Place plus both mode choices; the separate pair gets Day and Time only, with the mode as
a statement and zero mode buttons.

CARRIED OVER, not yet wired: the Challenges tab prototype still offers both modes unconditionally
on its plan screen. It has no Find form, so it cannot know what the pair chose. Noted in the
prototype rather than faked.

TWO THINGS FIXED IN PASSING
6. The Find form kept a stale area search query if you left it mid-typing and came back, so the
   suggestion list reappeared before any typing. It now clears on entry.
7. DRIFT CAUGHT: the Challenges tab prototype was still showing "Why Gayan is doing this" on
   Session Details. The why was made private on 27 September and the card removed from the app
   flow, but not here. Removed, and the note corrected. Two prototypes disagreeing on a locked
   decision would have sent Gayan the wrong way.

ALREADY DONE, RE-CONFIRMED - the five Find location items are all live in both the Find prototype
and the app flow: maximum 2 locations, closable chips, the keyboard blurs on add, suggestions only
after typing starts, and no "Typical Pace" anywhere.

## 2026-09-28 (later) - All 68 locations, dropdown only, and the Challenges mode control

Prototypes: splash to Home (Version 23), Challenges tab (Version 8).

LOCATIONS
1. All 68 are now in the prototype. It previously carried only 15 placeholders. The list is read
   from supabase/migrations/202609181900_location_corridors.sql, so labels match the database
   exactly and a pick maps straight to locations.value. Grouped as the migration groups them:
     Colombo city     27  (Fort (Colombo 1) ... Madampitiya (Colombo 15))
     Greater Colombo  41  (Ambatale ... Wickramasinghapura)
2. The picker is now a plain grouped dropdown. No typing at all.
     - pick one, it becomes a closable chip and leaves the list
     - pick a second, the dropdown disappears entirely
     - remove a chip, the dropdown comes back
   REVERSES the 25 September decision ("locations should only be visible as a drop down when they
   start typing"). Reason to prefer the new one: the 68 locations are the entire vocabulary, and
   free text lets someone enter a place that cannot be tagged or matched at all. Noted in the
   prototype so the old behaviour is not rebuilt.
3. Removed the now-dead type-ahead code: locSuggest(), the #loc-in text field, its input handler,
   the blur-on-add, and the S.locQ writes that no longer had a reader.

CHALLENGES PROTOTYPE: "PAIR CAN MEET"
4. The problem: the three prototypes are separate programs. The splash-to-Home one contains the
   Find form, so it knows the mode and gates the plan screen on it. The Challenges one starts the
   user already paired, has no Find form, and so was offering "Together, meet up, confirm with a
   QR code" plus a place field to pairs that may never meet.
5. Added a "Pair can meet: Yes / No" control above the phone, backed by S.canMeet.
     No  = one of them chose Separately in Find. The mode becomes a plain statement, no place is
           asked, the completion screen's next-session plan drops its mode pills, and the day-of
           flow drops the QR step, because there is nothing to confirm being together for.
     Yes = both options stay, so a rainy week can be done separately without changing the match.
   Flipping to No also rewrites any sessions already on screen, so nothing is left claiming
   "Mode: Together" for a pair that can never meet.
   Rejected: two extra rail presets (cannot flip an existing scenario without losing your place),
   and leaving the note as it was (kept showing a mode choice wrong for half of all pairs).

Verified: 68 options in two correctly sized groups; chip add, cap at two, and removal all behave;
152 screen/state combos in the app flow and 44 preset/mode combos in the Challenges tab, no errors.

## 2026-09-28 (later still) - "Either works" kept; the first plan becomes a proposal

Prototype: Challenges tab (Version 9).

EITHER WORKS - challenged, kept
1. Challenged on why anyone would pick "Either works", and whether three options is too much at
   the start. The honest answer: it exists for POOL SIZE, not for the person choosing it. Without
   it the matcher has two disjoint pools and at launch that is thin. A weakness worth naming: it
   still asks for locations, so picking it saves the person nothing - same form, same length as
   "In person". It buys ambiguity, not simplicity.
   Alternatives put up and declined: a single yes/no ("Can you meet a partner in person?") with
   geography demoted to a scoring preference, and a strict two-option split.
   DECISION: keep the three options as built. Revisit if match rates are poor at launch.

THE MODE CONFLICT - what happens when the two disagree
2. The question: User 1 picks Together at the first plan, User 2 picks Separately. What happens?
   The honest answer was: UNDEFINED. The prototype cheated. Move and cancel already had a real
   proposal model, but the FIRST PLAN did not - it just applied whatever one person chose, with a
   hint underneath admitting "Shown here as agreed".
   Who can even hit it: only pairs where BOTH can meet (person+person, person+either,
   either+either). Pairs including a Separately-only person show the mode as a statement, so no
   conflict is possible there.
3. DECIDED: mode rides in the proposal, alongside day, time and place. Whoever plans first
   proposes the whole session; the other accepts or suggests another. There is NO separate
   mode-conflict state, because only one person is ever setting the value.
   Rejected: "Separately always wins" silently (reads like a bug to the person who wanted to meet)
   and a dedicated conflict screen (more to build for a case the proposal model already covers).
4. The asymmetry that settles ties: Separately can always be delivered by one person, Together
   needs both. You cannot make someone turn up at a park. So a responder who counters with
   Separately gets Separately.
5. Mode is asked on EVERY plan, not agreed once, so a rainy or travel week can be done separately
   without touching the match. Rejected: agree once at the first plan with a "do this one
   separately" escape on the session.

BUILT IN THE CHALLENGES PROTOTYPE
  - "Confirm plan" is now "Send to Gayan" everywhere, including the next-session plan on the
    completion screen.
  - No session exists until both agree. The card shows "Waiting for Gayan to accept Together ·
    Friday · 7:00 AM. Nothing is planned until they do."
  - New control "Gayan: suggests another" returns a counter-proposal, flipping the mode where the
    pair can meet.
  - The counter shows as "Gayan suggested Separately, together · Sunday · 6:30 AM" with
    Accept / Suggest another. Suggest another reopens the plan screen prefilled with Gayan's
    values and a line saying what is being answered.
  - Accepting creates the session from the PROPOSED values and confirms with an "Agreed" dialog.

Verified: the full round trip (propose, counter, counter back, accept) lands a Sunday 7:00 AM
separate-mode session; no session is created while a proposal is open; move and cancel proposals
still behave after the card logic was restructured; 44 preset/mode combos clean, no errors.

STILL NOT WIRED: the splash-to-Home prototype's plan screen still applies the plan directly. It
shares the same decision but has not been converted to the proposal model.

## 2026-09-28 (final) - The proposal model carried into the app-flow prototype

Prototype: splash to Home (Version 24). Both prototypes now agree.

1. "Confirm plan" is "Send to Gayan" on the plan screen. Nothing is planned until Gayan accepts:
   the commitment state does not advance, and Home shows a "Waiting for Gayan" card carrying the
   proposed mode, day, time and place, with the line "Nothing is planned until Gayan accepts."
2. New control "Gayan: suggests another" sends a counter back. Home then shows "Gayan suggested a
   change" with Accept / Suggest another. Suggest another reopens the plan screen prefilled with
   Gayan's values and a line saying what is being answered.
3. The Challenges tab shows the same pending state: "Waiting for Gayan to accept your plan", or
   the Accept / Suggest another pair when the counter is from Gayan.
4. Accepting applies the PROPOSED values (mode, day, time, place, and on a first plan the amount
   and cadence) and confirms with an "Agreed" dialog on later plans.
5. CONSEQUENCE, and it is an improvement: the why is now asked after Gayan ACCEPTS the first
   session, not when one person confirms it. That is the moment the pair actually agree, which is
   what the why was always supposed to follow.
6. A separate-only pair is unaffected: the plan screen still shows the mode as a statement with no
   place field, and the proposal carries "Separately, together".

BUG FOUND AND FIXED WHILE BUILDING: dlg() was called before go(), and go() calls leave(), which
clears S.dlg. The "Agreed" confirmation was being created and then wiped by the navigation on the
same tick. Reordered so go() runs first.

Verified: first plan (propose, counter, counter back, accept) ends on the why with the countered
values carried through; a later plan ends with the Agreed dialog and the commitment state advanced;
the commitment state does not move while a proposal is open; the separate-only path proposes
Separately with no place; 152 screen/state combos clean, no errors.

## 2026-09-29 - Every screen filed under the tab that owns it

Prototype: splash to Home (Version 25).

Spotted: "Plan a session" was filed under HOME in the rail. It should be Challenges. True, and it
was not the only one. Six screens sat in the HOME group and FOUR of them already drew the
Challenges tab as active in their own nav bar, the same tell that exposed the invite screen and
the challenge picker earlier:

  H5  Plan a session      -> drew Challenges
  H5a Your why            -> drew Challenges
  H6  Session details     -> drew Challenges
  H7  Confirm with QR     -> drew Challenges
  H4  Edit your why       -> no nav; reached from Profile
  H1  Home                -> drew Home

Their own notes already said it: plan read "Owned by the Challenges tab; Home opens it", QR read
"Owned by Challenges; Home opens it when both are here."

MOVED:
  plan     -> T1b  Challenges: plan a session
  commit   -> T1c  Challenges: session details
  qr       -> T1d  Challenges: confirm with QR
  why      -> T1e  Challenges: your why
  editwhy  -> T4b  Profile: edit your why

The HOME group now holds exactly ONE screen, Home itself. That is the rule made visible: Home owns
the current commitment and nothing else. Everything it opens belongs to another tab and is filed
there. Home may still OPEN Plan a session and Session details, because those are about the
commitment Home is already showing; filing is about ownership, not about who can open it.

This is the root cause of the whole overlap family found on 26-28 September. The rail grouping
described the user's journey, not ownership, so screens drifted into Home and picked up Home
behaviour. With the rail matching ownership the drift is visible at a glance.

Verified: rail groups read correctly, 152 screen/state combos clean, and Back/Next still walks all
37 screens end to end with no errors.

---

## 2026-09-29 (later) - Consent recorded once, in the tick box

Master spec open item 5 is now closed. Sign up stated the agreement twice: the tick box in the
form and `<TermsFooter />` at the bottom. Only one of them records anything, so only one should
be there.

DECIDED: keep the tick box, put the links inside its own label, delete the bottom line from Sign
up. The tick box is the thing that writes consent; the footer was decoration next to it.

Sign in keeps its bottom line. It has no tick box, nothing to duplicate, and the line reads
"By continuing you agree to" rather than "By creating an account", so `TermsFooter` still needs
the `lead` prop planned in fe2. The line is gone from Welcome (decided 26 September) and now from
Sign up, so it appears on exactly one screen.

Found while checking this, and it changes the task: the two pieces of copy name DIFFERENT things.

  tick box      "I agree to Choner's Terms, Privacy Policy, and Health Disclaimer."
  TermsFooter   "Terms of use, privacy and policy & cookie policy"

Four documents between them, and each list is missing one the other has. The footer omits the
health disclaimer; the tick box omits the cookie policy. Deleting the footer therefore drops the
cookie policy from the flow unless it is carried across.

DECIDED: the tick box names all four - Terms of use, Privacy policy, Cookie policy, Health
disclaimer - each its own tappable link. The health disclaimer stays because Choner puts two
strangers together to exercise; it is the one document that carries real liability, and it was
only ever in the tick box, never in the footer.

Routing: `app/legal/` has terms.tsx, privacy.tsx and health-disclaimer.tsx. There is no cookie
policy screen. Until one exists the cookie link points at `/legal/privacy`, where cookie handling
belongs anyway. Flagged as content work, not a build blocker.

Also fixed by this: `TermsFooter` currently wraps all three names in ONE Pressable going to
`/legal/terms`, so tapping "privacy" opened the terms page. The tick box version links each
document separately.

---

## 2026-09-29 (later still) - No legal line on Sign in either

Amends the entry above, same day. The bottom line was going to stay on Sign in with the lead
"By continuing you agree to".

DECIDED: remove it from Sign in too. Signing in is not consent, it is proof of consent already
given; the person agreed when they made the account. The documents are reachable from Settings,
which already lists Privacy, Terms and Health disclaimer
(`app/settings/index.tsx:119-131`).

The legal line therefore appears on NO screen. It is gone from Welcome (26 September), from Sign
up (earlier today, the tick box carries it) and now from Sign in.

Consequence for the build, and it makes fe2 smaller: `components/auth/TermsFooter.tsx` has exactly
one caller, `app/(auth)/welcome.tsx:64`. fe2 already deletes that call. So the component becomes
dead code and is deleted with it. The `lead` prop the plan called for is not needed, and neither
is the work of adding the line to Sign in and Sign up.

---

## 2026-09-29 (final) - The language flow: no "commitment" before there is one

From `Choner_Emotional_Start_to_Commitment_Language_Flow.md`. This also settles the fe8 button
label question, which was open.

The principle: **do not use the word "commitment" before two people have agreed a plan.** A
commitment should read as the RESULT of choosing something, finding someone and agreeing to show
up, not as a form the app hands you on arrival.

Five moments, each with its own voice:

  1  nothing picked        Start something together / Pick what you want to do with your partner.
                           / [Let's do this]
  2  activity picked       Let's make it happen / Find someone who wants to do it too.
  3  partner accepted      You found your match / Now let's plan your first one.
  4  both agreed a plan    You're in / You've got something to show up for together.
  5  from then on          Your commitment

Applied across all three prototypes. Every user-facing use of "commitment" BEFORE moment 4 is
gone; every use after it stays.

  Home, no challenge      "Ready when you are" + "Pick your first commitment in Challenges..."
                          + [Go to Challenges]        -> moment 1
  Home, no partner        eyebrow "Your first commitment"
                          + "Someone to show up with is all that's missing."  -> moment 2
  Home, accepted          "You found your person"     -> "You found your match"
  Heart card, accepted    "Your first shared commitment is next."
                          -> "Your first one together is next."
  Challenges, empty       "No active commitment" + "Your first commitment starts here."
                          + [Create my first commitment]                      -> moment 1
  Challenges, hero        "Active commitment" -> moment 2 before agreement, "Your commitment" after
  Challenges, subtitle    "What you've committed to." now renders ONLY once agreed
  The picker              header "Your first commitment" -> "Start something together";
                          submit [Create commitment] -> [Let's make it happen]
  Both accept a plan      dialog "Agreed" -> "You're in"
  Challenge complete      [Create my next commitment] / [Start your next challenge]
                          -> [Let's do this]

THIS SETTLES fe8. Home no longer names a destination anywhere: "Go to Challenges" is gone and
Home says exactly what the Challenges tab says, "Start something together" and "Let's do this".
Every Home handoff now names what the user gets, not where the button goes. The convention is one
convention.

Rejected, and why: "Go to Challenges" was defended on the grounds that it warns a tab switch is
coming. But EVERY Home button switches tab, that is the ownership rule, so the warning is not
doing any work. If it were, all six would have to read "Go to ...", and "Go to Find" is unusable.

THREE CALLS MADE WHILE APPLYING IT. Each one is a change the document did not ask for, made
because applying it literally would have produced a collision:

1. NO EMOJI. The document puts a waving hand after "You found your match" and a flame after
   "You're in". Line icons only, no emoji, is a locked rule (master spec section 4), and the
   prototypes already have a `fire` line icon doing exactly that job. Both headlines ship
   without emoji; "You're in" keeps the fire icon it already had.

2. "You're in" was ALREADY TAKEN. The invite-result screen (A7, someone joins with a code) said
   "You're in!" with the fire icon. The document assigns that headline to both people agreeing a
   plan, which is a different, later moment. The invite result now reads "You're connected." and
   keeps the fire and the "Your shared fire is lit" line. Happy to swap these back if the invite
   moment is the one that deserves "You're in".

3. "A match is waiting", a string the document does not contain. Home had "You found a match"
   for a match AWAITING an answer and "You found your person" for one ACCEPTED. Renaming the
   second to "You found your match" put two near-identical headlines one tap apart, so the
   pending one became "A match is waiting", which is what that preset was already called.

Verified: all three prototypes build (placeholder count 0), all three parse under `node --check`,
and all 21 Home presets plus all 22 Challenges presets render with no console errors.

Still to reconcile, not urgent: "Let's do this" is now both the empty-Challenges button AND the
accept-this-person button on the Find match screen. They are never on screen together, but it is
the same phrase for "pick an activity" and "accept this human". The document assigns it to the
first, so the match screen is the one that should change if either does.

---

## 2026-09-29 (build) - What the frontend stages actually decided

Ten branches landed (fe0 to fe9, fe11; fe10 waits on Gayan). Most of it was
already decided above and only executed here. These are the things the code
forced a decision on.

BUTTONS WERE THE WRONG SHAPE, EVERYWHERE. The plan said `theme.radius.lg` was
already the prototypes' 18. It is 28. Every button in the app has been rendering
at 28. `lg` is also the corner of cards and sheets, which are deliberately
rounder, so buttons got their own token (`radius.button: 18`) rather than
changing `lg` underneath everything. This changes every button in the app,
including on frozen screens: it is a design-system correction, not a screen
rewrite.

RESET PASSWORD SENT PEOPLE TO HOME. `router.replace('/(tabs)/home')` skipped
onboarding for anyone who reset their password before finishing it. Now
replaces to `/`, and the index gate decides.

THE ICON PROP IS WIDENED, NOT NARROWED. `OptionCard.icon` and
`PromiseCard.icon` are typed `string` and rendered as TEXT in eleven callers
outside this slice, all on frozen screens. Narrowing to an icon-key union would
have broken every one of them. Instead a registered key draws the line icon and
anything else still renders as text, so the frozen screens keep their emoji and
keep compiling until their turn comes. `Chip` already took `React.ReactNode`,
so this matches a pattern the codebase had.

TARGET.TSX IS DELETED, NOT MOVED. It asked how much and how often on a DAILY
scale (Daily, 5x, 4x, 3x a week). Both numbers are agreed by both people at the
first plan now, so asking one person during onboarding produced a value the
first plan immediately overwrote. Nothing replaces it.

WHY.TSX MOVED TO app/challenge/. It is a Challenges screen: asked once, the
moment the first session is agreed. Five callers repointed. Its handoff was
also wrong after the move - it sent non-invitees back into onboarding to find a
partner, which only made sense while it lived in the onboarding stack. It goes
to Home for everyone now, because by the time it is seen both people have a
partner.

INVITE.TSX STAYS, DOING TWO JOBS, ON PURPOSE. Its onboarding role moved to the
new partner.tsx. But `app/(tabs)/find.tsx:280` and
`app/(tabs)/challenges.tsx:394` both push to it, and both are frozen. Deleting
or rewriting it would break two screens nobody is allowed to touch. It carries a
comment saying so and retires when Find is rebuilt.

"ONE SMALL WIN A DAY" WAS A DAILY-TASK PRODUCT. `energyToFirstWeek` read "one
small win a day" and "build the habit daily". A commitment is a weekly number
two people agree, so those strings described something that no longer exists.
Changed to match the prototype: "one small win at a time", "build the habit as
you go".

THE SKIPS COULD ONLY GO AFTER EDIT PROFILE COULD WRITE. fe9 waited on fe5 for
exactly this reason: without a way to correct goal, struggle, age and gender
afterwards, removing the skips would have made a wrong answer permanent.

OVERLAP FOUND, NOT RESOLVED: Gayan's task 8 ("Edit profile writes three more
columns") is the same work as fe5. It is a frontend change sitting on the
backend list. fe5 has done it; his task 8 should be struck or reduced to the
migration side, or it gets built twice.

Branch order matters and they stack: fe1 needs Icon.tsx, fe2 needs fe1, and so
on down to fe11. Merging out of order shows the wrong diff.

---

## 2026-09-29 (migrations) - Two columns share a name and only one is broken

Drafting the SQL for Gayan's tasks turned up a mistake in the task list itself.

`accountability_mode` exists TWICE and the handover treated it as one column.

  profiles.accountability_mode       holds the TONE, and is already CONSUMED as
                                     the tone: four matching RPCs read it as
                                     coalesce(p.accountability_mode,
                                     'encouraging') as style. Nothing about its
                                     meaning is ambiguous in practice. Only the
                                     NAME and the 'solo' DEFAULT are wrong.

  user_challenges.accountability_mode  genuinely means solo / partner, and
                                     around fifteen migrations plus every
                                     partner RPC branch on = 'partner'.

So the "split" is much smaller than written, and also much more dangerous than
written in one specific way: removing solo mode from user_challenges touches
the whole partner path and belongs to the Challenges rebuild, not to a column
rename. The drafts only drop its dead default.

A footnote worth keeping: 202603261510:23 renamed accountability_style to
accountability_mode. The original name was correct. The rename is the bug being
undone, which is why the new column takes the old name back.

DECIDED: expand/contract rather than a rename. Two people are working on
opposite sides of this column, and a rename breaks every writer the moment it
lands and every reader the moment it does not. Add the new column, backfill,
keep both in step with a trigger, drop the old one behind a gate that refuses
to run while the two disagree. Either side can land first.

DECIDED: the photo reuses the avatars bucket. 202607311000 already created it
with the exact policies needed and profiles.avatar_url already holds the URL. A
second bucket is a second set of RLS policies to keep correct for no gain.

DECIDED, and this is the part that matters: a gallery upload DROPS the photo
badge. Edit profile still uploads from the gallery into the same bucket and the
same column, so without a rule a gallery photo would inherit a badge that a
live capture earned weeks earlier. Any change to avatar_url that did not come
through set_live_photo() resets photo_status, and photo_status cannot be set to
confirmed by hand at all. The badge is the thing a stranger reads before
agreeing to meet someone in person; it must not outlive the photo that earned
it. This is why "Photo confirmed" is defensible and "Photo verified" would not
be even with this rule.

DECIDED: the short invite code sits BESIDE the 36-character token rather than
replacing it. The token is the deep-link payload and is unguessable; the code
is the human path. Acceptance is a thin wrapper over accept_challenge_invite,
which has been redefined eight times and whose latest body carries the
single-challenge rules - resolving the code to a token and delegating keeps all
of that in one place instead of making it nine.

Alphabet excludes O, 0, I, 1, L and U: the characters people misread aloud or
mistype, and U also keeps the generator from spelling things.

STILL OPEN, not resolved silently: what happens when someone who already has an
active challenge enters a code. Restated at the bottom of the migration.

OVERLAP CLOSED: Gayan's task 8 (Edit profile writes three more columns) is a
frontend change that fe5 has already done. Marked as done on his list rather
than deleted, so it is visible instead of being built twice.

NOT RUN. There is no Docker and no psql on this machine, so the five files are
statically checked only: dollar-quoting balanced, every referenced table and
column verified against the migration history. One real bug was caught that
way - uc.template_id was renamed to challenge_template_id in 202603261600:27,
so the first draft of the invite-prefix function would not have compiled. They
need supabase db reset against a local stack before they go near anything real.

---

## 2026-09-29 (Challenges review, part 1) - Locked

Walking the Challenges prototype, group 1 of 7. Everything below is DECIDED and
waiting to be built into the prototypes. Nothing is built yet.

### Pending, and a third state on the Find match screen
The `pending` state (you accepted, they have not) offered no action at all.
DECIDED: it routes to the Find tab's match screen rather than growing a screen
of its own. That screen needs a THIRD state it does not have: it currently
shows "Let's do this" / "Not quite right", a decision already made by the time
anyone reaches pending. The third state shows the match, a waiting indicator
and one ghost action to withdraw.
TO BUILD: after the whole review is walked, not now.

### Expiry, both kinds
UNANSWERED MATCH EXPIRES IN 24 HOURS. Visible to BOTH partners, as a live
countdown of the actual time remaining, not a static sentence.
UNUSED INVITE CODE EXPIRES IN 48 HOURS. Visible to both parties. The person who
RECEIVES the code sees a short line saying it expires in 48 hours.
This closes master spec open item 2 ("does an unused invite code expire?").

### Ending a match is now its own thing
Today the only ways to end a match are `block_partner` and `report_partner`,
both safety actions. Someone who just wants out has to treat their partner as a
safety problem.
DECIDED: ending a challenge does NOT end the match. A separate End match action
asks for a reason. Six reasons, plain labels, no descriptions, matching the
style already set for REPORT_CATEGORIES:

  1  We couldn't find a time that worked
  2  They stopped replying
  3  Our pace or level didn't match
  4  I'm changing what I'm doing
  5  Something felt off
  6  Prefer not to say

1 and 2 are the two ways an accountability pair actually dies. 3 feeds matching
directly. 4 is a no-blame exit. 6 must exist, because forcing a reason out of
someone leaving because they felt unsafe is how you stop them leaving. 5 is the
safety door and it sits IN the list, not as a link below it: someone scanning
for "the unsafe one" who cannot find it picks "Prefer not to say" instead, and
the signal that matters most is the one you lose. Selecting 5 changes the
button from "End match" to "Continue to report" and hands off to the existing
report/block flow, so nobody is ambushed.

Kept SEPARATE from REPORT_CATEGORIES. Report answers what was wrong with the
person; this answers why the pairing did not work. Note "They stopped replying"
here against "Didn't show up" there: going quiet in the app is not a no-show at
a physical meetup.

The reason is private. One line under the list:
  "Gayan won't see your reason. He'll just see that the match has ended."
This mirrors blockConfirmCopy, and keeps one promise across both flows: the
other person is never told why.

### Copy
  radar, top             "Looking..."              -> "Searching"
  radar, no result yet   "No luck yet. You can close the app, we'll notify you
                          the moment we find someone."
                         -> "Stay tuned, we'll notify you the moment we find a
                            match."
  after tapping Find     "Looking"                 -> "Searching"
  Find tab link          "See who else is there"   -> "Already on the move"

### The directory moves onto the Find landing screen
The list of people already doing something shows ON the Find screen when it
loads, directly under the Searching circle, with the commitment each one made.
Data already exists: `get_active_directory()` (202609231500) returns first
name, avatar, activity and commitment value, gated by the `show_in_directory`
opt-in on profiles.

### The commitment becomes editable, until a search starts
A commitment could not be changed after it was created. DECIDED:
  - editable BEFORE a search starts
  - the "Let's make it happen" card becomes tappable and shows the commitment
    details on the card
  - once a search has started, editing is disabled on BOTH tabs, Find and
    Challenges
  - "Go to Find" on that card becomes a standard button reading "Find a Match"
  - the "Partner: not found yet" text row is REMOVED; that state carries the
    standard "Find a Match" button instead

### STREAK, redefined
Flagged as a reversal, see the open questions below. As stated:
  - the user CHOOSES how many days of streak they start with
  - the streak is a constant
  - partners can change during a streak
  - at the end of a streak there is an "extend streak" option
  - the streak counts DAYS, not daily commitments
  - visual: plain circles. Orange for completed days, empty for future days.
    Nothing fancier.

### Locked, part 1 continued

EDITABLE COMMITMENT, SCOPE. All three fields: Activity, How much each time,
How often. "How often" offers every possible number, not only 1x, 2x, 3x.

MATCH CLOCK. Confirmed: one clock, started when the MATCH IS CREATED, not when
the first person accepts. Both people see the same number counting down.

ALREADY ON THE MOVE. It is a TOPIC on the Find landing screen, not a link to
somewhere else, and it shows the FULL list rather than a preview. The list is
never empty: it shows everyone registered on the app, with their location.
Each person gets their own slightly larger card. The current cards touch each
other; they must be separate.

### Corrected, part 1 continued

EDITABLE COMMITMENT, NARROWED. The earlier answer (activity + how much + how
often, all editable) was withdrawn once it was pointed out that it contradicts
"You'll agree how much and how often together", the promise that deleted the
onboarding target screen in the first place.

DECIDED: ONLY THE ACTIVITY is editable, and only the activity is shown on the
card. Everything else is agreed after a match. The line on the card reads:
  "You can change this until you start searching for a match"

ALREADY ON THE MOVE, NO LOCATION. Location is dropped from the directory
cards: the other details stay (name, avatar, activity, the commitment they
made). Everyone registered is shown BY DEFAULT, and the reason matters - a new
user opening Find has to see that the app is alive. That reverses the
`show_in_directory` opt-in, which defaulted to false, but without location
attached the exposure is a first name and an activity rather than a way to find
someone in person.

STREAK, QUESTION 1 ANSWERED. A CIRCLE IS A SESSION, labelled with its day of
the week. The focus is the session, not the day. So the streak is not a
calendar after all: it fills when a session happens, which is much closer to
the original "commitments both partners kept" than to the plain day count the
first answer described.

### Cadence moves to the first plan
"How often" leaves the commitment card entirely and is agreed at the FIRST
PLAN, by both people. The picker offers every number: 1x, 2x, 3x, 4x, 5x, 6x,
then DAILY - labelled Daily rather than 7x.

### STREAK, QUESTION 2 ANSWERED: sessions, not days
The number chosen at the start is a count of SESSIONS, not a span of days.
Named that way too: "a 10 session streak", "a 30 session streak".

Chosen over the days version deliberately. With sessions the finish line is a
count of times both people showed up, and slipping a week delays it rather than
failing it - you cannot run out of time, only take longer. With days, a slipped
session eats the streak. How long a session streak takes is not known until the
cadence is agreed at the first plan, which is accepted.

Twelve circles means twelve circles, always. The calendar length floats.

### STREAK, QUESTION 3 ANSWERED: the streak is personal
Option A. One counter, and it belongs to the person, not the pair.

On session 7 of 12, Gayan leaves, Chamara joins: session 8 counts toward the
SAME streak. GAYAN KEEPS HIS 7 TOO and continues with someone else. One broken
pairing produces two live streaks, deliberately - the streak is a statement
about your own consistency, not about any one partnership.

CONSEQUENCE, FLAGGED NOT SOLVED: leaving costs nothing. The only trace is the
end reason, which the other person never sees. If repeated abandonment should
ever matter, those reasons are the data to act on. Not a launch problem.

THE PAIR COUNT STILL EXISTS. The shared heart keeps counting sessions WITH THIS
PARTNER - it just stops being the streak. So there are two numbers on Home and
they measure different things:
    the heart    sessions with Gayan
    the circles  your streak, 7 of 12

### Vocabulary, cleaned up while we are here
The word "commitment" now collides with itself. A commitment is the WEEKLY
agreement ("Run 2x a week"), so "14 commitments kept" would read as 14 weeks.
Settled vocabulary:

    commitment   the weekly agreement. Run 2x a week. Unchanged.
    session      one occurrence of it. What a circle is.
    streak       your personal count of sessions toward a chosen target.
                 "a 12 session streak".
    the heart    sessions with this partner.

Consequences: keptTxt() becomes "N sessions" not "N commitments kept", and the
master spec line "the streak counts commitments both partners kept, never days"
is now wrong twice over and must be rewritten.

The Community feed does NOT need a new sentence after all - an earlier note
said it would. "Nimali and Ruwan: 14 kept together on Yoga" is the PAIR count,
which survives option A intact. Only the noun changes: "14 sessions together".

---

## 2026-09-29 (Challenges review, part 2) - Week 1

### Nothing about the week exists before the first plan
The screen was showing "Week 1 has 2 sessions" and a THIS WEEK list of Run 1 /
Run 2 while the card above still read "You'll agree how much and how often
together". It cannot know there are two sessions before anyone agreed the
cadence. Moving cadence to the first plan turned an inconsistency into a
contradiction.

DECIDED: delete both. Before the first plan is accepted the state is just
"You + Gayan. Now let's plan your first run." and the button. A deletion, which
suits an MVP: one less thing to compute.

### Where the streak length is chosen
It could not go in the first plan: the plan is a negotiation with the partner,
and the streak is PERSONAL - Gayan gets no say in your number.

DECIDED: asked RIGHT AFTER the first plan is accepted. One question, with
presets. It is the first moment a partner and a cadence both exist, so the
number means something. Proposed presets: 10 / 20 / 30 sessions. No custom
entry for MVP unless asked for.

### THIS WEEK is cut entirely; the circles are the only progress display
A circle shows its day of the week, so the circles ALREADY ARE the weekly view.
Keeping THIS WEEK alongside them put the same information on screen twice.

DECIDED: cut THIS WEEK. Twelve circles with day labels, filled ones behind you,
the next one live. "This week" is simply the next two circles rather than a
card of its own.

Removes a card, the weekly-progress calculation and the scaled-week-1
arithmetic from the UI. The weekly commitment still exists and still drives
WHEN sessions are planned; it stops having its own widget.

### Vocabulary applied here
  "0 commitments kept"                   -> "0 sessions"
  "1 more to keep this week's commitment" -> "1 more this week"
  "2 commitments still ahead"            -> "2 sessions this week"
  "Your first shared commitment is next"  -> "Your first session together is next"

---

## 2026-09-29 (Challenges review, part 3) - Sessions

### The streak is the only number on the hero
The hero carried a weekly counter (0/2, "0 / 2 this week", "Monday to Sunday")
separate from the THIS WEEK card, so cutting that card did not remove it. That
left two progress numbers again: this week, and the streak.

DECIDED: keep the STREAK ONLY. The weekly commitment speaks once, when it is
met, through the line that already exists: "You kept this week's commitment.
Plan the next one." One number, plus one moment.

Accepted cost: "Run 2x a week" is the promise, and with no weekly counter there
is no running feedback against it - you see progress toward the session target
instead. Taken deliberately for MVP simplicity.

### NOTHING RESETS
Every session state read "You both showed up 6 times in a row." "In a row"
claims a run that breaks. Under the session-streak model a streak is progress
toward a target, not a run.

DECIDED: nothing resets. A MISS COSTS YOU THE CIRCLE AND NOTHING MORE. No
counter is wiped, no progress is lost, the circle simply does not fill.

This has a consequence to settle in the Misses group: if a miss costs only the
circle, REPAIR NEEDS RE-JUSTIFYING. It existed to recover from a loss that no
longer happens.

### The heart line
  "6 commitments kept" / "You both showed up 6 times in a row."
  ->
  "6 together with Gayan" / "You've both shown up 6 times."
The pair count. The streak circles sit separately and measure something else.

### Noted, no action
today-tg and today-sep render IDENTICALLY on this tab. The together /
separately difference appears only inside the session, which is right: the tab
shows that a session exists, not how it is done.

justdone bundles the celebration, the next plan and the Community share prompt
on one screen. It is the highest-emotion moment in the product, so it is the
right place to ask.

---

## 2026-09-29 (Challenges review, part 4) - Changes

### Sessions are named by day, not by number
"Gayan asked to move Run 2 to Sunday" becomes "Saturday's run". The numbering
only made sense inside the THIS WEEK card, which is being cut, and it was
already wrong: gymove rendered two rows both labelled "Run 2". Naming by day
also needs no knowledge of which number a session is.

### Move gets the same timeout cancel already had
cancel stated it: "If Gayan doesn't answer before the day ends, the original
plan stands." move stated nothing, so a move request could sit unanswered past
the session it was trying to move.

DECIDED: same rule for both. No answer by end of day, the original plan stands.
Deliberately different from the 24 hour match clock - a match has no natural
deadline, a session does.

### Moves and cancels are neutral to the streak
  moved              same circle, different day. No effect.
  cancelled by both  no circle, and the week's slot is freed.
Neither costs anything.

### Kept as they are, with one addition
No withdraw once a cancel request is sent, and no limit on how many times a
session can be moved. Both are churn rather than bugs, and stay as-is for MVP.

ADDED: sending a cancel request now warns first, because it cannot be undone.
Proposed copy, which also puts the timeout rule where it matters:

  Cancel Saturday's run?
  You can't undo this. Gayan has until the end of today to accept.
  If he doesn't answer, the plan stands.

---

## 2026-09-29 (Challenges review, part 5) - Misses, and the repair model

### The streak: personal in ownership, shared in earning
"It's a shared streak" read against the part-1 lock that the streak is
personal. Reconciled, and confirmed:
  PERSONAL IN OWNERSHIP  it is YOUR 12. It survives Gayan leaving, and he
                         keeps his own.
  SHARED IN EARNING      a circle only fills when BOTH of you complete the
                         session. You cannot advance it alone.
Both true at once. Showing up alone earns nothing - already the product, since
there is no solo mode, but it is the sharpest edge in the model.

### Repair comes back, because a miss now costs a slot
The first pass deleted repair on the grounds that nothing resets, so there was
nothing to recover. Corrected: the WEEKLY COMMITMENT still bites. Miss a
session and you owe one against that week.

  repair this week   plan another before Sunday, still finish the week at 2
  repair next week   next week becomes 3x instead of 2x

Rules agreed:
  - ONE REPAIR PER WEEK, MAXIMUM. A second miss is simply lost: circle
    unfilled, no debt carried.
  - An unpaid "this week" repair ROLLS INTO NEXT WEEK automatically, so the
    choice is a preference rather than a trap.
  - If GAYAN misses, you BOTH owe one. A session needs both people, so it did
    not happen for either of you.
  - Repair is NOT a separate mechanic. It is choosing when to plan the
    make-up, after which the ordinary plan flow runs and Gayan accepts like
    any other session.

### The weekly commitment speaks only when it has something to say
Keeping the streak as the only permanent number stands. The weekly commitment
surfaces in two moments and is otherwise silent:
  behind    "You owe one session this week", with the repair choice
  complete  "You kept this week's commitment. Plan the next one."
Same rule in both directions.

### No end date, no slot table, no pause tracking
Asked whether a streak needs start/end date columns at MVP level. It does not,
and the reason collapses several rules at once.

A CIRCLE CAN ONLY BE MISSED IF THE SESSION WAS PLANNED. The definition already
in the prototype is "no check-in by midnight of the planned day". Sessions are
planned ONE AT A TIME, so there is no pre-computed schedule to keep in sync:

  resolved circles    filled or missed, each with a real date, because each
                      was planned
  unresolved circles  no date, cannot be missed, simply waiting

The streak ends when all 12 have resolved. The score is how many filled, so
finishing at 11 of 12 is possible without a deadline existing anywhere.

THIS MAKES THE PAUSE FREE RATHER THAN A RULE. No partner means no sessions get
planned, which means no slots pass, which means nothing is missed. Pausing is
not implemented; it is just what happens. A cadence change needs no
recomputation for the same reason.

Schema, in total:
  target_sessions   the 12
  started_at        when the first session was planned
  the circles       the session rows themselves, each with a date and outcome

The end date is still SHOWN, as an estimate and not a fact: "About 6 weeks at
2x a week", computed on screen from target / cadence. It is a guess anyway,
since misses and repairs move it.

### Repair fills the missed circle
Not an added one. Otherwise the row grows - miss slot 3, repair into week 2,
and a 12 session streak has 13 slots. The make-up turns the missed circle back
to solid orange and the row stays at 12. A second miss in the same week has no
repair left, so that circle stays marked for good.

Circle states, final:
  solid orange      done
  marked outline    missed, not repaired
  plain empty       ahead, unplanned

---

## 2026-09-29 (Challenges review, part 6) - Endings. Review complete.

### The match ending must not wipe the streak
`ended` showed "0 commitments kept" and "Your first shared commitment is next".
The old model reset the count on a breakup. Under the new one the streak is
YOURS, Gayan keeps his, and losing a partner costs no progress.
DECIDED: `ended` shows the streak INTACT - 6 of 12, circles preserved, waiting
for the next partner to advance it.

### The challenge ending must not delete the partner
`ch-ended` showed the empty state with no partner anywhere, because the partner
lives on the challenge row. Part 1 settled that ending a challenge does not end
the match.
DECIDED: `ch-ended` still shows You + Gayan. No challenge, still a partner.
This is the state that PROVES the partnerships decision - no UI change can fix
it, it needs the table.

### THE STREAK BELONGS TO THE CHALLENGE, NOT THE USER
Asked whether a streak survives a challenge change. DECIDED: IT ENDS.
7 of 12 on Running, end the challenge, start Cycling: the 7 is recorded in
History beside the finished challenge and Cycling starts a fresh streak.

Flagged before deciding, and accepted: this means ending a challenge destroys
progress, which is the same wipe just removed from `ended`. Chosen for tidier
per-activity history.

Consequences:
  - target_sessions and started_at live on user_challenges. NO separate streak
    table.
  - The streak still survives a PARTNER change, because the challenge does.
  - Each person has their own user_challenges row, so each has their own
    streak. Both count the same sessions. Gayan leaving at 7 keeps his 7 on his
    own row. Personal in ownership, shared in earning - consistent throughout.

### Ending a challenge now warns first
It became a destructive action, so it gets the same treatment as the cancel
request agreed in part 4:
  End this challenge?
  Your streak ends here, at 7 of 12. It'll be saved to your history.
  Gayan stays your partner.

### The commitment is NOT reset when a match ends
Keep "Run 2x a week, 3 km" as it stands. The new partner accepts or counters it
at the first plan, exactly like any other proposal. No special case to build.

### Circles use the brand orange
Filled circles are the Choner orange (#FD8302 / #FD5B01), not a neutral tone.

---

REVIEW COMPLETE. 22 states, 6 groups, all walked.

---

## 2026-09-30 — The handover docs catch up with the review

Gayan starts today, and the four files he was sent by hand were written
BEFORE the Challenges review (last touched 11:00—14:26 on the 29th; the review
ran 19:48—23:15). The review only wrote DECISIONS_LOG.md and
SCHEMA_CHALLENGES.md, so the other files still described the old model.

Nothing needs re-sending. Every doc is on `main` — he pulls. What was
actually wrong was the CONTENT, now fixed:

CHONER_MASTER_SPEC.md
  - the streak line, wrong twice over, rewritten: sessions not commitments,
    personal in ownership and shared in earning
  - repair rewritten: a miss no longer ends the streak, one repair per week,
    the repair fills the missed circle rather than adding one
  - cadence 1x—6x or Daily, not 1x/2x/3x, and no longer on the card
  - "one active challenge" softened: the ACTIVITY stays editable until a
    search starts
  - the schema paragraph now says there is no end date and no slot table, and
    points at SCHEMA_CHALLENGES.md and the days_per_week bug
  - "Commitment 1 of 2 this week" — "Session 1 of 2 this week"
  - DECISIONS_LOG is no longer described as gitignored, because it is on main
  - the two stale prototypes are marked stale in the table

WORK_GAYAN_BACKEND.md
  - the same wrong streak sentence, and the frozen note now says Challenges is
    UNFROZEN with the schema agreed, pointing at the table that collides with
    his task 5

CODE_VS_PROTOTYPE.md
  - prototype Version 25 — 29, and both "still under review" notes now say
    the reviews are closed. NOT re-diffed against the new decisions: it is
    labelled as the frozen-slice diff it is, so nobody reads it as the state
    of Challenges.

Deliberately not done: re-diffing CODE_VS_PROTOTYPE.md screen by screen
against the rebuilt Challenges prototype. That is a real piece of work and
none of Gayan's current tasks depend on it.

---

## 2026-09-30 (later) — The draft migrations are not on main, and now say so

Caught while checking whether "pull main" was enough for Gayan. It was not,
for one thing: the five drafted migrations are only on
`DineshDoluweera/chore/db-migrations-handover`. Four doc references pointed at
`supabase/migrations/2026092911*.sql` as if the files were there; two named the
branch, two did not.

DECIDED: they STAY off `main`. They are unreviewed and unrun, and an unrun
migration sitting on `main` is one `supabase db push` away from being run by
accident. Merging them for convenience would trade a real risk for a saved
command.

Instead every reference now names the branch, and SCHEMA_CHALLENGES.md carries
the three commands to fetch them at the top, where he will hit it before the
schema itself.

---

## 2026-09-30 (final) — The drafts went to main, and the warning changed with them

Yesterday's entry decided the five drafts stay OFF `main`. They were merged to
`main` today anyway, with the invite expiry, so that decision is reversed by
the fact of it. Recorded rather than re-argued: Gayan starts today, one `git
pull` is a better handover than three git commands, and the risk we named does
not go away by being written down in a place nobody reads.

WHAT THE RISK ACTUALLY IS: `supabase db push` applies every file in
`supabase/migrations/`, so it will now run all five, including the
expand/contract pair that is meant to be run in two stages with a verification
between. The warning moved to the top of SCHEMA_CHALLENGES.md, where it is the
first thing read, and says plainly that push will apply all five.

Every "on branch ... not on main" reference in WORK_GAYAN_BACKEND.md and
SCHEMA_CHALLENGES.md was corrected, and the invite-expiry note now says the
48 hour rule HAS been added rather than still needing to be.

STILL TRUE, and worth keeping straight: SCHEMA_CHALLENGES.md is an AGREEMENT,
not a migration. It carries column shapes, constraints and a build order. There
is no SQL in it and none of the Challenges schema is written. The five drafts
on main are the earlier, unrelated fixes; the Challenges work is Gayan's to
write against the agreement.

---

## 2026-10-01 — Two of the five drafts stopped being safe the moment they
reached main

Re-checked all five against the current schema now that `supabase db push`
will run them. Three stand as written. Two did not, and both faults were
CREATED by the merge rather than being wrong on the branch.

### The contract migration's gate was not a gate
`202609291110` dropped `profiles.accountability_mode` behind a check of the
form "do the two columns disagree?". They cannot disagree: the expand
migration installs a trigger whose entire job is to keep them in step. The
check passes by construction.

On a branch that did not matter, because a human ran the file deliberately.
On `main` it matters a lot: push runs expand and contract back to back, the
gate passes, the column is dropped, and the running app — which still writes
the old name, because fe10 has not merged — breaks.

FIXED: the whole file is now opt-in. It does nothing and raises a NOTICE
unless `choner.allow_tone_contract` is set to `'on'`. And it now checks the
thing that can actually be checked: it scans pg_proc for any function still
referencing `accountability_mode` and REFUSES if it finds one. That catches
the four matching RPCs, which was gate 2 and was never enforced.

### The invite expiry backfill would have killed live invites
`expires_at = created_at + 48 hours` applied to every existing row means every
pending invite older than two days is dead on arrival, with no warning to the
person holding the code and nothing on screen explaining why.

FIXED: pending invites get the clock started from `now()`. It is a new rule;
it should not apply backwards to people who already have a code. Rows that are
already accepted or cancelled keep `created_at + 48h`, where the value is only
a record.

### The other three
reflections_own_only (one drop policy), the tone expand (additive), and
photo_status (additive) all stand unchanged and are safe to run.

---

## 2026-10-01 (later) — fe10: the app moves off accountability_mode

The contract migration is guarded, which stops a push from breaking the app.
It does not FIX anything — it just refuses. The app still wrote the old name
in three places, so the guard would have refused forever.

DONE: the app now reads `accountability_style` with a fallback to
`accountability_mode`, and WRITES only the new name. Both writes moved
together, as the old TODO said they had to: app/profile/edit.tsx and
app/onboarding/energy.tsx (the single write that saves the whole quiz).

WHY WRITE ONLY THE NEW NAME. 202609291100 installs a trigger that mirrors
style back to mode. Writing both would be belt and braces that fights the
trigger; writing only the new one means everything still reading the old name
— the four matching RPCs, until Gayan re-issues them — keeps working, and
nothing has to change again when the column is finally dropped.

WHY THE FALLBACK ON READ. A row the backfill has not reached has
`accountability_style` null and the tone in the old column. Without the
fallback that person's tone badge silently disappears from Profile.

THE ORDER IS NOT OPTIONAL, and this is the part to get wrong:

    1. run 202609291100 (expand). The column does not exist before this, so
       shipping the app change first breaks Profile and onboarding — the
       exact failure the guard was added to prevent, just from the other side
    2. merge fe10 (this change)
    3. Gayan re-issues the four matching RPCs against accountability_style
    4. only then: set choner.allow_tone_contract = 'on' and run 202609291110

Step 3 is enforced: the contract migration scans pg_proc and refuses while any
function still names the old column. Step 1 is NOT enforced by anything, which
is why it is written here.

NOT TOUCHED: `user_challenges.accountability_mode`. Different column, holds
'solo' | 'partner', and every partner RPC branches on it. It goes with the
Challenges rebuild.

FOUND WHILE TYPECHECKING, not fixed: two pre-existing errors on `main`,
`/onboarding/partner` and `/onboarding/photo` are not in expo-router's
generated route types. The screens landed in fe8 and fe4; the generated
`.expo/types/router.d.ts` is stale. Running the dev server once regenerates it.
fe10 adds no new type errors.

---

## 2026-10-01 (final) — Task 5 said either side could land first. It cannot.

Asked whose job running 202609291100 is. It is Gayan's, and his task 5 said
two things that are now wrong:

  - "Either of us can land first." Not true any more. fe10 writes
    `accountability_style`, and that column does not exist until the expand
    migration runs. Shipping fe10 first fails onboarding and Edit profile on
    save. HE LANDS FIRST, and it is the only hard sequencing constraint in his
    whole list — so it is now a numbered block under its own heading rather
    than a sentence in a paragraph.
  - It still described the contract gate as "refuses while any row has the two
    columns disagreeing", which is the check we established on the 30th is not
    a check at all. Replaced with what the file actually does now: opt-in via
    `choner.allow_tone_contract`, plus a pg_proc scan that refuses while any
    function still names the old column.

Also dropped two line numbers from the task (`edit.tsx:79`,
`energy.tsx:34-51`). fe10 has moved both, and a line number in a handover doc
is a hostage to the next edit. The filenames are enough.

---

## NOTE — two streams join here

Everything above came through `main` while the prototype work happened on a
branch. Everything below is that branch, merged 1 October. The dates overlap
rather than running straight, which is why the next entry is dated the 30th.
Each entry is dated; the order within each stream is intact.

---

## 2026-09-30 — The card that promised it was editable

Three gaps, all of them the same gap: the review decided the model and the
prototypes kept the old questions.

1. THE CARD LIED. "You can change this until you start searching for a match"
   sat under a chevron on a plain div. Nothing happened when you tapped it, on
   either prototype. It is a button now, and it opens a one-question screen:
   the ACTIVITY, and nothing else. Locked the moment anything other than "no
   partner" is true — searching, invited, pending or paired.

2. CREATING A COMMITMENT ASKED HOW MUCH AND HOW OFTEN. It must not. Restated,
   because it keeps getting rebuilt: the first commitment asks THE ACTIVITY
   ONLY. Both other numbers are agreed with the partner at the first plan.
   That is the promise that deleted app/onboarding/target.tsx; asking at
   creation asks the same question twice, and the second answer would overrule
   the first, which makes the first a waste of the person's time.

3. SO NOTHING ASKED THEM AT ALL. The Challenges prototype's first plan never
   collected them either. It does now: How much each time, and How often as
   1x to 6x then Daily, both marked as agreed once and then fixed.

Also built, having been decided on the 29th and never drawn: the STREAK TARGET
screen. Asked once, right after the first plan is ACCEPTED, presets 10 / 20 /
30, with the weeks estimate computed live from target / cadence.

FOUND WHILE DOING IT, and fixed: "End this match" on the app-flow Find tab set
a sheet that nothing rendered — the button was a dead end. It is a screen
now, in the rail, with the six reasons. "Something felt off" states the report
handoff instead of vanishing, because those screens are not in this prototype.

Vocabulary swept again in the app flow: "Commitment 1 of 2 this week" —
"Session 1 of 2", the Community feed's "14 commitments kept together" — "14
sessions together", and the heart comment now says it counts sessions with
this partner, which is the pair count and not the streak.

### The invite code migration was the one draft the review changed
Checked all five drafts against the review. Four stand untouched: reflections
RLS, the tone column expand/contract pair, and photo status. None of them
touch anything Challenges decided.

`202609291300_short_invite_code.sql` did need it: the 48 hour expiry was
decided after the file was written. Added there rather than in a follow-up, as
SCHEMA_CHALLENGES.md offered. The check is a BEFORE UPDATE trigger, not a line
in accept_invite_by_code, because the deep link calls accept_challenge_invite
directly and a trigger is the one place both paths pass through.

NOT ADDED to the app-flow prototype: the streak target screen. Its Home is
still on the old model and draws no circles, so a picker for a number nothing
displays would be noise. It goes in with the Home rebuild.

---

## 2026-10-01 (prototypes) — Nine changes from the testing pass

### Locked and built
1. The line "Everything else, like distance, time and place..." is gone from
   A few quick questions. It explained something the screen never claimed.
2. ALREADY ON THE MOVE IS ITS OWN SCREEN AGAIN, reversing 29 September. Find
   landing is the radar again. What stays on landing is ONE button, with NO
   count - we do not have a real number, and a fabricated one is the kind of
   thing nobody remembers is fabricated.
3. Directory cards are bigger: six per screen, not eight, and the list ends in
   a spinner that never resolves. Flagged as a small lie and kept on purpose.
4. The matched card carries weight now: both faces, a green tick between them,
   what you are paired ON, how long, and the two ways out.
5. REPORT AND BLOCK were decided on 22 September and never built in the app
   flow - only in the original Find prototype. Added: the full menu on the
   partner card, categories SCOPED (Fake profile / Something else until the
   pair has actually met, all five after), both ending in the same neutral
   line.
6. "Finish" is "Complete session". The flow was already right after the QR
   scan; the word was wrong.
8. Pick a challenge had NO top bar at all, so it had neither a back button nor
   the progress dots every other onboarding screen shows. Given stepBar().

### 7. THE AMOUNT IS PER PERSON. THE CADENCE IS SHARED.
Losing a match because one wants 5 km and the other 3 km is a waste of a
match. What the product is about is showing up for each other, not matching
capacities.

    cadence   SHARED. It defines the week, the repair debt, and how long a
              streak takes. Two cadences means two different weeks.
    amount    PER PERSON. You set yours at the first plan; they set theirs
              when they accept. The card reads "You 5 km · Gayan 3 km".

A circle still fills only when BOTH finish THEIR number.

The unit never differs, because it is set by the activity - which is what made
the workouts change necessary rather than optional.

### 9. WORKOUTS: UP TO FOUR EXERCISES, AND THEY DO NOT MATCH
Asked for an opinion, gave one, and it is now decided.

  - "Which exercise?" is GONE from onboarding
  - challenge creation asks for UP TO FOUR, with the activity, and they stay
    editable until a search starts, exactly like the activity
  - matching reads the ACTIVITY and the DURATION. The exercises never reach it
  - Workouts are measured in MINUTES, like Yoga
  - the directory shows them, on workout rows only

WHY, and it is not mainly the variable count: "Push-ups" is not a pool. Nine
exercises fragment an already small user base nine ways, and two people who
both want to work out on Tuesday mornings should not fail to match because one
picked squats.

The exercises become COLOUR, not criteria: a signal to a human reading a
directory card, never an input to the algorithm. Worth saying out loud so
nobody assumes later that they filter.

It also dissolves the reps-versus-minutes problem rather than solving it. With
four exercises on one commitment there is no single rep count to agree on, so
duration is the only honest unit - and one shared unit is exactly what
question 7 needed.

ASKED AND ANSWERED: "creation asks the activity only" was a locked rule. The
exercises are part of WHAT the activity is rather than a negotiation, so they
belong on that screen and stay editable until search. The rule holds.

---

## 2026-10-01 (intro) — The intro screen goes dark

Built from a reference HTML, with two instructions on top of it: no glow
behind the logo, and the button keeps saying "Build my profile".

WHAT CHANGED: navy radial ground, a warm orange bleed rising from the bottom
and a softer one top right, glass promise cards instead of white ones, the
gradient carried onto "I did", white progress dots with a gradient active one,
and an arrow after the button label.

WHAT DID NOT: our logo, at its existing size and with NO halo behind it. The
reference draws its own mark inside a radial glow. Ours is orange line art and
a halo behind orange line art reads as a rendering bug rather than a glow.

The subline is the sentence asked for, not the reference's longer version.
The reference ends it with "- with a real person counting on you", which says
the same thing as the first promise card directly underneath it.

The promise copy is untouched. The reference shortens all three ("Not a
tracker, not a coach"); that is a copy decision and not what was asked for.

SCOPED TO ONE SCREEN. The CSS hangs off `#phone[data-cur="ob-intro"]`, so
nothing else inherits it, and the next screen is verified still light.

FLAGGED, NOT DECIDED: onboarding step 1 is now dark and steps 2-6 are white,
so there is a hard flash on Build my profile. Either the rest of onboarding
follows, or the intro keeps a deliberate one-screen lift. Worth a look on a
real phone before choosing - it reads differently there than in a preview.

---

## 2026-10-01 (late) — The intro stays a title card, and a real bug in the split

### Intro: one-screen lift, locked
The dark intro does NOT carry through onboarding. It is a title card; the app
proper is light. A dark mode for the whole app is a later piece of work, not
this one. No hard flash to design around, because the flash is the point of a
title card.

### BUG: a departed partner's number stayed on the card
Found in testing. The Challenges card read:

    LET'S MAKE IT HAPPEN
    Run 3x a week
    0 / 3 this week · You 3 km · Gayan 2 km
    [Find a match]

Three things contradicting each other in four lines, and it is REACHABLE, not
a preset artifact: end a match after the first plan and this is what you get.

CAUSE: all three ending paths (end match, report, block) set `pstate = 'solo'`
and left `agreed` and `partnerAmount` exactly as they were. So the header
flipped to the unpartnered version while the amount line kept quoting a person
who is gone.

DECIDED AND FIXED: THEIR NUMBER LEAVES WITH THEM. Yours and the cadence are
the commitment, and the commitment continues - that is the whole meaning of
"your challenge continues". The next partner sets their own at the next first
plan. All three paths now reset `partnerAmount` to yours.

Also fixed alongside it: "0 / 3 this week" was showing with no partner. It is
a number that cannot move, because a session needs both of you. The weekly
counter now appears only while partnered.

The card now reads: `Run 3x a week · 3 km each time · Find a match`.

---

## 2026-10-01 (plan) — The frontend work plan, rewritten

WORK_DINESH_FRONTEND.md covered the 22 frozen screens. That slice is merged, and
everything under its "Do not build yet" list is now unfrozen, so the file is
rewritten rather than appended to.

Nine sections, ordered so nothing is built twice: intro, create/edit the
commitment, Find, the first plan and the streak target, the Challenges rebuild,
the day of, Home, the sweeps. Sections A-C depend on nothing Gayan owns, which
is why they are first - his timeline cannot stall the start of the work. Home is
last because it only reflects state the other screens produce.

TWO CLAIMS I HAD TO CORRECT WHILE WRITING IT, both from writing before checking:

  - "no test harness, four test files". Wrong. jest and ts-jest ARE installed,
    `npm test` exists, and there are TEN test files. What is actually missing is
    jest-expo and testing-library: every one of the ten tests a pure function
    and not one renders a component. The corrected entry says that precisely,
    because "no harness" would have been read as "nothing is tested" and the
    copy rules, matching weights and negotiation logic are all covered.
  - "32 files contain a long dash". It is 89 LINES, and not all are user-facing.
    Changed to say check each hit rather than replace blind.

ALSO RECORDED AT THE TOP OF THE PLAN: three branches are still unmerged, and the
one that matters is proto/editable-commitment. The artifacts are current; the
prototype SOURCES on main are several versions behind them. Anyone reading
docs/prototypes/src/ today is reading 30 September.

---

## 2026-10-12 (shadows) — The orange glow is retired app-wide

**Reverses 2026-09-2x "button glow stays" (line 37 of this log).** That decision
was right about the value: `theme.shadow.glow` matched the artifact's
`0 10px 26px rgba(253,91,1,.32)` exactly. It was wrong about whether the value
could be drawn.

WHAT WENT WRONG: the glow could not render as designed on either platform.

- **iOS** only draws a rounded shadow when the view has an opaque
  `backgroundColor`. `gradientWrap` in `button.tsx` has none — the
  `LinearGradient` child is the surface. So iOS traced the shadow from the
  child's alpha, which is a full **rectangle**, and drew a blurred rectangle
  behind a pill-shaped button: wider than the button, bleeding over the card
  above and the hint text below, with hard vertical edges. Confirmed on device.
- **Android** draws its own grey elevation shadow from `elevation: 10` and
  ignores `shadowColor` on most versions, so the "orange glow" was a dark
  smudge there and never orange at all.

WHY IT ONLY SURFACED NOW: `gradientWrap` also carried `overflow: 'hidden'`,
which sets `masksToBounds` on iOS and suppresses a layer's own shadow. The glow
was specified but never drawn. #120 removed `overflow: 'hidden'` so the
corners would stop squaring off on Android, and that un-suppressed a shadow
that had been dead code. **The artifact is a regression from #120, not a
pre-existing fault.**

WHAT THE AUDIT FOUND: of seven usages, the glow rendered **correctly in one**.
Buttons and the selected Find pill drew the rectangle; the premium hero and the
loading mark were suppressed by their own `overflow: 'hidden'`; `Card`'s `glow`
and `gradient` variants are dead code with no caller. Only the verified-email
checkmark circle, which has an opaque background, was right.

DECIDED: remove six of the seven. **The verified-email checkmark is kept** —
it is the one that drew correctly, because its circle has an opaque
`backgroundColor` for iOS to build a real rounded shadowPath from. One screen,
one moment, and it costs nothing to leave right. Lowering the opacity was rejected — a fainter
rectangle is still a rectangle, and it would still be grey on Android.

WHAT THIS IS NOT: the floating navy top bar and tab bar use `shadow.lg`, cards
use `shadow.md`. Both untouched. The "floating dark frame" identity does not
come from the glow and does not change. Gradient fills on buttons stay.

COST: the app departs from the prototype's button shadow. Accepted: one
correct instance out of seven does not justify carrying a platform-divergent
effect into launch, and that one instance is kept.

The token stays in `constants/theme.ts`, marked RETIRED with the reason, so the
values survive and reapplying it is a deliberate act rather than an accident.

---

## 2026-10-12 (bugs 132-136) — Five device findings

**#132 — a save that reported success and wrote nothing.** Two faults, and the
second hid the first. `getMyChallenge` ordered by `started_at desc limit 1` with
no tie-break, and nothing in the schema stops a user holding more than one live
`user_challenges` row — `202609182000_multi_challenge` added that deliberately.
`started_at` defaults to `now()`, so rows made in one transaction tie exactly,
and a `LIMIT 1` over a tie can answer differently after an UPDATE because the
updated tuple moves in the heap: read and write land on different rows. Then
`setMyChallengeHabit` returned right after `ensureUserChallenge`, which is
idempotent and repoints nothing — so a missed read resolved as success having
written nothing. Both fixed client-side. **Still owed, for Gayan:** a partial
unique index on live rows per user, and the same tie-break inside
`ensure_user_challenge`.

**My first two explanations for #132 were both wrong.** I said the activity lock
was firing; Dinesh's screenshot showed an enabled Save button, which killed it.
I then said the query cache. Also wrong: `invalidateQueries` defaults to
`refetchType: 'active'`, and react-query's `isActive()` counts observers and
`enabled` only — focus and rendering are irrelevant — so the backgrounded
Challenges tab does refetch. Worth recording because the same instinct will
come back.

**#133 — the heart glows are SVG, not shadows.** Which is why the 2026-10-12
glow retirement missed them. On Home a 190-230px radial-gradient circle sat
inside a 132px wrap on a card that does not clip, washing over the rows below;
Challenges had the same technique. Both removed. The "?" was removed rather
than re-centred, on Dinesh's call — the dashed half and the "You + ?" line
already say it.

**The glow retirement also missed `Radar.tsx`.** Two hand-written copies of the
token, same `#FD5B01`, so grepping the token name never found them — on a
`LinearGradient` with no opaque background, drawing the same rectangle the
retirement removed elsewhere. **Lesson: grep the VALUE, not just the token.**

**#134 — chips never followed buttons onto the gradient.** `ebb199b` migrated
buttons and stopped there, so the selected chip was still a flat
`theme.colors.primary` — the literal old button style. Fixed at the source, all
20 chips across 8 screens, on Dinesh's instruction rather than a variant for one
screen. Cost: the selected fill no longer springs between two colours, because a
gradient cannot be interpolated. The other half of #134 was already fixed.

**#135 — the prototype does not use chips for the why answers at all.** It uses
`.choice.mini`: a full-width card row whose selected state turns the border
orange and leaves the fill alone. Both why-screens now do. Also: the prototype's
modal header is a 16/600 title with a plain close, not our 44px circled button
and Light-300 title. **17 other screens still use that old `ScreenHeader`** —
deliberately not touched a week from launch, and worth its own issue.

**#136 — the Find landing was ~745pt in a ~625pt box.** Measured element by
element against `app_b.js:784`. The largest single cause was mine: #125 reused
the tall Challenges `CommitmentCard` where the prototype uses `.ccard2`, a
compact ~86pt row — 73pt of the ~140pt overflow. With the title margins, the
doors margin and the radar at its specified 230, it is now ~614pt.

**Held back deliberately:** every 11-13.5pt label inherits `AppText` body's
`lineHeight: 22` and `resolveLineHeight` only ever raises it, costing ~25pt
against the prototype's 16-19. Changing it reaches every screen in the app, and
the four fixes above were enough without it.


---

## 2026-10-13 (production) — #132 proven and closed; First 200 schema live

Run against the live project with the Supabase CLI, not hypothesised.

**#132 — H1 confirmed exactly.** One account (the reporter's) held THREE live
`user_challenges` rows with the **identical** `started_at`
(`2026-09-18T12:41:49.100Z`): two Workouts, one Running, and one carrying
`partner_state = 'invited'` that the app had never shown anyone. The old
`order by started_at desc limit 1` resolved to the Running row — which is
precisely what the Challenges card kept displaying while the save went
elsewhere. 884 live rows across 882 users, so this account was the only one.

**Resolved, reversibly.** Kept `c9bfb15e` (Workouts, the row holding the live
invite); the other two were set to `status = 'abandoned'` with `completed_at`,
not deleted, so the change can be undone. The full pre-change snapshot is in
that session's transcript. Consequence to expect: the reporter's card now shows
**Workouts**, not Running, and surfaces an invite they could not previously see.

**`202610131200_one_live_challenge_per_user.sql` applied.** The partial unique
index is live and verified by attempting a second live insert, which was
rejected. `ensure_user_challenge` now carries `order by started_at desc, id
desc`, matching the client tie-break — both sides had to change or they could
still resolve to different rows.

**First 200 schema is live.** `202610051200_add_mattegoda.sql` (written today —
the SQL existed only inside the spec, and `202610061200:77` has a foreign key to
`locations`, so every Mattegoda signup would have failed in production) and
`202610061200_first_200_registrations.sql`.

**RLS verified empirically, not from the privilege flags.** `has_table_privilege`
reports `anon` holding SELECT and INSERT grants on `prelaunch_registrations`,
which looks alarming and is misleading: tested as the `anon` role inside a
transaction, SELECT returns **zero rows**, INSERT is **blocked**, UPDATE affects
**zero rows**, and `register_prelaunch()` works and returns an access code. The
table is sealed and the SECURITY DEFINER function is the only way in, as the
spec intended. **Worth a follow-up:** revoke the residual table grants, so a
future permissive policy cannot expose emails and phone numbers.

**Still blocked, and not by anything in the repo.** Deploying the Edge Function
needs a `sbp_...` personal access token — project API keys (`sb_publishable_`,
`sb_secret_`) are the wrong credential and are rejected by the Management API.
The function degrades gracefully without `RESEND_API_KEY`, so it can ship before
Resend exists; only the confirmation email waits.

---

## 15 October 2026 — "Sleep better" retires, "Get stronger" takes its place

**The test the goal question has to pass.** Step 1 is not a wellness survey. Its
only job is to point at an activity two people can do together, because that is
what the next screen asks them to pick. Measured against that, **Sleep better**
failed twice: it is the one goal a person can fully pursue alone, and it mapped
to Walking and Yoga, which Reduce stress already owns. **Get stronger** answers
to Workouts, which previously had one weak claimant.

The new set: Move more, **Get stronger**, Reduce stress, Improve energy.

**"Improve energy" was also challenged and deliberately kept.** The proposal was
to replace it with "Build a routine / Make healthy habits stick". Rejected for
two structural reasons, not editorial ones:

1. It duplicates step 2, whose first option is already *"I start but stop /
   Good intentions, hard to stay consistent."* Asking consistency twice in two
   screens, the second time with better options, is worse than asking it once.
2. It fails the same test that retired Sleep better. "Build a routine" is
   activity neutral by definition, so the mapping has nothing to work with. It
   also collides with option 1, which is literally *"Build an active routine."*

Consistency is what the whole product is for, so it does not need to be one of
four motivations. If Improve energy is replaced later, the candidate should be a
body goal (Get back in shape, Lose weight), which maps cleanly and duplicates
nothing.

**It does not touch matching.** Verified rather than assumed: the scorer
(`features/challenges/matching.ts`) weighs commitment, accountability style, age
proximity, stretch ratio, experience, location and time of day. There is no goal
field on `Candidate` and no goal weight in `WEIGHTS`. `get_match_pool` never
selects `primary_goal`. Across `supabase/` the column appears only in the
profiles DDL, the First 200 registrations table, the registration function and
the AI coach prompt. Two people with different goals who both chose Running are
matched exactly as before.

**Where the goal actually matters:** `GOAL_FIRST_SLUGS` orders the challenge
picker and decides which activity carries the recommended badge, and which one a
new account is provisioned with. Get stronger leads with Workouts, then Cycling.
Improve energy still leads with Workouts too; the goal is a motivation, not a
filter, and both lists offer all six activities.

**The old value stays legal, on purpose.** The CHECK constraint on
`prelaunch_registrations.primary_goal` was widened, not swapped
(`202610151200_goal_get_stronger.sql`), and the Edge Function still accepts
`sleep_better`. join.choner.io is live: a browser holding the old page in cache
would otherwise have a real signup rejected outright. `profiles.primary_goal` is
untyped text and needed no migration. Stored retired values are dead weight, not
a bug: the mapping is only ever called during onboarding, which runs once, so a
legacy value never reaches `GOAL_FIRST_SLUGS`. On Edit profile it simply shows
as nothing selected until they pick again.

**Timing.** Done now, while the only First 200 registrations are Dinesh's own
tests, because the cost of this change rises with the row count and with nothing
else.

---

## 15 October 2026 — the intro says the name out loud

**Choner is said "Connor".** People hear a name from a friend before they type
it, so the wrong sound is also a wrong search, and no logo can fix a sound. The
intro's hourglass gave up its place to an audio button; the hourglass moved to
the ending screen, where tilting it is a reward rather than a secret.

**Order on the intro:** THE FIRST 200, choner., the button, then the copy. The
top three settle at once as one opening statement.

**The spoken line was removed.** A caption under a five second clip read as a
subtitle and told the joke before the clip could land.

**The ending screen's orange tick** gave up its circle to the same button and
survives as a 19px mark on the end of "You're in.", which is already doing the
confirming.

### Three things the brief asked for that could not be built as written

**1. The iOS silent-switch check does not exist.** iOS gives JavaScript no way
to read the switch, and audio plays silently rather than failing when it is on,
so there is nothing to detect. The label carries "(sound on)" on iOS instead of
pretending to test for it. Confirmed working on a real iPhone, 15 October.

**2. The two-format selection was a liability, not a safety net.** The brief had
the page choose between `.m4a` and `.mp3` by codec support, which means the
browser picks the m4a first. The recording is an mp3, so that branch asked for a
file that does not exist and the whole control vanished. One filename now. MP3
plays everywhere that matters.

**3. The intro's reveal clock belonged to the hourglass** — the fill ended and
the words followed. With the glass gone the intro keeps its own timer, so Count
Me In still arrives at about 2.5s. The audio never gates the signup, and a
missing recording hides the control rather than showing a dead button, which is
why the page can ship before a final take exists.

### The viewport bug worth remembering

**`100vh` lies on iOS Safari.** It is the LARGE viewport: the height the page
would have if the address bar and the toolbar were hidden. Both are visible on
first load, so a shell sized to `100vh` is about 190px taller than what the
person can see, and anything anchored to its bottom lands under the toolbar.
That is why Count Me In needed a scroll on an iPhone 12. `100svh` is the
always-visible area and is now declared after the `vh` line as the fallback.

Below about 600px of visible height the fixed parts already fill the screen, so
the audio button, the wordmark and the copy take their size from the viewport
too, capped at the design value. A tall phone is unchanged; a short one shrinks
rather than pushing the button off. Verified at 320x568, 360x500, 360x560,
360x640, 390x654 and 390x844.

**The spacing lesson:** splitting leftover height evenly above and below a block
puts a void on each side of it and makes three elements read as adrift. The copy
follows the button at a fixed distance and all the slack collects in one place,
above the call to action.

---

## 15 October 2026 — why the welcome email sat in Promotions, settled by test

It was never the design, and it was never the sender. I spent most of a day
blaming both.

**The experiment that cracked it was an accident.** Supabase's own auth
verification mail and the First 200 welcome went from the **same address**,
the same domain, the same Amazon SES IP, to the **same fresh Gmail account**,
on the same day. "Confirm your Choner account" landed in the inbox. The
welcome did not.

One comparison, and it eliminates the sender, the domain, the IP, SPF, DKIM,
DMARC, reputation, `List-Unsubscribe` and the recipient's history, because both
messages shared every one of them.

**It also clears the design.** The verification mail is a card too: dark header
bar, rounded panel, big orange button, footer. Inbox anyway. From the other
direction, a stripped version of the welcome with no table, no colour and no
links at all still went to Promotions, which says the same thing.

### What four tests actually showed

Each sent to an address that had never seen this domain, one variable at a time:

| # | Variant | Result |
|---|---|---|
| 1 | One job only. Zero links, a preheader, a "sent to you because" footer, subject "Your Choner access code" | **Inbox** |
| 2 | Plus the mission copy, "we'll be in touch", a reply invitation | **Inbox** |
| 3 | Plus the referral link, minus the reply invitation | **Inbox** |

So the brand copy is fine. **The referral link is fine.** The thing that was
never fine was the shape: an email with no preheader, no "sent to you because"
footer, and a subject that announced membership rather than naming its
contents. It read as a mailshot because it was built like one.

### The three that have to stay

1. **A preheader** stating the one thing the email is for.
2. **The "This email was sent to X because..." footer.**
3. **A subject that names the contents and promises nothing.** "Your Choner
   access code", shaped after "Confirm your Choner account", the mail that
   always reached the inbox.

`List-Unsubscribe` is gone, and that is correct for a single transactional
mail. **The launch email to all 200 is genuinely bulk and must carry it.** Both
source files say so where whoever writes that broadcast will see it.

### The method, which is the real lesson

A week of reasoning about Gmail's classifier produced three confident wrong
answers from me: the header, then the layout, then the sender. Four sends to a
clean address, one variable each, produced the right one in an hour. **There is
no cache and no waiting period**: Gmail classifies each message at delivery
from its own content. If this regresses, change one thing, send to an address
that has never seen the domain, and read the result.

---

## 16 October 2026 — an expired invite stopped being invisible

**The defect.** Invite expiry was enforced in exactly one place: a BEFORE
UPDATE trigger (`202609291300`) that raises an exception when someone tries to
accept past `expires_at`. Nothing ever wrote the row off, so an invite nobody
accepted stayed `pending` for ever. Three consequences, each worse than the
last:

1. `listMyPendingInvites` filtered on `status = 'pending'` alone, so a dead
   invite came back looking exactly like a live one.
2. Find printed its code under the words **GOOD FOR 48 HOURS**. One real
   account's screen said that for over a day about a code that had stopped
   working.
3. The inviter stayed at `partner_state = 'invited'`, which `get_match_pool`
   excludes. **A dead invite quietly took them out of the match pool with no
   way of knowing.** Someone whose friend never joined would wait for ever,
   see a code that fails, and never be offered a match.

Found by Dinesh on his own account, 15 October. Blast radius at the time:
exactly one user, zero genuinely live invites, which is the cheapest moment
this could possibly have surfaced.

**The decision: tell them, do not move them.** The screen now says "That invite
expired", drops the dead code, and offers three doors: *Search for a match*,
*Invite someone*, and *Already on the move*, the same directory link the Find
landing carries. The state is not changed on their behalf.

The alternative was to return them to the pool automatically. Rejected: it acts
for someone without asking, and it hides the thing that went wrong instead of
explaining it. Staying out of the pool is fine as long as it is a choice
somebody made knowingly.

**`expire_stale_invites()`** marks run-out rows hourly via pg_cron, so the data
is honest for anyone reading the table rather than the app. It deliberately
does **not** touch `partner_state`, for the same reason. The client also
compares `expires_at` itself, so the screen is correct with or without the
sweeper having run.

### While we were here: two different things are called "solo"

This caused a real misunderstanding, so it is worth writing down.

- **Solo *mode*** — the product idea of doing a challenge with no partner. It
  was **removed** on 25 September (see that entry, and the "not a reachable UI
  state" note). No solo panel, no "Half a heart is still a start", no
  "Continue solo, for now".
- **`partner_state = 'solo'`** — an internal challenge state meaning *no
  partner yet, available to be matched*. It is **alive and load-bearing**. It
  is the default from `partnerStateOf`, what "Search for a match instead"
  sets, and one of the two states `get_match_pool` will consider. Remove it
  and nobody can ever be matched.

The names collide and the meanings do not. If `partner_state` is ever
renamed, `available` would say what it means.

---

## 16 October 2026 — The First 200, made visible in the app

The campaign dead-ended. `link_first_200()` sets `profiles.is_first_200` on
email verification, and **nothing in the app read it**: `grep -rn is_first_200
app/ features/` returned nothing at all. 200 people were about to be told "when
Choner opens, we'll recognise you", wait two weeks, open the app, and see
exactly what a stranger sees.

**Where the recognition went: Profile.** Three placements were drawn up (a line
on Home, a one-time first-launch welcome, a row on Profile) and Dinesh chose
Profile, the quietest. It is a tinted pill under the name, "One of The First
200", with no gradient fill and no shadow, because the glow is retired
everywhere but the verified-email checkmark.

**No number.** Not "you're #47". The data cannot honestly support it: codes are
not issued in arrival order and a row can be claimed long after it was created.
A made-up number is the kind of thing nobody later remembers was made up.

**The code screen hides itself.** "Have a code?" appears on Profile only while
`is_first_200` is false, and disappears the moment it is true. Most of the 200
never see it, because verifying the address they registered with links them
automatically. It exists for someone who signed up with a different address.

**One field, not two** (FIRST_200_BUILD_SPEC 7.1, 14 October). `claim_prelaunch`
already matches either an `access_code` or a `claim_token`, so the same box
takes both and can take whatever comes later. Asking "what kind of code is
this?" before someone has typed it is a question only we care about.

**Every refusal blames the code, never the person.** The RPC raises
`code_not_found`, `code_already_claimed` and `not_authenticated`, and each gets
its own sentence. "Already claimed" is the state everyone forgets to design and
everyone eventually hits, so it says what to do next: sign in with the other
account. No attempt counter and no lockout, because needing an account is
already the rate limit, which is why `claim_prelaunch` is granted to
`authenticated` only.

---

## 16 October 2026 — a typo checker now, social sign-in later

**The failure, measured.** The First 200 waitlist is 87% Gmail, and **one
registration in eight so far has been lost to `gmail.con`**. That address
passes every format check there is, ours, zod's and the browser's own
`type="email"`, because nothing about it is malformed: the format is perfect
and the domain is wrong.

**In the app a typo costs more than an undelivered email.** The verification
link never arrives, so the account can never be used, and `link_first_200()`
matches on the *verified* address, so their place silently fails to attach and
they arrive as a stranger. If the typo lands on a real person's address, that
stranger gets a confirmation email for an account they never made, and a spam
complaint there would cost us the inbox placement we just won.

**Shipped:** `features/auth/email-typo.ts`, the same checker that runs on
join.choner.io. Suggests on blur, never blocks, one tap to accept, withdrawn
the moment they type again. 30 tests. The two lists must be kept in step; both
files say so.

**Social sign-in was considered properly and parked**, not dismissed. One-tap
sign-in removes typos completely and arrives pre-verified, which is strictly
better. It needs `eas credentials` finished first for the Android SHA-1, so it
sits *behind* the release plumbing rather than beside it, and it moves all auth
testing off Expo Go onto development builds. Two to three days against a date
with no slack.

**It is scheduled for the App Store review window**, where there is genuine
dead time and a slip costs 1.1 rather than the launch. Full plan, including the
four things that will bite, in `docs/SOCIAL_SIGN_IN_PLAN.md`. The sharpest:
Apple hands over the full name **exactly once**, and Hide My Email gives an
address that can never match a First 200 registration, so the code screen stays
necessary either way.

---

## 16 October 2026 — two areas, and the untagged location it uncovered

**#140, and I was wrong about the cost.** I first called it a schema question
for Gayan and suggested parking it until after launch. Having actually traced
it, the surface was far smaller than that implied:

| | |
|---|---|
| `matching.ts` | **nothing** |
| `get_match_pool` | one line: `=` becomes `in` |
| `join_match_pool` | one parameter |
| schema | one column |
| the form | the chip picker takes a second |

**The scorer needing no change is the point.** `locationProximity` already
compares `locationTags` as sets and scores by overlap. The data model was
always shaped for a set of corridor tags; only the input was narrowed to one
area. Widening it feeds more tags into machinery that already handled them.

**A second column, not an array.** The product rule is exactly two, not "many".
Two columns say that in the schema, need no length check, no data migration and
no change to readers that only want the first. Two check constraints keep the
pair honest: the second area must differ from the first, and cannot exist
without it.

**`p_clear_location_2` exists because `coalesce` cannot tell "leave it alone"
from "they removed it".** Without the flag, nobody could ever go back to one
area once they had two. That is the kind of thing that ships and is reported
three weeks later as "it won't let me change my area".

### The real find: Mattegoda was unmatchable

Proving that a second area widens the tag set needed a one-area control, and
Mattegoda's came back **null**. It was the only one of the 68 locations with no
corridor tags, because the migration that added it on 14 October added the
location and not its tags. That migration was mine.

`get_match_pool`'s own comment says an empty tag set "blocks in-person pairs at
the hard filter". So **anyone whose only area was Mattegoda could not be matched
in person at all**, silently, with no error and nothing in the UI to suggest
why. Two of the First 200 registrations had picked it.

Fixed in `202610161300`, with the same tags as Piliyandala. Zero untagged
locations now.

**The lesson worth keeping:** adding a row to `locations` is never the whole
job. A location without corridor tags is worse than a missing location, because
a missing one cannot be chosen and an untagged one can be chosen and then
quietly fails.


---

## 19 October 2026 — "Separately, together" has no verification, and it is probably the majority mode

**Context:** The two session flows are not symmetrical, and the gap is structural.

Together (6A) ends in a QR scan: one partner issues the code, the other scans
it, and `planStep` only opens that step once **both** have tapped "I'm here".
It cannot be completed alone. Separately, together (6B) ends in
`p.me.checkin === 'done'`, a single self-reported tap.
`components/plans/steps/SessionSteps.tsx:276` states the choice plainly:
"Partner visibility, not verification: their check-in is the nudge."

**Why this matters more than it looks:** separate is probably not the minority
case. `judgePair` hard-filters an in-person pair on same gym, a shared location
corridor, the same time of day, and overlapping days. Four filters, any one of
which rejects the pair outright rather than scoring it low. A separate pair
clears none of them. In a city where traffic decides everything, most pairs
will land in the half of the product with the weaker loop.

**Options considered:**

1. **Mutual proof, now called Show Me.** The photo moment already exists, is camera-only, and is
   "only visible to your partner, once". Make it a trade: you see theirs once
   you have sent yours. Fixes the first-mover problem (today, checking in first
   earns you nothing), turns a self-report into an exchange, and makes the photo
   worth taking. Cheap, because capture, storage and the partner link all exist.
   Collides with open decision D7, which would be settled in the same change.
2. **A shared moment.** `starts_at` is agreed and then nothing marks it. Push
   both at the agreed time saying the other is starting too, and show their
   state live while the window is open. Converts a solo tap into a two-person
   event without either person going anywhere. Uses `notify_user` and plan state
   that already exist.
3. **A shared consequence.** A streak belonging to the pair rather than to each
   person. Powerful, but shared consequences are exactly what makes people lie
   to protect a partner.
4. **Real verification.** Live-camera-only inside the session window, or step
   data. Gives separate mode what together mode has.

**Decided:** build 1, then 2.

Option 3 is not ruled out, but the existing recovery flow is the gentler path
and gets tried first. **Option 4 is rejected**: it is heavier than it sounds,
privacy-awkward, and policing people is at odds with the warmth of the rest of
the app. Recorded as rejected rather than omitted so it is a decision with
reasons rather than a gap.

**Decided by:** user, 19 October 2026.

---

## 19 October 2026 — Live video: recorded clips are the proof, live is for company

**Context:** User proposed live video as the anti-faking mechanism for separate
sessions, with an option to share publicly.

**What was already true.** The anti-fake property was built months ago.
`features/challenges/capture.ts:24` is camera-only on purpose, with no gallery
fallback: "The whole point of photo proof is that it was taken now, and a
library picker would let an old or staged shot through."

**The separation that settled it:** the property being asked for comes from
**recorded now**, not from **live**. Live streaming adds enormous cost for
something capture-now already delivers.

**Decided:**

- **Proof becomes a short video clip, called Show Me**, not a photo.
  Camera-only rule unchanged,
  recorded inside the session window. The real work is that video cannot ride
  through as base64 the way the photo does, so it needs a file upload to
  Storage, a size cap and a retention rule. Days, not a rewrite.
- **The clip is a trade**, per the entry above: you see theirs once you send
  yours.
- **Public sharing is out of v1 entirely.** Partner-only carries no moderation
  burden.
- **Live video stays in the product, as co-presence rather than verification.**
  A third mode beside `together` and `separate`, called **Same Room**: both on
  camera at the agreed time, phone propped against a wall. This is the one case where the camera can
  point at you for a whole session, and it is what makes home workouts and yoga
  work properly, which are the weakest matches the app can currently make.

**Considered and rejected for now: live streaming as proof.**

- You cannot film yourself mid-exercise outdoors. Running, lifting and swimming
  put the phone in a pocket. The filmable moments are before and after, which is
  a clip, not a stream. (User's correction accepted: indoors, propped against a
  wall, the objection does not hold. Hence co-presence above.)
- It needs a media vendor Supabase does not provide, billed per
  participant-minute, plus a custom dev client. Roughly 36,000
  participant-minutes a month at 200 users, three sessions a week, thirty
  minutes. Tens of dollars, not the expensive part.
- It lands on the user's mobile data while they exercise. Tens of megabytes for
  a session against two or three for a clip.
- **Public live video cannot be pre-moderated**, and Apple's Guideline 1.2 wants
  filtering, reporting, blocking and a published abuse contact. `report_and_block`
  covers part of that. Two founders cannot watch a live feed. This is the kind of
  thing that stalls a review, and the Android clock is the tight one.
- Filming in a gym films people who did not agree to be filmed. In Colombo, and
  particularly for women, that is not hypothetical. One incident would cost more
  than the feature could earn.

**Also noted:** slide 8 of the October 2026 pitch deck ("Beyond one city")
already describes live co-presence, down to the timer starting only when both
are in. The idea was already written down before this conversation.

**Decided by:** user, 19 October 2026.

---

## 19-20 October 2026 — Instant matching: Who's In now, Flare much later

**Context:** User proposed two instant-matching features. An instant online
session (post that you want to work out now, people with notifications on for
that activity get a "join in 5 or 10 minutes" push, possibly as a group), and a
live search at a location (go to a park, find runners near you, pair on the
spot).

**Who's In is the stronger of the two**, for one specific reason: online has no
geography, so it has no density problem. All 200 users are in the same room.
That is the liquidity instant matching needs and almost never has. Most of the
non-video plumbing exists already: `notify_user`, live push, and activity
preferences on the profile. The joiner's button is **"I'm in"**, which the
signup confirmation's "You're in." already set up.

**Flare: the Uber reframe, and what it changed.** This was first logged as a
time-boxed broadcast over corridor tags with no map and no GPS, which was a way
of dodging a safety problem rather than solving it. User's framing on 20 October
was a live search, "just like we search for an Uber cab live", and that is a
better object than either version:

**Uber is not a browsable map of drivers.** You never see who they are, where
they are, or that they exist, until you request and the system matches you.
Identity is exchanged after the match, location goes to one person, and the
whole thing expires. Request and match, never browse.

That answers the stranger-locator objection properly, which has two consequences:

- **GPS comes back.** The tags-only version existed to avoid real location. The
  Uber model makes real location safe to use, so Flare needs `expo-location`
  and a background-location justification at review. Neither exists today: there
  is no location dependency in the project and no coordinates stored anywhere.
- **Density is now the only blocker, and it is unchanged.** Uber works because
  there are thousands of drivers. With 200 users across 68 Colombo locations a
  live search returns nobody almost every time, and a feature that answers
  "nobody" makes the app feel dead.

**Decided:**

- **Who's In first**, two people, opt-in per activity. Not groups: ten people on
  live video is ten times the minutes, needs a different class of server, and
  puts us in charge of moderating a live room of strangers.
- **Flare is a later release**, explicitly deferred on density rather than on
  safety. It is request-and-match, never a browsable map, and it will need real
  location when it is built.
- **Groups and live maps are gated** on Who's In and Flare showing real demand.
- A "join in 5 minutes" push is the most interruptive message the app can send.
  It must be opt-in per activity and trivially switched off, or people will mute
  Choner entirely and the daily reminder goes with it.

**The strategic tension, recorded deliberately:** both of these are drop-in
features. Find someone now, do a thing, move on. The product being launched is
the opposite: one person, matched carefully, committed to over weeks. Drop-in
sells convenience; pairing sells commitment, and commitment is what makes Choner
different from a WhatsApp group. They are close to a second product in the same
app, and if they arrive before the pairing loop has proved itself there will be
no way to tell which one people came for. The First 200 is the one clean read on
that question.

**Decided by:** user, 19 and 20 October 2026.

---

## 19 October 2026 — The build sequence after launch

**Decided**, in order:

1. Ship the current MVP and learn whether paired commitment holds.
2. **Same Room**: live co-presence for home sessions, pairs only, private.
3. **Who's In**: instant online sessions, two people, opt-in per activity.
4. **Flare**: live search for someone near you now. Request and match, never
   a browsable map. A later release, held on density.
5. Groups and live maps only if Who's In and Flare show real demand.

Nothing in 2 to 5 is before launch. The ordering is deliberate: 2 is the safest
place to learn live video, because both people already matched, already
committed, and already know each other's name. If video is going to be miserable
on local mobile data at 6am, that is discovered with two consenting users rather
than in front of a crowd. 3 then reuses that foundation, and 4 needs no video at
all.

**Decided by:** user, 19 October 2026.

---

## 19 October 2026 — A contact route on The First 200, and a 404 caught on the way

**Context:** The form had no way to contact us at all. The only outbound link on
the entire page was `/privacy.html`. With three registrations, one person who
hits a problem and cannot reach anyone is a third of the waitlist.

The welcome email was better than it looked: `register-first-200/index.ts:192`
already sets `reply_to: hello@choner.io`, so a reply lands somewhere. The email
just never said so, because the "hit reply" line was removed. Worth noting that
the deliverability experiment logged at the top of `email.ts` shows variant 2,
*with* a reply invitation, reaching the Inbox. Removing it was preference, not
necessity, and a contact line costs nothing in placement.

**Shipped:**

- `Have something to tell us? contact: hello@choner.io` as the last line of the
  confirmation screen, a real `mailto:`, in the muted reassurance style so it
  does not compete with the invite above it.
- A **Terms** link beside the privacy link on the last step. `terms.html` had
  been live since the legal pages went up and was reachable from nowhere.
- The consent sentence itself was left untouched. It is what people agreed to,
  and the link is a reference rather than a new condition.

**The bug this caught, which was mine.** The terms link was first written as
`/terms.html`, relative to join.choner.io. It 404s there: `terms.html` is served
from choner.io, not the join subdomain. Verified
(`join.choner.io/privacy.html` 200, `join.choner.io/terms.html` 404,
`choner.io/terms.html` 200) and changed to the absolute URL before the file was
handed over.

**Two things worth remembering:**

- **There are two different privacy policies and that is correct.**
  `web/first-200/privacy.html` is the short one scoped to what the waitlist form
  collects, and it is what the form links.
  `web/legal/privacy.html` is the longer app policy for the store listings. A
  change to one does not reach the other.
- **Opening `web/first-200/index.html` directly hides the speaker button.** The
  file renders as a `data:` URL snapshot, which has no base address, so
  `choner-welcome.mp3` cannot resolve, the audio element errors with code 4, and
  the handler hides the control rather than leaving a dead button. Served over
  HTTP from the same folder it is present and working. This is correct
  behaviour, not a bug, and it cost a round of confusion once already.

**Decided by:** user, 19 October 2026.

---

## 19 October 2026 — Distribution is the bottleneck, not the form

**Context:** Three registrations, all on 16 October, none since. Cloudflare Web
Analytics was checked to find out whether nobody was visiting, or people were
visiting and not finishing. The beacon was verified live first
(`beacon.min.js` loads, `__cfBeacon` present, posts to
`cloudflareinsights.com/cdn-cgi/rum`).

**The numbers, 30 days:**

| | |
|---|---|
| Visits | 20 |
| Page views | 20 |
| Interactions on `#f-name`, the form's first field | 10 |
| Registrations | 3 |

**20 visits, about 10 form starts, 3 completions.**

**Conclusion:** the page works. Half of everyone who lands starts the form and
nearly a third completes a seven-step signup. Those are good rates for a form
this long. **Nothing about the product needs fixing; everything about
distribution does.**

The Uber cards had produced nothing at that point, but they had also not been
handed to anyone yet, which the registrations confirm: no row carries a `source`
value. The channel is untested, not failed.

**Also noted:** the three registrations are in Mattegoda, Thalawathugoda and
Gampaha. None of them can be paired with each other, which is the dispersion
problem in miniature.

---

## 19 October 2026 — 200 pairs is 400 people, and the funnel needs roughly 700 to 800

**Context:** User's own point, and it is the right frame: The First 200 does not
mean 200 people on the platform, it means 200 working pairs.

**The funnel loses people at four stages, not one:**

1. Sign-up to install.
2. Install to matchable. Onboarding has to be finished: activity, areas, times.
   Anyone who stops halfway is in the database and invisible to the matcher.
3. **Matchable to matched.** The harshest stage, and the one the code decides.
   An in-person pair must clear a shared corridor, the same time of day,
   overlapping days, and the same gym where that applies.
4. Matched to working. Both show up, more than once.

At roughly two thirds per stage, 500 sign-ups yields something near 100 working
pairs. **Plan for 700 to 800 to land 200.**

**Stage 3 is the cheap one to move**, and three things move it more than extra
sign-ups: how the mode question is framed (anything nudging people toward
`together` narrows the pool on the way in), asking for a second area rather than
treating it as optional, and multi-select times, which the form already does.

**Concentration beats volume.** 200 pairs spread evenly over 68 locations will
not pair. 300 people in six corridors will out-pair 600 scattered across the
city. Distribution effort should be aimed at a handful of areas rather than all
of Colombo.

**The metric worth watching** is not the registration count but pair capacity:
of the people registered, how many share a corridor, a time of day and a day
with at least one other person.

---

## 20 October 2026 — What the four new features are called

Named before any of them is built, so the log, the deck and the product use one
vocabulary rather than three.

| Feature | Name |
|---|---|
| Both on camera for a whole home session, a third mode beside Together and Separately, together | **Same Room** |
| The short video proof, traded both ways | **Show Me** |
| Post that you want to train now, others join | **Who's In** |
| Live search for someone near you right now | **Flare** |

**Same Room** says the thing the feature delivers rather than describing the
mechanism. Two people in different places, one room. "Together, on video" was
the alternative and it only described.

**Show Me** is a request rather than a label, and it is already the rule: you
show, then you see. The trade itself stays unnamed. It is one sentence in the
UI, **"Send yours to see theirs."**, not a feature with a page.

**Who's In** is literally the question being asked when someone posts. The
joiner's button is **"I'm in"**, and the signup confirmation already says
**"You're in."** The same two words in three places, each a different moment in
the same relationship: you joined, you're joining, who's joining.

**Flare** is one-shot, urgent and expiring, and it does not suggest a map, which
matters because Flare is request-and-match rather than browse. "Ping" was the
safer alternative.

**Two things left deliberately unnamed.** The mutual trade is a rule about how
Show Me works, not a feature. The shared moment (both pushed at the agreed time,
partner state visible while the window is open) is internally the **session
window**; to a user it is a notification, and a notification carrying a brand
name is worse than one without.

**Rejected on a collision:** "Out now" and "I'm here" for Flare.
`features/plans/copy.ts:41` already uses `imHere: "I'm here"` for the
together-mode day-of tap, and two different things sharing a label in one
product is how support tickets start.

**Decided by:** user, 20 October 2026.

---

## Apple: enrolled, and Sign in with Apple held back to v1.1

**Apple Developer Program paid 27 October 2026**, US$98.99/year, Individual
rather than Organization. Organization needs a D-U-N-S number and weeks of
verification; Individual usually clears in a day or two. It **auto-renews**
27 October 2027 and must be cancelled at least a day ahead to avoid the charge,
which is the one difference from Google's one-off $25.

Apple became the faster route to being live the moment Play's testing gate
appeared. Play wants 12 testers for 14 continuous days; TestFlight wants
nothing, and App Store review is usually a day or two. Android is late November,
iOS can be a fortnight.

### `usesAppleSignIn` turned off

`app.json:23` declared `usesAppleSignIn: true` with **no feature behind it**.
`expo-apple-authentication` is not in `package.json` and never has been.

What exists is two thirds of the work, which is what made it look finished:

- `components/auth/SocialButton.tsx` renders an Apple tile, and **nothing
  renders `SocialButton`**. It was built and never placed on a screen.
- `features/auth/api.ts:152` `signInWithAppleIdentityToken()` exchanges the
  token for a session, and its own comment says "the actual native call lives
  in the screen" — a screen that does not exist.

So the app was asking Apple for a capability it cannot use. Harmless most days;
on a first submission it is a mismatch a reviewer can see and ask about, and a
question costs a review cycle. Set to `false`. It flips back when the feature
ships.

### The First 200 collision, found before building rather than after

**Apple's "Hide My Email" breaks the automatic First 200 claim.**

`202610061200_first_200_registrations.sql:296` claims a registration by matching
the signup address against the registered one:

```sql
where email = new.email::citext and claimed_by is null
```

Tap Hide My Email and Apple hands back `…@privaterelay.appleid.com` instead of
the real address. No match, no claim. The registrant lands in the app as a
stranger holding a First 200 email that appears to be worthless — the worst
possible first contact with the 200 people who matter most.

It degrades rather than breaks: `claim_prelaunch(p_code)` still works and
`app/profile/code.tsx` already exists. But the silent path is the one people
actually get, and it is the one that fails.

**Decided: Sign in with Apple is not in v1.** When it ships it carries a
`privaterelay` check that asks "what email did you register with?" and matches
on that, rather than leaning on the manual code as the primary path.

Two Apple facts to carry into that work:

1. **Apple gives the user's name exactly once**, on the very first sign-in ever.
   Drop it and that account has no name permanently.
2. **Adding Google sign-in makes Apple sign-in mandatory.** Apple requires it
   alongside any other social provider, so the parked social work is both or
   neither, never Google alone.

**Decided by:** user, 2 November 2026.

---

## Email verification sends people to choner.io, and why it is not a code bug

Reported again on 2 November: the verification link from the real app lands on
the marketing site instead of opening the app.

**The app is correct.** `features/auth/api.ts:81` passes
`Linking.createURL('/verify-email')` as `emailRedirectTo` on every signup, which
in an installed build resolves to `choner:///verify-email`. Every destination
exists: `app/(auth)/verify-email.tsx`, `verified.tsx`, `link-expired.tsx`.

**The fault is Supabase's redirect allow-list.** `choner://` is not on it, and
when Supabase rejects a `redirect_to` it silently substitutes the **Site URL**,
which is `https://choner.io`. That substitution is the whole bug.

**Why it survived three weeks:** it cannot be reproduced in development. In
Expo Go the generated URL is an `exp://…` address that is handled differently,
so the flow looks correct every time a developer tests it. Only an installed
build shows it, and until the APK there were no installed builds.

**The fix is two dashboard fields, no code and no deploy.** Authentication →
URL Configuration: add `choner://**` to Redirect URLs, and point Site URL at
`choner://verify-email` so the fallback lands somewhere sensible. Owned by
Gayan or Dinesh; the dashboard needs a sign-in, which I do not do.

### Related, and worse in the long run

**`app.choner.io` does not resolve.** No DNS at all:

```
app.choner.io/verify-email                        → could not connect
app.choner.io/.well-known/apple-app-site-association → could not connect
```

`app.json:25` declares `applinks:app.choner.io` and
`android/intentFilters` claims the same host, so every universal link the app
claims to handle points at nothing.

Not a submission blocker, and the allow-list fix above makes the custom scheme
work. But a `https://app.choner.io/verify-email` link is the better answer
eventually, because some email clients strip custom schemes like `choner://`
entirely and a real HTTPS link never gets stripped. Parked until after the store
submission, deliberately: it needs DNS, a host and a signed
apple-app-site-association file, and none of that is worth doing in the week of
a launch.

**Decided by:** user, 2 November 2026.

---

## The allow-list fix is live, measured without a device

The section above left the Supabase allow-list as an open dashboard task. It is
done. Measured against production on 2 November 2026, and the measurement is
worth keeping because it needs no build, no device and no inbox.

`/auth/v1/verify` validates `redirect_to` **before** it looks at the token, so a
deliberately invalid token still reveals the decision in the `Location` header:
an allow-listed address is echoed back, a rejected one is replaced by Site URL.

```
redirect_to=choner:///verify-email        -> choner:///verify-email#error=...
redirect_to=choner:///reset-password      -> choner:///reset-password#error=...
redirect_to=https://choner.io/verify-email -> https://choner.io/verify-email#error=...
redirect_to=https://not-allowed-xyz.com/x  -> https://choner.io#error=...        <- rejected
```

The last line is the control: without it, an echo proves nothing, because every
answer would look like a pass.

So every address the app actually sends is accepted — the three-slash form
`Linking.createURL()` produces included, which is the spelling a `choner://**`
pattern could plausibly have missed.

### The reported failure came from the web app, not the APK

The confirmation email sent at 11:54 UTC still carried
`redirect_to=https://choner.io`, and that is not a leftover of the allow-list:
the `/signup` request behind it logged `"referer": "https://choner.io"`. A
React Native client sends no referer. That signup happened in the **web** build,
where `Linking.createURL()` resolves to an `https://choner.io/...` address and
the right destination is the website.

Worth saying plainly, because it is the trap in testing this: verifying from the
web app is supposed to land on the web app. Only a signup made **in the mobile
app** produces a `choner://` link, so only that one can open the mobile app.

### What is still true

1. **Resend still goes to the website** until #162 is merged and in a build.
   The allow-list cannot fix that one: the old build sends no redirect at all.
2. **The browser still opens first**, always. The token is checked server-side
   at `/auth/v1/verify`, so the email is confirmed at that moment and the app
   is only where the 303 lands. There is no configuration that skips the hop —
   skipping it needs a `{{ .TokenHash }}` template pointing at a link the OS
   hands straight to the app, which is the parked `app.choner.io` work.
   `parseAuthLink()` already handles that shape, so it is a template and a
   domain away, not an app rewrite.

**Measured by:** Claude, 2 November 2026.

---

## Bellanwila Park, 3 November: the channel works, the pairs do not

First field distribution. Dinesh and the team handed out leaflets and talked to
people at Bellanwila Park on a rainy afternoon. **Five conversations, three
registrations.**

Everyone reached was male. Two cyclists and one person working out in the
18-24 range, one runner late 20s to early 30s, one swimmer in the lower range.

### The conversion rate is the finding

| Channel | Reached | Registered | Rate |
|---|---|---|---|
| Website, 30 days to 20 October | ~20 visits | 3 | ~15% |
| Bellanwila, one wet hour | 5 conversations | 3 | **60%** |

Four times better, in the rain, on a first attempt, against a channel that had
produced nothing for five weeks. **The QR ride cards, handed out since mid
October, have produced zero registrations carrying a source.** The leaflets
produced two in an hour.

Face to face is the channel. Everything before this was noise.

### Three registrations, zero possible pairs

```
18:53  cycling   together  Kohuwala        every time slot   source: park
18:55  running   separate  Havelock Town   early morning     source: park
20:27  running   together  Boralesgamuwa   evening, night    source: null
```

Kohuwala and Boralesgamuwa share **both** `high_level` and `horana_road`, so
the corridor filter would pass them happily. They are split by activity. The
two runners are split twice over: opposite modes, and dawn against night.

So three people from one park, none of whom can be matched to another.

**The two cyclists were standing together when they were approached, and only
one registered.** They already train together. They are exactly the thing the
product is trying to manufacture, and the process let one of them walk away.

### The process change this buys

**Do not leave a group until every person in it has registered, and tell them
to pick the same mode and the same time slots.**

A pair signed up together is worth more than six scattered individuals. The
First 200 is 100 pairs, not 200 people, and pairs are cheapest to collect when
they are already standing next to each other. This is the same density finding
as the 16-registration audit on 20 October, where 120 combinations produced
**zero** who could meet in person; the difference is that in a park the pair is
physically present and the problem is solvable on the spot.

### The 14-day plan: yes, but the park is the floor

Dinesh proposes 14 days of this before a launch at the end of November.

The arithmetic: a rainy day gives 5 conversations and 3 signups; a good
two-hour day might give 20 conversations and 12 signups. Fourteen good days is
168, which with the existing 21 reaches 190.

**It will not run that way.** Fourteen consecutive good days in Colombo in
November is not a thing, and two hours of approaching strangers every day is
more tiring than it looks on day one. Halve it. **100 to 120 by the end of
November** is the honest expectation, and that is six times the current total.

### The running club is the multiplier

A cyclist volunteered the Instagram page **`lightningbyneesh`**, which organises
running events said to draw around 50 people, weekly or monthly.

Fifty runners, one place, one time, with the organiser's implicit endorsement,
pre-sorted by activity and containing people who already run together. At the
observed rate that is **~30 registrations in one evening**, worth three park
days in two hours.

**Ask for the next three event dates rather than one**, and ask the cyclist who
gave the page for an introduction. A warm intro from a member converts better
than a stranger with leaflets.

Two club events a week plus park days is what actually reaches 200. The park
alone does not.

### Two flags

**The database is 10 male to 5 female.** Every person reached at the park was
male. That skews the matching pool, weakens the pitch, and leaves half the
market untested. Two men approaching women in a park is a poor channel and is
not the fix. **Mixed running clubs are**, because the group setting supplies the
trust the park cannot.

**Tag each park separately** — `source=bellanwila`, not `source=park` — or in
two weeks there is no way to tell which locations convert and no basis for
choosing where to spend the sixth day.

### The untagged registration: a delayed conversion, and a leak worth closing

The 20:27 registration carries **no source tag** while the other two carry
`park`. I asserted this meant someone took a leaflet home and registered that
evening, which I had no basis for at the time. Dinesh confirms the team left
around 19:30, so the registration did come an hour after they had gone.

**Leaflets convert on a delay.** That is the good half, and it means a day's
real yield is not countable on the day.

The other half is a leak. `web/first-200/index.html:539` reads the tag from the
query string:

```js
src: params.get('src') || null,
```

So the tag survives a **scanned QR** and is lost by anyone who reads the
printed address and types it. One in three today. Any per-park comparison built
on `src` will therefore undercount the leaflet's slower, higher-intent half,
which is exactly the half worth measuring.

**Two ways to close it, neither done yet.** Print the tagged address so a typed
URL carries it, which costs legibility; or make the QR unmistakably the primary
call to action and treat untagged registrations on a park day as that park's.
Worth deciding before the next batch is printed.

**Decided by:** user, 3 November 2026.

## "Check your email": the button goes, and the exits start telling the truth

Two issues reported 2 November, #159 and #160. They sit on the same screen and
look related. They are not: one is a cleanup, the other is a consequence of how
verification polling has to work.

### #159 — "I've tapped the link" removed, the poll kept

The button existed so the onboarding flow could be tested without a working
verification email. It has done its job and is gone.

**The silent poll stays, deliberately.** `app/(auth)/verify-email.tsx:36-44`
exists because this screen used to be a dead end: the only way out was the
verification link reopening the app, and in Expo Go, or after verifying on a
laptop, it often does not. Removing the poll along with the button would have
reintroduced exactly that trap, and it matters more than usual right now, with
the Supabase redirect allow-list still unfixed and every link landing on
choner.io.

### #160 — the button was not the problem

**"Back to sign in" navigated correctly and was overridden a frame later.**

`checkVerified()` is not a read. `features/auth/api.ts:67` is
`signInWithPassword`, and it has to be: a confirmation-required `signUp`
returns **no session**, so there is nothing to poll, and trying to log in is
the only way to learn that an address has been confirmed. It fails with "Email
not confirmed" until they tap the link and succeeds the moment they have.

Which means a poll landing on a confirmed address **signs the person in,
silently**. Once that has happened the root gate takes over:

```ts
// app/_layout.tsx:125
if (needsOnboarding && !inOnboarding && !inLegalGroup) router.replace('/onboarding');
```

The gate is right. A signed-in person has no business on a sign-in screen, and
`onAuthLanding` exempts only `verified` and `reset-password` — correctly, since
those are the two screens an email link lands on *with* a session. It simply
could not tell that this particular destination had been asked for on purpose.

Every detail of the report follows from that:

| Reported | Cause |
|---|---|
| landed on the post-verification screen | the gate's `/onboarding` replace |
| `ROUTE_NAMES_CHANGED` naming the onboarding routes | two navigations overlapping, not a missing route |
| only sometimes | depends on a poll landing in the same window |
| the email was already confirmed | the link works, it just redirects to choner.io first |

**The fix:** both exits sign out before leaving, so the destination stays true.
`done.current` is set **before** the await, not after, because a check already
in flight can hand back a session once the screen has gone — the same bug by a
different route, and the one that would have made this look intermittently
fixed.

**The back arrow was fixed alongside the button.** #160 names only "Back to
sign in"; the arrow goes to sign-up with the identical defect. Flagged rather
than done silently, on the same reasoning as the Challenges heart glow in #133:
leaving a known twin in place guarantees the same report again.

### What this says about the pattern, for later

The screen signs people in as a side effect of asking a question. That is
forced by Supabase's API today and the comment at `features/auth/api.ts:38-48`
is honest about it, but it is worth naming as a design smell: **any screen that
can create a session behind the user's back will fight the root gate.** If a
"has this address been confirmed" probe ever becomes available that does not
create a session, this whole class of bug disappears and the sign-out dance can
come out.

### Verification

Run against a **fresh SDK 58 install**. `node_modules` still held 57 after
`f6188b8 chore(deps): upgrade to Expo SDK 58`, and checks against stale
dependencies prove nothing either way — a pass would be meaningless and a
failure would send someone chasing a phantom.

- `npm run typecheck` clean
- `npm run lint` clean, which is what confirms nothing was orphaned by deleting
  the button
- `npm test` — 32 suites, 313 passed, 2 skipped

**Not verified on a device.** Reproducing the original needs a confirmed
address and a poll landing in the same second, which is hard to stage and
therefore hard to prove gone. **#160 stays open** until someone signs up with a
fresh address, clicks the link, returns to the app and taps both exits. #159
closes on merge.

PR [#163](https://github.com/gayanSandamal/choner-reimagined/pull/163).

### Noted in passing

**A commit hook in this repo rewrites commit messages.** The message that
landed on `e543105` is shorter than the one passed to `git commit` and changed
`Closes` to `Fixes`. Harmless here, and the content stayed accurate, but worth
knowing before anyone relies on a commit message being exactly what they wrote.

**Decided by:** user, 2 November 2026.

## The iOS freeze: Expo Go was never going to run this app, and a real alert bug underneath

Reported 5 November: the app froze four times on iOS, mid-use, after sign in.
No error, no crash, no recovery except force-quitting Expo Go. Onboarding was
fine every time.

Two separate findings came out of chasing it, and only one of them is a fix.

### Expo Go cannot run Choner at all

This invalidates the test environment, so it comes first.

Expo Go is a fixed, pre-built app. It carries the Expo SDK's own native modules
and nothing else, and it cannot load a native module that is not in that set.
Choner depends on three that are not:

* `react-native-keyboard-controller`
* `react-native-purchases`
* `react-native-purchases-ui`

So the four freezes are not evidence about the app. They are evidence about
Expo Go being asked to run something it cannot. **Nothing observed in Expo Go
from here on is worth a bug report**, and every iOS report has to come from a
development build instead. That is also why onboarding "worked fine": the
onboarding screens happen to avoid the paths that reach into those modules.

Earlier sessions had already written down the move off Expo Go onto development
builds as a plan. It is now a precondition, not a plan.

### A real iOS alert-presentation defect, found anyway

iOS presents one view controller at a time. An `Alert.alert` raised while
another alert, an RN `<Modal>`, or a share sheet is still animating is dropped
by UIKit, and can leave a presented-but-empty window above the app: the screen
still renders and no longer accepts a touch. That reads exactly as a freeze
with no error. The promise never settles either, because neither `onPress`
fires, so whatever asked the question hangs with it.

**The codebase already half-knew this.** Three call sites work around it by
hand, each with a 300ms sleep and a comment saying why:
`components/community/FeedSafetyMenu.tsx:39`,
`components/safety/PairSafetyMenu.tsx:36`, and `app/challenge/[id].tsx:55`.
Ten other `confirmAction` sites do not, and `handleDeleteAccount` in
`app/settings/index.tsx:43-56` raises two alerts back to back with no gap at
all, the second from inside the first's `onPress`.

**Fixed by queueing in `lib/alert.ts`** rather than by sleeping at each site,
so all 13 `confirmAction` sites and all 87 `notify` sites are covered,
including ones added later:

* `present()` chains each dialog with a 350ms settle gap after it, so the next
  is never raised into the previous one's dismissal animation.
* A 30-second watchdog settles a dialog that is never answered, so a dropped
  one cannot wedge the queue for the rest of the session. `confirmAction`
  resolves **false** there: every caller guards something destructive, and a
  question nobody saw must never come back as a yes.
* `cancelable` plus `onDismiss`, so Android's back button or an outside tap is
  a cancel rather than a silent hang. iOS ignores both options.
* `notify` now passes an explicit OK button where it passed none. iOS draws the
  same single button either way, but a default button reports no press, so the
  queue would have had nothing to wait on.
* Identical alerts already queued are dropped. A burst of `notify` calls used
  to collapse to one dialog **because UIKit discarded the rest**; once they
  queue properly they would all appear in turn, making the user dismiss the
  same message twice. That is worse than the bug, so the dedupe is deliberate.

**The three 300ms sleeps stay.** The queue only knows about alerts, so it
cannot see a `<Modal>` closing. That case wants `<Modal onDismiss>`, which
fires after the dismissal animation instead of guessing at 300ms, and it is its
own change across four files. Left as a follow-up.

* `npm run typecheck` clean
* `npm run lint` clean
* `npx jest` — 33 suites, 318 passed, 2 skipped

**Not confirmed to be the freeze, and it cannot be.** The defect is real and
the fix is right either way, but nothing can be reproduced or ruled out until
an iOS build exists, and none ever has. Stating otherwise would be guessing.

### Why there is still no iOS build, and the path chosen

Every `eas` command run as `dinesh_doluweera` fails the same way:

```
Entity not authorized: AppEntity[61b5bfb4-812d-48c7-b136-0c29d9b3e182], action = READ
```

[docs/APP_STORE_CONNECT.md](APP_STORE_CONNECT.md) named this a day earlier as
the blocker to clear first. It has not been cleared. Gayan has to add
`dinesh_doluweera` to the project or move it into the `choner.io` org.

There was a way around it. An iOS **simulator** build needs no signing at all,
no Apple account and no registered device, and EAS can run an iOS simulator in
the cloud, which is the only way to see iOS from Windows. The Expo connector
available in-session holds a token that *is* authorised on the project, so that
build could have been triggered today.

**Decided against it.** A simulator build verifies the fix but cannot reach a
real phone or TestFlight, and the same access blocker has to clear before
launch regardless. Clearing it now is the shorter path to the thing that
matters. The two simulator profiles written for it were reverted rather than
left in `eas.json` as config for a road not taken.

### Dependencies aligned before the first native build

`npx expo-doctor` passed 17 of 18 checks; the failure was ten packages drifted
from SDK 58. Nine were patch bumps, but `react-native-safe-area-context` was a
**minor** mismatch (5.10.1 against ~5.11.1) and that package is native. Aligned
first, so a signing or native failure on the first-ever iOS prebuild cannot be
confused with a version mismatch. Same move as `acebca3` did for SDK 57.
On its own branch, `DineshDoluweera/chore/align-sdk-58-packages`, because it
shares no files with the alert fix.

**Separately: Node 22.12.0 is below the floor.** `react-native@0.88.1` requires
`^22.13.0`. EAS builds in the cloud on its own Node, so this does not block a
build, but it does block `npx expo start`, which a development build needs in
order to load anything. It has to be updated before the dev build is usable.

---

## 6 November 2026 — Telling people there is a newer build, without nagging them

Asked for: a notice when an update exists, "Update now" that opens the store,
and a Dismiss that closes it **but comes back on the next app open**.

### Where "there is an update" comes from

There is no `expo-updates` in this project, so nothing on the device knows a
newer binary exists, and neither store has a supported API that answers "what
version are you serving?". Scraping a listing page works until the week it
matters.

So the fact is published rather than discovered: `public.app_releases`
(202611061000), one row per platform, holding the version string and the URL
to send people to. The app compares it with its own version and offers the
notice when the store is strictly newer.

Three consequences worth knowing:

1. **The notice is a row, not a release.** It turns on by raising
   `latest_version`, and off by lowering it. It can be tested in production
   without building anything, and switched off the same way if it misfires.
2. **The URL is data too.** "Update now" opens `store_url` verbatim, so the
   iOS link can be added when there is an App Store record to link to, with no
   app update. The row is seeded at 0.2.0 — the version currently shipping —
   so merging this changed nothing anybody can see.
3. **Android only, for now.** iOS has no App Store record and therefore no
   numeric id, so it has no row. A missing row reads as "no update", which is
   the correct default rather than a gap to patch.

### NOT app_config, and NOT a version code

`app_config` holds `service_role_key` and has RLS with no policies precisely
so no client can read it. A row a client must read does not belong in the same
table as the service-role key.

And the comparison is on the version STRING, never on `versionCode` /
`buildNumber`. `eas.json` sets `appVersionSource: remote`, so EAS assigns the
build number and the one embedded in the manifest is whatever app.json last
said — the 3 November build logged that warning verbatim. Comparing those
would be comparing a real number with a stale one.

### The default-privileges trap, found by looking

The table was created with RLS on and a single `for select` policy, which is
the shape this project uses everywhere. Checking the grants afterwards rather
than assuming them turned up something else: **anon and authenticated held
ALL SEVEN privileges** — INSERT, UPDATE, DELETE, TRUNCATE and the rest.
Supabase's default privileges hand those to every client on any new table in
`public`, so the `grant select` that looked like the permission was adding
nothing.

Only the absence of a write policy was stopping a signed-in user from editing
the version every other user is told to install. That is one careless
`for all using (true)` away from being real, and it would have looked fine in
review. Fixed with an explicit `revoke all` before the grant, the same way
202607311700 does it for app_config, and verified from outside with the anon
key: select returns the row, insert and update both answer 401.

### How long Dismiss lasts

In memory, for the life of the process — `features/app-update/dismissal.ts`,
and nothing writes it to disk. A flag in AsyncStorage would turn one tap on a
busy morning into "never ask me again", permanently and silently, for the
person most likely to be running an old build.

Precise about "next app open": the JS context survives backgrounding, so
re-opening from the app switcher keeps the notice dismissed and a cold start
brings it back. If it should instead return after some time away, that is an
AppState listener in that one file and nothing else changes.

The dismissal is keyed by version, so waving away 0.3.0 does not also swallow
0.4.0 if it lands while the app is still running.

### What is not verified

The notice has never been seen on a device. It renders nothing on web by
design — there is no store to send a browser to — so the web preview cannot
show it either, and `npx jest` is standing in: nine render tests for which
states show the card and what the buttons do, and five for how long a
dismissal lasts. First real check is a build with the row raised above the
installed version.

**Decided by:** user, 6 November 2026.

---

## 2026-11-06 — The edge functions were deployed from here, and `ai-coach` had never been deployed at all

**Context:** #175 added CORS to `delete-account`, `ai-coach` and
`submit-live-photo`, and merged code does nothing to a running function. The
question was how to deploy, and whether the fix would even work once it was
out.

### What a preflight against production actually said

Before deploying anything, an `OPTIONS` request was sent to each live function
the way a browser sends one, with `Origin` and `Access-Control-Request-*`
headers:

| Function | Answered | Reading |
|---|---|---|
| `invite-email` | 200 + full CORS headers | already had an inline copy |
| `delete-account` | 405, no CORS headers | the browser failure, exactly |
| `submit-live-photo` | 405, no CORS headers | same |
| `ai-coach` | **404 Not Found** | **it was never deployed** |

Two conclusions, neither of which was a guess.

**`verify_jwt` does not block the preflight on this project.** This was the
real risk. There is a well-known Supabase trap where JWT verification is
enforced at the gateway, which 401s an `OPTIONS` request that by definition
carries no `Authorization` header, so the function's own CORS handling never
runs and the fix is useless. `invite-email` has `verify_jwt = true` and
answers at 200, which settles it empirically rather than by reading docs.

**The AI coach has never worked, on any platform.** Not a CORS bug, not a web
bug: there is no function on the server. The app cannot tell the difference,
because supabase-js reports a missing function and an unanswered preflight
with the same message. It would have kept presenting as "the AI coach is
broken on web" indefinitely.

### Deployed through the connector, not the CLI

The Supabase connector in the session is authorised, so `delete-account`
(version 4) and `submit-live-photo` (version 2) were deployed directly from
`main`, with `_shared/cors.ts` sent alongside each entrypoint so the relative
import resolves. `verify_jwt` left at `true` on both: each function
re-verifies the caller's JWT with `getUser()` regardless, and turning it off
would only move the first rejection later.

The live `delete-account` source was read and compared against `main` **before**
overwriting it, and differed by exactly the two CORS lines, so nothing of
Gayan's was lost. Supabase keeps the previous version either way.

Verified after: preflight 200 with the function's own headers, and an
unauthorised `POST` returning a plain 401 that still carries them, so a real
error reaches the client instead of an opaque CORS failure.

### `ai-coach` deliberately left undeployed

It needs an `OPENAI_API_KEY` secret, which the platform does not inject.
Deploying it without one would replace a 404 with a 500 and look like progress.
It waits in `docs/BLOCKED_ON_YOU.md` until the secret is set.

**Decided by:** user, 6 November 2026 — asked for the two that would work and
to leave the third.

**Superseded the next day.** The right answer was not a secret. Choner does not
offer an AI coach, so the third function was deleted rather than deployed. See
the entry below.

---

## 2026-11-07 — There is no AI coach, so every trace of one is out of the repository

**Context:** a day after deploying the CORS fix, the founder read that
`ai-coach` was undeployed and needed an OpenAI key and answered: "Our app does
not provide an AI coach. please remove that from everything. No AI Coach."

He is right, and the repository had been quietly implying otherwise for
months.

### What was actually in there

Not a stub. A complete feature, none of it reachable:

- `supabase/functions/ai-coach/index.ts`, a working OpenAI call with a Choner
  system prompt, a daily free limit and conversation persistence. **Never
  deployed.** Its 404 on 6 November is what started this.
- `app/modals/ai-coach.tsx`, a full chat screen, registered as a route in
  `app/_layout.tsx`. **Nothing navigated to it.**
- `features/ai/api.ts` and `features/ai/hooks.ts`, four react-query hooks.
- `constants/features.ts`, an `aiCoach` gate defaulting to off.
- An "AI suggestions" switch in notification settings, an `ai_suggestion` push
  kind in `send-push` wired to the column behind it, "Unlimited AI coach" as
  the first perk on the paywall, and "Unlock AI coach" in the settings upsell.
- **Three database tables**: `ai_conversations`, `ai_messages` and
  `ai_recommendations`, the last from a different migration and referenced by
  no code at all. All three measured **empty** against production.

So the product never had an AI coach, and the codebase could not have told you
that. The flag was off, the function was unreachable and the modal was
orphaned, but the paywall promised one to anyone who opened it with
`EXPO_PUBLIC_FEATURE_PRO=true`.

### Why this mattered beyond tidiness

`web/legal/privacy.html` says, in the user-visible text, **"There is no AI in
Choner"**. That sentence was true, and it was one feature flag away from being
false in a published privacy policy. An HTML comment on that page already
recorded that an earlier draft had claimed an AI coach and that the claim was
wrong, the repository having been mistaken for the product. Deleting the code
is what makes the promise structural instead of a thing someone has to
remember.

### What was removed, and the one thing that was not

Everything above, plus the mentions in `README.md`, `.env.example` (the
commented `OPENAI_API_KEY`, `OPENAI_MODEL` and `AI_DAILY_FREE_LIMIT`),
`docs/ARCHITECTURE.md`, `docs/HANDOVER.md` and `docs/SHIPPING_CHECKLIST.md`,
and the comment in `places-autocomplete` that pointed at `ai-coach` as the
example of an auth check.

`notification_preferences.ai_recovery_alerts` stays in the database. It is an
inert boolean holding its own default for five rows; the switch that set it
and the push kind that read it are both gone, and it is out of
`types/database.ts` so nothing new can write to it. Dropping a populated
column to tidy a name buys less than it risks.

The three tables are dropped by `202611071100_there_is_no_ai_coach.sql`, which
is **not applied**: it is a production schema change and that is the founder's
call. Merging the code first and running the migration second is safe in that
order and only that order.

### Not a judgement about AI

The brief is that the product does not offer one, not that it never could. If
that changes, this is a feature to build deliberately, with the privacy policy
updated in the same change, rather than a dormant one to switch on.

**Decided by:** user, 7 November 2026.
---

## Google Play listing and positioning, 7 November 2026

### The Play app name is `Choner`, not `Choner: Habit Partner`

The draft in `docs/play-store/LISTING.md` argued for the suffix: the app name
is the strongest ranking signal Play has, Play has no subtitle field the way
Apple does, and nobody searching for a way to stick to a habit types a brand
they have never heard of.

Overruled in favour of the clean brand, matching Apple and everything else.

Knock-on effect, recorded so it is not undone by accident: with no keyword in
the name, the **short description is the only indexed field carrying one**, so
it was rewritten to do that work.

**Decided by:** user, 7 November 2026.

### The Play category is Health & Fitness, not Social

Social is arguably honest, since partner matching, a chat and a city feed are
most of what a social app has. It also files Choner on a shelf with dating and
messaging apps, which is the exact association the listing spends a line
denying. What a user comes for is the habit; the social parts are machinery.

Switching category later resets how Play has learned to rank a listing, so this
is a pick-once decision.

Costs one extra form: Health & Fitness triggers Play's **Health apps
declaration**, which blocks the release until submitted.

**Decided by:** user, 7 November 2026.

### The listing leads with meeting someone new, not with discipline

`docs/play-store/POSITIONING.md` is now the source of truth for store copy and
launch marketing. The hierarchy it sets: meeting new people is the attraction,
the shared healthy activity is the reason to connect, consistency is the
outcome. Explicitly not a fitness tracker, not a habit tracker, not a lecture
about discipline, and not a dating app or general social network.

This replaces the earlier framing in `LISTING.md`, which wrote to someone who
had already failed at a habit alone.

**Decided by:** user, 7 November 2026, via the positioning brief.

### Choner does not let anyone browse people, and the copy must not imply it

The positioning brief's draft copy said users "discover people who want to work
towards similar goals and find someone to do it with". The build does not do
that, and the brief's own guardrails forbid saying it.

`app/find/who-else.tsx` is a read-only directory, described in its own comment
as "proof that real people are here, never a candidate list", with no profile
to open and no match or message action. `components/find/MatchOffer.tsx` is the
real flow: one offered partner, on a clock, which the user confirms, declines,
or replaces.

So the store copy says Choner finds you one partner and you accept or pass, and
states outright that there is no feed to scroll and no profiles to browse.

This is a standing constraint on marketing copy, not a one-off edit. Copy that
promises discovery sets an expectation the build refuses, which is a one-star
review, and a misleading listing is a removal rather than a rejection.

**Found by:** Claude, 7 November 2026, verifying the brief against the code as
the brief itself asks.

### The Play app record already existed, under `io.choner.app`

Created 29 October, sitting on the Internal testing track with a versionCode 3
bundle. Pressing Create app again returns "This package name is already in
use", which is what it looked like at first and is not a problem: Play never
releases a package name once an app record has claimed it, including one you
delete, so the correct reading is that the name is already correctly ours.

A Play app record's package name can never be changed. `io.choner.app` is
right; `com.choner.app` is the iOS bundle ID and belongs to a different
Android developer console account, which is why `8bb0761` renamed it.

**Confirmed from the console:** 7 November 2026.

## Issues 190 to 193, 10 November 2026

Four issues from two-phone testing. Each was prototyped first
(https://claude.ai/artifact/3Pj4SwBsu3ykpe4PqhALZ8), confirmed there, then
built. The rule for issue work from here on: prototype, the user confirms,
then build.

### "How are you feeling" loses its descriptions and gains three faces (#190)

"Running on empty", "Getting by" and "Firing on all cylinders" are English
idioms, and not everyone in Sri Lanka knows them. They are gone. Each option is
now a face and one word: Low, Medium, High.

The issue asked for emoji. The user then chose faces **drawn as orange line
icons** rather than full-color emoji, which keeps the September rule (no
emoji, line icons only) intact instead of making the first exception to it.
The three are `faceLow`, `faceMid` and `faceHigh` in `components/ui/Icon.tsx`.
The Low face is tired, not sad: closed eyes and a flat mouth. A frown read as a
judgement on the answer, on a step that says "this isn't a test".

No database change. The answer is still saved as `stress_level`.

**Decided by:** user, 10 November 2026.

### Time is picked on a wheel, in half hours (#191)

The 33 half-hour buttons (twice over when two people pick different times) are
replaced by one wheel: hour, minutes, AM or PM. `components/plans/TimeWheel.tsx`
is used in all three places the grid was: planning together, planning
separately, and moving a session you cannot make.

- **Minutes are :00 and :30 only.** A wheel could offer every 5 or 15 minutes;
  the user chose to keep 30.
- **Daytime only: 5:00 AM to 9:00 PM, both ends included.** The same range the
  buttons had. First built allowing any hour; the user asked for the limit the
  same day. The wheel still turns through every hour and does not jump back
  when left outside the range, because a wheel that refuses to stop where you
  put it is worse than one that says why the button is asleep. Hours with
  nothing in range are drawn faint, the line under the wheel reads "Pick a time
  between 5:00 AM and 9:00 PM.", and the button stays off. The two ends are
  `DAY_START` and `DAY_END` in `features/plans/negotiation.ts`.
- **Always the 12-hour clock.** The old buttons followed the phone's language
  setting, which is why one screenshot showed 05:30 to 21:30.
- **It is the app's own wheel, not the phone's picker.** The phone's is a wheel
  on iPhone only (Android's is a clock face), and adding it needs a new store
  build. This one looks the same on both. (Superseded on iPhone the same
  day: see "Apple's time wheel on iPhone" below.)
- **It opens on 6:30 AM and always holds a time**, so only the day has to be
  chosen. Because of that, "today, 6:30 AM" is usually already in the past, so
  the planner now refuses a time that has gone and says so. The buttons never
  checked.

**Decided by:** user, 10 November 2026 (wheel, 30 minute steps). The rest
**found by:** Claude while building.

### The day goes on the wheel too, and each person picks their own time (#191)

**One wheel for day and time.** The seven day buttons are gone. The wheel has
a day column first: "Today", "Tomorrow", then "Thu 12 Nov". Chosen over a
separate date wheel above the time wheel, which was taller for no gain. Same
wheel in all three places.

**The app writes every date itself, with the month.** It no longer asks the
phone. Cause found the same day: the tester's iPhone was on the **Persian
calendar**. "Mon 18" to "Sun 24" were 18 to 24 Aban (9 to 15 November), and a
session on Tuesday 10 November read "Tuesday, 19 Aban". The phone's formatter
writes in the phone's calendar and clock, so every date and time on screen now
comes from `lib/dates.ts`: Gregorian, English names, 12-hour clock, in the
phone's own time zone. No `toLocaleDateString` or `toLocaleTimeString` is left
in the app.

**Found in the same screenshot: the old time buttons were half an hour out.**
The code offered 5:00 to 21:00; the phone showed 05:30 to 21:30. The labels
were formatted from a date in the year 2000, when Sri Lanka was on UTC+6:00,
not today's +5:30, so every label was 30 minutes late and tapping "06:30"
saved 6:00. The wheel writes its own times and does not have the problem.

**"Different times": you set only your own.** The one suggesting no longer
picks the other person's time. The suggestion carries their day and time and
`separate_times: true`; the other person sees "Gayan at 6:30 AM. You pick your
own time.", turns a time-only wheel on the same day, and their "Sounds good"
sends it. Fairer, at the cost of one more step for whoever answers.

It needs `202611101500_each_picks_their_own_time.sql`:
`accept_plan_proposal` gains an optional `p_my_at`, checked to be within a day
of the suggestion and not already gone. Optional with a default, so every
installed app keeps calling it exactly as before. **Until it is applied,
answering a "Different times" suggestion fails**, so it goes to production
before the app update does.

Also fixed while here: an older suggestion with both times always read "you
at 6:30, them at 7:00" to both people, so the person answering was told the
wrong time was theirs.

**Decided by:** user, 10 November 2026.

### Match found is its own screen, and Find keeps working behind it (#192)

The offer was a card inside the Find tab with no way out except answering. It
is now `app/find/match.tsx`: a back arrow on the navy bar, the large photo,
"You found a Match.", the reasons, the 24 hour clock, Report, and the two
answers pinned at the bottom. The button says "Let's do this", as the September
prototype did, where the build said "Accept".

Back goes to the Find tab, which now has a state for "an offer is waiting":

- Where it said "Searching" it says **"Match found"**. Tapping it, or the
  radar, reopens the offer.
- **"Invite someone else"** comes first. It is orange-outlined while you have
  not answered. Once you accept it stays in place, grey and dead, with a line
  saying why.
- **"Already on the move"** comes second, as the standard orange button.

A new offer opens its screen by itself once. After that it waits on the Find
tab, so returning to the tab does not throw the same screen at someone who just
left it.

**Inviting someone else lets the match go.** Tapping it asks "Let Gayan go?"
and, on yes, declines the match and leaves the search before opening the
invite screen. The alternative was to leave a stranger waiting on a match the
other person had walked away from.

**This reverses #125 in one place.** "Already on the move" was made a quiet row
last month because, as an orange button, it read as the main thing to do on
Find. It is orange again only while a match is waiting. The landing, the
invited state and the others keep the quiet row. Flagged to the user before
building; built as asked.

**The radar now shows one real person.** Its own rule is that it never draws
blips standing in for people. While a match is waiting it carries the partner's
photo, because that is a real person and the one who matched.

**Not built: the photo tick and the area.** The prototype showed "Gayan, photo
confirmed" and "You're both in the Nugegoda area". Neither is in what
`get_my_match()` returns, and the screen does not claim what it cannot see. It
shows the two reasons the build already had: the shared activity and the line
written at pairing. Adding the two is a change to a security definer function,
which is Gayan's to make.

**Decided by:** user, 10 November 2026.

### The invite becomes a real link, and it is switched off until its host exists (#193)

The invite went out as `choner:///invite/<36 characters>`. No chat app treats
that as a link, so in WhatsApp it could not be tapped and drew no preview.

It becomes `https://app.choner.io/invite/WALW89`: tappable everywhere, short
(it carries the six-character code, not the token), and with a preview card
from the page's `og:` tags. With the app installed it opens straight on the
invite; without it, it opens a small page showing the code.

`web/invite/` is that site, ready to upload: the page, the preview picture, a
rewrite rule, and the file Apple needs. The preview picture is its own
(`og-invite.jpg`, "YOU'RE INVITED"), drawn from the First 200 cover, because
that cover has "THE FIRST 200" printed on it.

**`INVITE_WEB_LIVE` in `lib/invite-link.ts` is `false`.** `app.choner.io` did
not resolve on 10 November, and a tappable link to nowhere is worse than the
untappable one it replaces. So this change is safe to merge and release as it
is: invites keep going out exactly as before until that one constant is turned
on. Turning it on is the whole switch. A test fails when it is flipped, on
purpose, to make whoever does it stop and check the host first.

Known limits:

- **Android opens the page, not the app, for now.** Going straight to the app
  needs `assetlinks.json` with the Play signing key's fingerprint, which only
  the Play Console shows. The page's "Open in Choner" button covers it
  meanwhile. iPhone goes straight to the app.
- **"Get the app" goes to The First 200** until there is a public store page.
- **The preview is the same for every invite.** A plain file on shared hosting
  cannot put the inviter's name in the picture. The name stays in the message.
- **WhatsApp builds the preview on the sender's phone**, while the message sits
  in the box. Sent within a second, it goes without the picture.

**Decided by:** user, 10 November 2026. The off switch **found by:** Claude.

**Switched on the same day.** Dinesh created `app.choner.io` and uploaded
`web/invite/`. Checked live before flipping: the invite page returns 200, the
preview picture loads, and `apple-app-site-association` is served as JSON.

## Find, once you are paired, 10 November 2026 (#196)

Once both people accept, Find used to turn into a plain white card. It now
keeps the style of searching and Match found, so the tab reads as one place
from the first search to the partnership: the activity row ("Your shared
activity with Gayan", locked), the radar standing still with both faces and
the green tick in it, "Paired with Gayan", then **See your challenge**, then
**Already on the move as an outline**, then **End this match last, in quiet
grey**. Report and Block stay behind the "···". No "Invite someone else",
because nobody can invite while they have a partner.

Outline rather than orange for "Already on the move": two solid orange buttons
stacked compete, and your challenge is the thing to do. End this match moved
below everything; it still asks first.

Prototyped first (artifact tab "Find: once you are paired"), confirmed, built.

**Decided by:** user, 10 November 2026.

## An invite link works once, 10 November 2026

Found on Dinesh's iPhone with WALW89, an invite his account had already
accepted on 8 November and was paired through.

### What was wrong

- **Tapping a used link joined again.** `accept_challenge_invite()` let the
  person who had already accepted accept again: it re-ran the whole join,
  re-pointed their challenge at the inviter's, and the app said "You're in!"
  a second time.
- **An expired invite still worked.** The server never looked at
  `expires_at`. Only the preview did.
- **Being paired did not stop it.** The only partner check,
  `has_other_active_partner()`, leaves the inviter out, so someone already
  paired with the inviter went straight through.
- **"Continue" after "You're in!" crashed the app** ("Something broke").
  `/challenge/why` asked for onboarding state, which only exists inside the
  onboarding screens, and this screen is outside them. Every path into it
  from onboarding crashed the same way.

### What it does now

An invite works once, for one person, within its 48 hours, and never over an
existing partner or a match offer still waiting on an answer. Every other
case gets its own plain screen and changes nothing: "You already joined",
"This invite has been used", "This invite has expired", "This is your own
invite", "You already have a partner", "You have a match waiting", "This
invite is no longer available". The stashed link is forgotten, so it is not
retried on the next launch.

The app checks first, from `preview_invite()`, which already reported a link
you used and an expired one. So the second-tap bug is fixed by the app update
alone. `202611101700_an_invite_works_once.sql` makes the server refuse too,
so an older app cannot get round it.

**Kept on purpose:** someone with no partner who is on a different challenge
is still asked "Switch to Gayan's challenge?" and can choose either way.
Nothing is replaced without that yes. Confirmed by the user, 10 November
2026.

**Asked for by:** user, 10 November 2026. Causes **found by:** Claude.
## Permissions are asked in context, 13 November 2026

A store reviewer flagged that the app asks for permissions with pop-ups as
soon as it is installed. Checked every permission the app asks for:

- **Notifications were asked straight after sign-in**, with no reason on
  screen. Now sign-in only registers for push if notifications are already
  allowed. The question is asked on Find, once there is a partner or a match,
  on a short screen first: "Know when Gayan shows up. Choner sends a
  notification when Gayan checks in, suggests a plan, or a match is waiting
  for your answer. Nothing else." with **Continue** and **Not now**. Not now
  is respected for a week. (`components/notifications/NotificationAsk.tsx`)
- **"Allow camera" buttons are now "Continue".** Apple rejects a custom button
  before the system prompt that tells people how to answer (guideline
  5.1.1). Onboarding photo and the meet-up code scanner.
- **The photo library is no longer asked for** when changing a profile
  picture. The system photo picker needs no permission.

Unchanged and already fine: camera and photo explanations in the system
pop-ups; no location, contacts, microphone or tracking; on Android nothing
beyond camera, notifications and storage on Android 12 and older.

Still to check, in the store consoles: App Privacy (Apple) and Data safety
(Play) match this list. Owned by Dinesh and Gayan.

**Decided by:** user, 13 November 2026, on a report from Gayan.
## Apple's time wheel on iPhone, 10 November 2026

**On iPhone, hour, minutes and AM/PM are Apple's own wheel; the day column
stays ours**, restyled in Apple's grey (system font, black and grey, Apple's
grey band, 216 points tall) so the row reads as one control. Android keeps
our wheel for everything.

Why only the time is Apple's: Apple's date wheel writes in the phone's
calendar, and `@react-native-community/datetimepicker` has no way to change
that (it sets the language, never the calendar). On a phone set to the
Persian calendar it would show "19 Aban", the bug just fixed. Apple's
time-only wheel shows no date, so it cannot.

Apple's wheel greys out times before 5:00 AM and after 9:00 PM itself, in 30
minute steps. It is asked for AM and PM (`locale="en_US"`). **Not yet known:**
whether a phone set to 24-hour time still shows 19:00 there. Checked on a
device before release.

**Correction, found while building this:** Choner has no over-the-air
updates. `expo-updates` is not installed, so every change reaches phones only
through a store build. Earlier entries and messages today said changes would
"ship over the air"; they do not. This one needs a store build for the native
picker, and so does everything else.

**Decided by:** user, 10 November 2026.

## Profile first on Find, and two picker fixes, 13 November 2026

### Your partner's profile (#203)

Once both people accept, the paired Find screen's main button is **"See
Gayan's profile"**, and tapping the two faces opens it too. "See your
challenge" moved to the foot of the profile; Challenges is always one tap away
in the tab bar. Reason: Find is about your partner, the plan lives on
Challenges, and two orange actions on one screen meant the profile would never
be found. A small "See Gayan's profile" line under the title was prototyped and
dropped as a duplicate of the button.

The profile (`app/find/partner.tsx`), inside Find, for a confirmed partner
only: photo, first name, "Photo confirmed" when it is, the activity, **the
areas they picked**, how long you have been paired, sessions together, and
**their Why answers** (asked about them: "What's their purpose for doing
this?"), or "Gayan has not answered these yet." "···" keeps Report and Block.
No age, gender, contact details or messages.

Needs `202611131200_partner_profile.sql`: `get_my_partner()` also returns
the partner's photo status, areas and Why answers. Additive; older builds are
unaffected.

### The time wheel (#204)

On iPhone the minutes showed as "..." because Apple's wheel was squeezed. The
day column is narrower (108 points, smaller text) and Apple's wheel is given
the rest of the row, at least 236 points. Under every time wheel, on both
platforms, a line now says what can be picked: "Times from 5:00 AM to 9:00 PM,
every half hour."

### The streak card (#205)

The day name under each circle ("Tue") was cut in half: 9pt Poppins in a box
12 points high. It now takes its own line height, with more space between the
rows of circles.

**Decided by:** user, 13 November 2026. Prototyped first.

## Find: the search stops at a match, and no dead ends, 13 November 2026

Prototyped first (tabs "Find: match found" and "Find: the start"), then built.

- **The search stops when a match is found.** "Stop searching" is gone from
  the match and the waiting ("You're in") screens. **Back out** opens a choice:
  "Back out of this match? Ruwan goes back in the search." with **Search
  again** (decline, stay in the search), **Not now** (decline and leave the
  search) and **Keep waiting**.
- **"You're in" keeps who you are waiting on:** their name and why you
  matched, as on the offer. It used to drop to just the initials.
- **Searching is not a dead end:** the locked activity row at the top, the
  radar, then **Already on the move** (outline), Edit answers, and Stop
  searching last in grey.
- **The start screen:** "Have an invite code?" gets room above and below;
  **Already on the move is the standard orange button**, no longer the quiet
  row; the radar is smaller (170 points) and the gaps tighter so the screen
  fits without scrolling on a standard iPhone. Small phones may still scroll.
- **The radar moves only when it means something:** a slow pulse at the start,
  a faster one while searching, **still once a match is found**, and stopped
  whenever another tab is showing. It never slowed the app (it runs on the
  graphics thread and only scales and fades), but it no longer says "still
  looking" after the search has stopped, or uses battery unseen.

**Decided by:** user, 13 November 2026.

## Match found: photo confirmed and the area, only when it applies, 13 November 2026

Before both people accept, Match found (and "You're in") now shows:

- **"Ruwan, photo confirmed"** under the name, when their photo is confirmed.
- **The area, only for a pair who will meet:** "You're both in the Nugegoda
  area", the one area they share. Never the other person's full list.
- **For a pair doing it separately:** "You'll each go wherever suits you".
  Location played no part in their match, so none is named.

Needs `202611131400_match_photo_and_area.sql` (`get_my_match()` gains
`partner_photo_confirmed`, `how` and `shared_area`). Additive; older builds
ignore them.

Also: **the start screen's radar rings were barely visible** (pale orange at
half opacity, made thinner again by the smaller radar). They are now a stronger
orange, thicker, and at higher opacity.

**Decided by:** user, 13 November 2026.

## Find matches the prototype: navy initials, the found radar, the heading, 13 November 2026

From a side-by-side of the build and the prototype:

- **Initials circles use Choner's colors.** Everyone else's is navy (#2B6098
  to #0B2231); your own stays the brand orange (top bar, Profile, your side of
  a pair). They used to take one of six blue and purple gradients picked from
  the name.
- **The found radar** shows a white check in the orange centre and two soft,
  still rings, as the prototype. It used to say "Match found" in the centre
  with three strong rings. Their face sits on the ring with a white edge, no
  orange ring.
- **"You found a Match." / "You're in."** emphasis is bold navy, not orange.

**Decided by:** user, 13 November 2026.

## Match found: no jump, the notification opens it, and asking at the search, 14 November 2026

- **Find no longer opens "You found a Match." by itself.** It was meant to
  happen once per match but reopened on every launch, because the "already
  shown" note lived only while the app was open. Find shows "Match found" with
  their face on the radar; tapping either opens the screen.
- **The match notification opens Match found directly** (`route:
  '/find/match'` in `partner-match`), so tapping it is still one step. This
  needs `partner-match` redeployed, which was already pending.
- **Notifications are asked for when a search starts**, not once a match
  exists. Asking after the match meant the first match notification was always
  missed. While searching the screen reads "Know the moment we find your
  match"; once there is a partner, "Know when Gayan shows up", as before.

**Decided by:** user, 14 November 2026.

## Live database changes applied while Gayan was away, 14 November 2026

With Gayan unavailable and the next store build waiting on them, the three
pending database changes (8b invite works once, 8e partner profile, 8f Match
found photo and area) were applied to the live database, each tried and
checked, and `partner-match` was redeployed from `main` (version 12: the #188
privacy fix and the notification opening Match found). Details and how to undo
are in `docs/BLOCKED_ON_YOU.md` under Done. The Community feed change stays
unapplied with its parked branch.

**Decided by:** user, 14 November 2026.

## The Pulse on Home: the "now" fix, flatter tiles, new activity icons (#207), 14 November 2026

- **Renamed "Choner Pulse" to "The Pulse".**
- **"now" no longer falls below the sentence.** The big number and the
  sentence were set as one line of text, so that line was as tall as the
  number, and when the sentence wrapped its last word dropped a number's
  height below. The number now sits on its own line with the sentence under it.
- **Layout D from the prototype:** the same two columns and the same details
  (icon, count, name, faces), with the icon beside the number. Tiles are
  about half as tall, the card about a third shorter.
- **New activity icons, in today's colors** (white on the orange squares),
  used everywhere an activity shows: Home, the Pulse, Find, Match found and
  the challenge picker. Running and Jogging no longer share an icon (running
  leans with speed lines, jogging is upright), Yoga is a tree pose instead of
  a leaf, and Workouts is a full dumbbell. The leaf stays for "Reduce stress"
  in onboarding.

Prototype: https://claude.ai/artifact/Tx5Dt8cenzfqVgo2N3cVHW (section 5).

## Home's heart becomes the pair mark, 14 November 2026

A heart reads as romance or dating, which Choner is not, so the heart at the
top of Home is replaced by **the pair mark**: two circles, you and your
partner, one symbol that goes from incomplete to complete.

- **No partner:** your circle in Choner orange with its gradient, and an empty
  dashed circle beside it.
- **Searching, or waiting on an invite:** the same, with a faint grey person
  in the empty circle.
- **Matched:** your partner's circle in dark navy with a gradient. Where the
  two cross, your circle sits on top, so the shared part shows in your orange.
- **Proportions from Dinesh's reference:** circles overlapping by about a fifth
  of their width, and a person icon about a quarter of a circle's width.
- **Still, no animation** (an animated version was prototyped and not chosen).
- The words stay ("You + ?", "You + Gayan", sessions together) and the five
  session dots stay. The heart also grew a little at each stage; the mark is
  wide and stays one size, so the dots carry that progress.
- Not changed here: the heart on the Challenges tab, the small hearts between
  pairs on Just Happened, and the heart icon on match notifications.

Prototype: https://claude.ai/artifact/EJn3T8RmcDaBS1qx9tFKBc (fourth take, no
animation).

**Decided by:** user, 14 November 2026.

## New app icon: "C.", 15 November 2026

The heart-and-ring icon was hard to see on a home screen (the mark filled
about 40% of the tile, with lines about a pixel thick at real size) and a
heart reads as romance. The app icon becomes **"C."**: a navy C with round
ends and a cream dot, the full stop from "choner.", on the orange gradient
#FFA51F to #FE8C00 to #FD5401.

- **Navy C, not white.** White on this orange is about 2 to 1 contrast, too
  faint at icon size; navy is about 8 to 1 and holds on any wallpaper.
- **iOS:** light, dark (orange C on navy) and tinted versions for iOS 18
  home screens. **Android:** adaptive foreground, background and monochrome
  layers, with the mark inside the 66% safe circle.
- Files in `assets/icons/`, master artwork `assets/icons/choner-icon-master.svg`.
  The old `assets/icon.png` stays in the repo, unused by the app config.
- Ships only in a new store build. The Play Store listing icon must be
  re-uploaded by hand (`assets/icons/play-store-icon-512.png`).
- Not changed yet: the splash screen, the notification icon and the logo
  inside the app still show the heart and ring.

**Decided by:** user, 15 November 2026.

### Update, 16 November 2026: a bolder, bigger C ("A, 10% bigger")

The first "C." still looked light next to other apps. The C is now about
20% thicker (option "A" of three weights) and the whole mark 10% bigger:
it fills about 72% of the icon's width, leaving about 14% clear on each
side, in line with other letter-mark iOS icons. The dot grows a little with
the C to keep the balance. Heavier weights (40% and 47% thicker) were tried
the same day and dropped. Bigger than this, the dot nears the rounded corner
and the mark would have to be drawn smaller on Android to stay inside the
safe circle. Every file in `assets/icons/` was redrawn to match (iOS light,
dark, tinted, Android layers, Play Store 512 and the master SVG); `app.json`
is unchanged.

**Decided by:** user, 16 November 2026.

## App Store name "Choner", subtitle "Meet & Move", 16 November 2026

TestFlight showed the App Store name as "Choner: Accountability Partner".
The name becomes just **"Choner"**, matching the Play app name decided on
7 November, and the subtitle becomes **"Meet & Move"**: it sounds exciting
and makes people curious.

- Considered and dropped: "Move together" (warm, but close to "move in
  together"), "Activity Partner" (plain), "Healthy Habits Together" (over
  the 30-character limit with "Choner: "), "Fitness Companion" (too narrow).
- Flagged once: "Meet" could read as dating, the reason the heart left
  Home and the icon. Accepted for launch; the subtitle can change later.
- Set by hand in App Store Connect (App Information, Name and Subtitle).
  It changes with the next version sent to review, not with a build, and
  can be changed again with any later version.
- **Categories:** Health & Fitness (primary, matching Play) and Lifestyle
  (secondary). Social Networking was left out: next to "Meet & Move" it
  would push the dating reading further.
- **Name blocked, 16 November:** Apple says "Choner" is already in use. It
  is held by the old Choner app (version 0.1.1, heart icon) in Gayan's
  expired developer account; Gayan is trying to free it. Fallback if he
  cannot: "Choner: Meet & Move" until the name is free.
- **Fallback taken, 16 November:** freeing "Choner" would mean paying for
  the old developer account again, so the App Store name is **"Choner: Meet
  & Move"**, and the subtitle is **"Healthy habits, together"** (24
  characters): it matches the welcome screen and adds "habits" and
  "together" to search. Dropped: "Find your workout partner" (narrows Choner
  to workouts), "Accountability partners" (dry), no subtitle (wastes search
  words). The name under the icon on the phone stays "Choner"
  (`app.json`), so no build change.

**Decided by:** user, 16 November 2026.

## The App Store release is 1.0.0 and iPhone-only, 16 November 2026

App Store Connect opened the first version as "1.0", and Apple only attaches
a build whose version matches, while the builds so far were 0.2.0. The app
version becomes **1.0.0** (`app.json`), so the first public release reads
1.0 on both stores. **`ios.supportsTablet` becomes `false`**: with iPad on,
Apple also demands 13-inch iPad screenshots, and Choner has never been laid
out or tested on an iPad. Both need a new build, and flipping iPad later is
another new binary, so they go in together before the first submission.
Held until the other pre-build changes are in.

**Decided by:** user, 16 November 2026.

## The "C." logo replaces the heart everywhere, 16 November 2026

The app icon became "C." on 15 November; the rest of the brand followed so
the app opens on one logo.

- **Splash, follows the phone's light or dark setting** (revised the same
  day): light mode is an orange-gradient C with a navy dot on #FDFCFB, dark
  mode an orange-gradient C with a white dot on navy (#001827). Both are 10%
  thinner and 10% smaller than the app icon's C, which looked too big for
  the screen. "choner." sits at the bottom (navy or white, orange dot) and
  fades in 0.3s after the C. The phone's own splash can only show one
  centered picture, so the app draws the wordmark (`components/SplashView.tsx`).
  Considered and dropped: a light screen with a navy C, a dark screen with a
  white C, and orange "choner." with a white dot.
- **Welcome screen:** the orange C with a cream dot, 56pt tall, 10% thinner
  like the splash
  (`assets/brand/c-mark-orange.png`).
- **Loading:** a navy C with an orange dot, 44pt tall, 10% thinner, like the "choner."
  wordmark (`assets/brand/c-mark-navy.png`). It still breathes.
- **Android notification icon:** a white C. (Android tints it orange).
- **Websites:** the app icon as the browser tab icon (`favicon.png`,
  rounded) and home screen icon (`apple-touch-icon.png`, square, iOS rounds
  it) on all three sites. The link previews put the icon next to the
  "choner." wordmark, with new file names (`og-cover-3.jpg`,
  `og-invite-2.jpg`) so WhatsApp and Facebook do not show the cached heart.
- The app changes ship only in a store build. The website changes are live
  once uploaded (item 8g in `docs/BLOCKED_ON_YOU.md`).
- Left alone: the unused heart code (`BrandLogo`, `AnimatedBrandLogo`,
  `assets/choner-logo.png`), and the small hearts on Just Happened and
  Challenges, which are icons, not the logo.

**Decided by:** user, 16 November 2026.

## Play feature graphic: the dark "C." version, 16 November 2026

The feature graphic is redrawn with the new logo: navy ground, the orange "C."
with a white dot (as on the dark splash), "choner." in white with an orange
dot, "Turn I should into I did" with "I did" in orange, and "Healthy habits,
together" under it. A light version (cream ground, navy dot and text) was made
and dropped: Play's store page is mostly white, so the navy one stands out and
matches the icon. File: `Downloads/Choner_Play_Store/feature-graphic-1024x500.png`,
uploaded by hand in Play Console.

**Decided by:** user, 16 November 2026.

## Play screenshots: six, drawn from the app's own screens, 16 November 2026

Six phone screenshots, 1080 x 1920, made as images from the app's real layouts
and copy (no device was available to capture them): Find with a match, Home
paired, agreeing where to meet, Challenges with a session owed, "You both
showed up", and Community. Captions follow `docs/play-store/ASSETS.md`, except
shot 5: the photo trade it describes ("seen once, then gone") is not in this
build, so shot 5 is the completion screen with "Show up together, then cheer
each other on." People shown are made-up names with initials, no faces. The
Home shot leaves out the Pulse card so no user count is claimed. Files:
`Downloads/Choner_Play_Store/screenshots/choner-play-1..6.png`.

- **Captions rewritten by Dinesh, same day:** 1 "Find someone who wants to do
  it too." 2 "Something to show up for. Someone to show up with." 3 "Make the
  plan together. Agree on every step." 4 "One missed commitment doesn't have to
  end your progress." 5 "You both showed up. That's how consistency grows."
  6 "Your city is showing up. Be part of it."
- **Backgrounds, option 2 chosen:** navy, orange gradient, white, repeating.
  1 and 4 navy `#001827` (white text, orange `#FD8302` highlight); 2 and 5 the
  icon's orange gradient (navy text, white highlight, since white text was hard
  to read on the light top of the gradient); 3 and 6 white (navy text, orange
  highlight). Dropped: option 1, navy for 1, 3, 5 and cream for the rest.
  Files: `Downloads/Choner_Play_Store/screenshots-option-2/`.

**Decided by:** user, 16 November 2026 (all six, made as images).

## Play countries: Sri Lanka only, 17 November 2026

- **Public release (production track):** Sri Lanka only. Matching only works
  in Colombo and Greater Colombo, and the listing says "Now starting in
  Colombo". More countries get added when a new city opens.
- **Testers abroad (investors):** Play internal testing (any country, up to
  100 Google emails, opt-in link) and TestFlight external testers on iPhone.
  They use the paired demo account so nobody real waits on them.

**Decided by:** user, 17 November 2026.

## Loading icon: the orange ring, 17 November 2026

- The breathing "C." mark didn't feel right as a loader. Replaced with a thin
  ring spinning on a pale track: track `#F4F2EF`, arc `#FD8302` into
  `#FD5B01`, 40pt, one turn every 0.9 s. Reduced motion shows it still.
- One component (`LoadingState` in `components/ui/StateViews.tsx`), so every
  screen's loader changes. Ships only in the next store builds.
- Dropped options: two dots meeting, three dots, pulsing dot, dot on a track,
  bouncing wordmark.

**Decided by:** user, 17 November 2026.

## Loading speed on the free plan, 17 November 2026

- **Why it's slow:** the free plan's shared processor. A count over about
  1,500 rows took 50 to 110 ms with everything in memory (57 MB database,
  100% cache hits), when it should take under 1 ms. The Singapore region is
  the closest one to Sri Lanka, so that's not the cause.
- **Pro plan (about $25 a month):** not now, no budget yet. It's the biggest
  single fix when there's money for it.
- **Matcher every 15 minutes, not 5:** applied live the same day
  (`202611171500_matcher_every_15_min.sql`). Each run took about 0.6 s and
  competed with people using the app.
- **Last data kept on the phone:** each screen's last data is saved, so the
  app opens on it and refreshes quietly in the background. It's wiped on sign
  out and on a new app version, and kept for 24 hours. Ships in the next
  store build.
- **Later:** 62 security rules that call `auth.uid()` once per row instead of
  once per query. Small at today's size.

**Decided by:** user, 17 November 2026.

## Security review, 17 November 2026

Went through a 26-point checklist against the live project. Two real holes,
both fixed on production the same day (tested on staging first):

- **Unchecked database functions.** With only the public app key, anyone
  could read the matching pool (names, age ranges, genders, onboarding
  answers), create a match between any two people, start a challenge on
  someone else's account and read anyone's streak numbers. The server-only
  ones are now server-only, and `ensure_user_challenge` and
  `start_user_challenge` check the caller is the account being changed
  (`202611171600_lock_down_open_functions.sql`).
- **Open invite email.** `invite-email` sent any text to any address as
  hello@choner.io. It now needs a signed-in user, sends only their own
  pending invite, caps at 20 a day and escapes the inviter's name.

Also: profile photos are limited to 5 MB and image types (they had no
limit), and `send-email` (an unused, fully open email function) was deleted.

Left for later: updating 16 flagged packages (mostly build tools), the 62
per-row security rules, and leaked password protection (Gayan, Supabase Auth
settings). Still open and on Dinesh: rotate the keys pasted on 14 October.

**Decided by:** user, 17 November 2026.

## "You two are in": two faces meet, 17 November 2026

- The screen after Say hi dropped the shared-session heart (it belongs to
  Challenges, where it counts sessions together, and read as the old visual
  here). Now both photos slide in from either side and overlap, once, then
  "Noah and Emma", the heading and the button rise in. Reduced motion shows
  the finished picture.
- Option 1 of 4, without the orange dot on top. Dropped: the navy moment,
  the "four steps ahead" list and the orange screen with two dots.
- Ships in the next store build, together with #214. No build until this is
  tested.

**Decided by:** user, 17 November 2026.

## No quiet hours, 17 November 2026

- Every notification is now a push at any hour. Before, from 10 pm to 8 am in
  the receiver's time, notifications only went to the in-app list (no buzz,
  never pushed later) and the nudge button was refused.
- Removed from `notify_user`, `confirm_match` ("said yes") and
  `nudge_partner`, live on staging and production the same day
  (`202611171800_no_quiet_hours.sql`). The in-app row is still the fallback
  if the server keys are missing.
- Why: early runners missed day-of notices ("arrived", "running late") until
  8 am, and a held notice never reached the lock screen at all.
- `docs/NUDGES_AND_REMINDERS.md` still describes quiet hours; this entry
  replaces it.

**Decided by:** user, 17 November 2026.

## Planning steps notify the other person, 17 November 2026

- Saying hi, replying, answering how far, suggesting a value and agreeing to
  one used to happen silently, so a pair stalled on "Waiting for Nadeesha"
  unless the other person opened the app. Each now pushes to the other
  person and opens their plan:
  - "Nadeesha said hi", "Say hi back."
  - "Kasun replied", "Let's plan your first ride." (the activity's own word)
  - "Nadeesha answered how far", "Your turn." or "Nadeesha answered too",
    "On to the next step."
  - "Kasun suggested how often / where to meet / a time / how to do it",
    "Agree or suggest another."
  - "Nadeesha agreed on how often", "On to the next step."
- Same kind (`plan_update`) and on/off setting as the other plan notices.
  Live on staging and production the same day
  (`202611171830_planning_step_notifications.sql`), tested on staging with
  Nadeesha and Kasun inside rolled-back transactions.

**Decided by:** user, 17 November 2026.

## App Store promotional text, rewritten, 17 November 2026

- Now: "Meet someone who wants to move too. Find your activity partner, make a
  plan and give each other a reason to show up." Changed by Dinesh directly
  in App Store Connect; `docs/app-store/LISTING.md` updated to match.
- Was: "Meet someone who wants to do it too. Plan one session at a time, show
  up together and keep your streak going. Now starting in Colombo."

**Decided by:** user, 17 November 2026.

## App Store header: B dark, 17 November 2026

- The product page header is the "C." with the "choner." wordmark on navy,
  over one large, faint "C" in the icon's shape that runs off the edges
  (style B, dark). Brand colors only: navy, the icon's orange gradient,
  white. File: `Downloads/Choner_App_Store/header-and-search-v2/choner-B-dark-header-3840x1646.png`.
- Header only (3840 x 1646). No search-results asset, so App Store search
  keeps showing the real screenshots, which is what Apple asks search
  images to do.
- Considered over three rounds: rings with dots (round 1, dropped for
  off-brand tints and clutter), A plain and B faint-C in dark, light and
  orange (round 2), and halves, navy with an orange band, and big orange
  (round 3).

**Decided by:** user, 17 November 2026.

## App Store search-results image: orange, 17 November 2026

- Orange gradient, the "C." in navy, "choner." in white with a navy dot.
  Headline "Find someone. Build healthy habits together." with "someone."
  in navy, and a supporting line in navy. On the right, an iPhone on the
  match screen.
- The match on that screen is Kavindi, with an AI-generated face from
  thispersondoesnotexist.com (not a real person), so the circle isn't empty.
- File: `Downloads/Choner_App_Store/search-results/choner-search-orange-3840x2560.png`.
  With this uploaded, App Store search shows this image instead of the
  screenshots.

**Decided by:** user, 17 November 2026.

## Screenshots: the match is Kavindi, with a photo, 17 November 2026

- The partner in all six screenshots, iPhone and Play, is now Kavindi (a
  woman) instead of Kavindu, and screenshot 1 shows her face (AI-generated,
  thispersondoesnotexist.com) in the avatar instead of initials. The search
  results image shows the same screen, so all three match.
- App previews (videos): skipped for now. Apple requires real screen
  recordings; if added later, Dinesh records three 15 to 30 second clips on
  the iPhone and they are cut to 886 x 1920.

**Decided by:** user, 17 November 2026.

## App Store Connect, version 1.0 set up, 17 November 2026

Done in App Store Connect by Claude in Dinesh's Chrome, each checked after a
reload. Nothing was submitted.

- **Build:** 1.0.0 (12) attached to version 1.0. Build 11 was never attached.
- **Listing text:** promotional text, the full description (3,725
  characters, same as Play), keywords, support URL `https://choner.io`,
  copyright `2026 Choner`. Dinesh then changed the promotional text (entry
  above).
- **Reviewer sign-in:** entered by Dinesh. The account is Alex
  (`reviewer.choner@gmail.com`), paired on production with Sam
  (`reviewer.choner+sam@gmail.com`, Dinesh keeps it): running, Viharamahadevi
  Park, 5 km, 3 times a week, first run 27 Nov 2026 6:30 am, both confirmed.
  The same pair serves Google Play. Set up through the app's own server
  functions, not by editing rows by hand.
- **App Privacy** (saved, not yet published): privacy policy
  `https://choner.io/privacy.html`; nine data types, each "App Functionality,
  linked to the user, not used for tracking": Name, Email Address, Fitness,
  Coarse Location, Photos or Videos, Other User Content, User ID, Device ID,
  Other Data Types. Matches the Play Data safety answers.
- **Age rating: 18+** (override). Answers: parental controls no, age
  assurance no, unrestricted web no, user-generated content yes, social media
  no, under-13 social media check no (no Declared Age Range API), messaging
  and chat yes, advertising no; all mature themes, sexuality, violence and
  chance questions none or no; medical information none; health or wellness
  topics yes. Apple calculated 9+; overridden to 18+ because the terms
  require 18 or over, which Apple says the rating must match. Age suitability
  URL `https://choner.io/terms.html`. Result: 18+ in 173 countries, 19+ in
  Korea.
- **Header:** B dark uploaded by Dinesh.
- **Screenshots:** also made at 1206 x 2622 for the 6.1"/6.3" slot
  (`Downloads/Choner_App_Store/iphone-6.3-screenshots/`).

Left for Dinesh: listed in `docs/BLOCKED_ON_YOU.md`, items 9 to 13.

**Decided by:** user, 17 November 2026.

## Google Play: 1.0.0 (6) on internal and closed testing, 17 November 2026

- **Closed testing (Alpha):** Dinesh replaced the old 0.2.0 draft with
  1.0.0 (versionCode 6) and sent it, with 13 changes, for Google's review.
- **Internal testing:** Claude added versionCode 6 from the bundle library
  (re-uploading the same file is refused: "Version code 6 has already been
  used"), release name `1.0.0 (6)`, notes "First release of Choner: find an
  activity partner, plan sessions together and keep a shared streak.", and
  published it. Live for internal testers, 17 Nov 23:37.
- **Production stays locked:** Choner's Play account is a personal account,
  so Google requires a closed test with at least 12 opted-in testers for at
  least 14 days in a row before production can be applied for. 0 testers on
  17 Nov. App content declarations are all complete.

**Decided by:** user, 17 November 2026.

## Android invite links: assetlinks.json, 17 November 2026

- Play's pre-launch check reported deep links not working. Cause:
  `https://app.choner.io/.well-known/assetlinks.json` returned 404, so
  Android could not verify `app.choner.io/invite/...` for `io.choner.app`
  (the known gap from 10 November). iPhone's
  `apple-app-site-association` was already live.
- The file is now in the repo at `web/invite/.well-known/assetlinks.json`,
  with Play App Signing's SHA-256 fingerprint copied from Play Console
  (App integrity → App signing → Digital Asset Links JSON). Only the Play
  signing key is listed, so Play-installed builds verify; the preview APK
  (EAS-signed, staging) still opens the web page, which is fine.
- Upload copy: `Downloads/Choner_Website_Upload/2_app.choner.io (invite)/.well-known/assetlinks.json`.
  Uploaded by Dinesh the same night and checked live: HTTP 200, served as
  `application/json`, and Google's Digital Asset Links API returns the
  statement for `io.choner.app` with the Play signing fingerprint.

**Decided by:** user, 17 November 2026.

## iOS 1.0 submitted to App Review, 19 November 2026

- Submitted by Dinesh on 19 Nov, 9:00 am; status **Waiting for Review**
  (checked in App Store Connect).
- **Manual release:** after approval the version waits until someone
  presses Release, so it can't go live by surprise or before Android is
  ready.
- **Price:** free. **Availability:** Sri Lanka only.
- **App Privacy:** published by Dinesh.
- **Screenshots:** the 1206 x 2622 set with Kavindi; the orange search
  results image; the B dark header.
- **Review notes** (Dinesh's wording): what Choner does; the demo account
  Alex is matched with Sam with a first run at Viharamahadevi Park, please
  don't end the match; where to look (Home, Challenges, the plan screen);
  matching uses the chosen area, not GPS, live in Colombo only; the QR
  check-in needs both partners present; report and block are in the partner
  menu; support hello@choner.io.

**Decided by:** user, 19 November 2026.

## Launch: one shared iOS and Android date, 19 November 2026

- The 2-week marketing campaign aims at a single launch day for both
  stores, set once the 12th Play closed tester opts in (Android Production
  unlocks 14 days later). iOS 1.0 is on manual release, so it waits for
  that date after approval.
- Marketing runs in its own session ("Choner-Reimagined - Marketing"),
  which was sent a status brief on 19 Nov.

**Decided by:** user, 19 November 2026.

## The official light logo animation, 19 November 2026

**Decided:** every campaign clip ends on one logo animation, "Full stop, then
Draw". "choner." appears, the letters fade right to left, r first, each drawn in
toward the c as if the c is swallowing the word, then the c fades too, until
only the orange full stop is left. The full stop does not wait for that: it
sets off for the center while the letters are still going and swells into the
app icon's tile just before the last of them reaches the c, growing over it.
Then the navy C draws itself and the white dot pops. Cream background, 5.3
seconds at 30fps, holding on the finished icon for the last 1.9. This is the
official light logo animation, used at the end of every clip on a light
background.

A smoothed pass (longer sine-eased fades, softer spring, 60fps, the c fully
gone before the tile arrives) was rendered and set aside: Dinesh preferred
this version. So was a trial with only the tile 0.17s later, letting every
letter fade out completely before it is covered; he kept the original, which
flows straight from the letters into the tile.

**Considered and not chosen:** Draw on its own (the mark scales in and draws
itself, used in the first clip, "Show up"); Meet (two dots meet and become the
C and the dot); Lap (the dot runs the C like a track); Type, Stamp and Flip
(three ways of reducing "choner." to "c." and then the icon); and Full stop +
Draw, where the c survives and is redrawn as the C.

**Why:** it says what the icon is, the word reduced to its full stop and
reopened as the app, and it ends on Draw's confident finish. The fade runs
right to left so the c reads as consuming the word before it gives way; left
to right was tried first. Keeping the c
through the transition was tried and dropped in favor of letting the full stop
carry it alone.

The exact geometry, timings and the way the clips are rendered are in
`docs/brand/LOGO_MOTION.md`.

**Decided by:** Dinesh.

## Google Play: managed publishing on, 20 November 2026

- All 12 closed testers opted in by 20 Nov, so the 14-day closed test is
  running. Earliest "Apply for production" about 4 Dec; Google's review of
  that application takes up to a week, so a shared launch around
  mid-December.
- Managed publishing is **on** (checked in Publishing overview): approved
  changes wait until someone clicks Publish, Android's equivalent of iOS
  manual release. On launch day: Publish on Play and Release on the App
  Store together.
- The pending feedback-channel change (hello@choner.io) was sent for review
  on 20 Nov.

**Decided by:** user, 20 November 2026.

## The reviewer demo pair broke and was rebuilt, 30 November 2026

- iOS 1.0 was still Waiting for Review after 11 days.
- On 19 Nov, minutes after submission, someone signed in as Alex on two
  iPhones (9:05 and 9:08 am Colombo time) and blocked Sam at 9:06. That
  ended the match and the 27 Nov plan. Alex's activity was also changed to
  yoga. Who did it is not confirmed.
- The 25 Nov check was missed: Claude had promised it without setting a
  reminder.
- Rebuilt on production through the app's own functions: the one block row
  removed, Alex back on running, matched, planned and confirmed. First run
  20 Dec 2026, 6:30 am, Viharamahadevi Park.
- Reminders now scheduled on Dinesh's computer: a daily read-only check at
  about 9:30 am, and one on 4 Dec for the Play production application.

**Decided by:** user, 30 November 2026.

## App Review rejection (5.6), samples removed from matching, and build 13, 1 December 2026

- Apple rejected iOS 1.0 (12) under Guideline 5.6: features "that appear to
  have been intentionally hidden during the review process". Apple did not
  name them.
- Found: an unfinished Premium paywall and RevenueCat purchase code in the
  build, hidden by `constants/features.ts` (`pro` off by default) and not in
  the review notes. Also, the 19 Nov sign-ins as Alex set the timezone to
  US/Pacific, so Apple was almost certainly who blocked Sam.
- Found: 1,470 of production's 1,481 accounts were sample accounts. Dinesh:
  they were added to test matching. They were counted by Home's Pulse, and
  one real account was offered 7 of them between 16 and 22 November.
- Done on production: full backup in schema `backup_20261201` (no app role
  can read it), then every sample taken out of the waiting pool, pending
  matches and active counts. Deleting them waits for a final yes.
- Build 13 (branch `DineshDoluweera/fix/remove-hidden-paywall`): the paywall,
  purchase code, its settings row, feature flag and both
  `react-native-purchases` packages are removed, not switched off.
- No reply to Apple and no resubmission until build 13, real screenshots and
  the notes are ready. The reply must admit the hidden paywall.

**Decided by:** user, 1 December 2026.

## choner is free: every trace of the paid plan removed, and the notifications list removed, 2 December 2026

- Dinesh: choner has no premium and nothing to unlock; remove everything so
  we can honestly tell Apple there is no paid code left.
- Build 13 now also removes the RevenueCat webhook server code, the
  subscription types, RevenueCat from the README, env example and Play
  docs, and the paid-subscription lines on the website's privacy and terms
  pages (terms now say: free, no purchases or subscriptions).
- Database: `202612021000_remove_paid_plan.sql` drops the empty
  `subscriptions` table, `is_premium()` and `challenge_templates.is_premium`
  (false on all 24). Rehearsed on production and rolled back. Apply only
  once build 13 is live in both stores, because build 12 still listens to
  `subscriptions`.
- The notifications list screen (`modals/notifications`) is removed: nothing
  in the app opened it, so it was another unreachable screen. Pushes, in-app
  banners and notification settings are unchanged.
- The heart (`components/challenges/Heart.tsx`) is deleted. It is no longer
  the logo and nothing used it after the 17 November "You two are in"
  redesign.

**Decided by:** user, 2 December 2026.

## Brand name lowercase in the app, 2 December 2026

- Every "Choner" in the app's text is now "choner": onboarding, Home's
  Pulse card, the notification prompt, the update notice, legal screens,
  invite messages, permission prompts and the home-screen name in
  `app.json`. 59 places in 36 files.
- Not in this build: the invite and First 200 emails sent by the server
  (`supabase/functions/invite-email`, `register-first-200`) still say
  "Choner". They change when those functions are redeployed.

**Decided by:** user, 2 December 2026.

## Store screenshots, and photos in the pair mark later, 2 December 2026

- The six App Store screenshots keep the original headlines and use real
  build 13 screens, captured on staging with demo people and photos.
- The pair mark on Home stays as drawn in build 13 (two figures, no photos),
  so the screenshot matches what Apple reviews.
- **Later, build 14:** show the two partners' real photos inside the pair
  mark circles, falling back to the figures when there is no photo. Start it
  only after build 13 is approved. The Home screenshot gets re-captured then.

**Decided by:** user, 2 December 2026.

## Sample accounts deleted from production, 2 December 2026

- Dinesh, with Gayan's approval: delete the sample accounts.
- Done on production: the 1,470 `sampleNNN@choner.test` accounts deleted
  (their profiles and rows went with them). 11 real accounts remain,
  including the reviewer pair Alex and Sam. No real account had a sample
  partner or a plan with one. The full copy from before is still in
  `backup_20261201`.
- Left behind: the 100 shared sample face files in the `avatars` bucket.
  Nothing points at them now; remove them from the Supabase dashboard
  (Storage) when convenient.
- Reviewer pair checked the same day: still partnered, no blocks, first run
  confirmed for 20 Dec 2026, 6:30 am Colombo. Alex's timezone, set to
  US/Pacific by the reviewer's sign-in on 19 Nov, put back to Asia/Colombo.
  It will change again when the reviewer signs in; that is harmless.

**Decided by:** user (Gayan approved), 2 December 2026.
