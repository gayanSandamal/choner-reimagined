# Join page game prototypes

Prototypes for the game that opens the First 200 signup form on join.choner.io.
None of these are live. Build every page with:

    python -I build.py

Each folder then has an `index.html` with the voice clip (`web/first-200/choner-welcome.mp3`) embedded.

## Current direction: `reflex/` (The Reflex Challenge)

Three stages. Each opens with a how-to card (with a small looping demo) and a 3, 2, 1, Go countdown:

1. **Catch**: one unscored practice drop, then five hanging dots drop one at a time; tap the moment each drops.
2. **Quick Fire**: tap as many popping dots as you can in 10 seconds; quick hits in a row build a combo.
3. **Find them**: follow the glowing dot while six dots shuffle, then tap it.

Score is a reaction time in seconds (three decimals), lower is better: the average of the three stage times.
Catch is the average catch time plus 100 ms per early or missed tap, Quick Fire is the average time from a dot
appearing to the tap plus 20 ms per missed tap, and Find them is the time to the right tap plus 500 ms per wrong pick.
Tier cutoffs (Unreal, On fire, Sharp work, Nice run) are provisional until playtests. The score is game performance only, never a matching input.

Then: "You did it." reveal, voice clip, score, sample leaderboard, founding-member invitation, a short signup form,
"You're in" (#42 is a placeholder for the real number) and a challenge link (`#c<points>-<seed>-<first name>`).
The friend plays the same sequence (seeded random) and never has to win to sign up. The live page should use opaque challenge IDs instead.
Friends who join through the same link get matched with each other first (proposed 16 Dec 2026, not confirmed).

## Earlier prototypes

| Folder | Game |
|---|---|
| `meet3` | Meet in 3 (tap timing) |
| `pairup` | Pair Up (connect the pairs) |
| `roll` | Roll Together (tilt, two balls) |
| `hidden` | Hidden Picture (tilt a 3D dot cloud) |
| `sunrise` | Sunrise (aim sunlight with mirrors) |
| `slide` | Slide Together (gravity tile puzzle) |
| `maze` | Night Run (3D maze, three.js) |
| `space` | Warp Home (3D space flight, three.js, NASA Blue Marble Earth) |
| `getup` | Get Up & Go (alarm, text, start line reflex stages) |

`shell.html` is the shared page used by `sunrise`, `slide`, `maze` and `space`.

The Earth image in `space/earth-2048.jpg` is NASA's Blue Marble (public domain, NASA Goddard Space Flight Center / Scientific Visualization Studio).
