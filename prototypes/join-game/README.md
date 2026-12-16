# Join page game prototypes

Prototypes for the game that opens the First 200 signup form on join.choner.io.
None of these are live. Build every page with:

    python -I build.py

Each folder then has an `index.html` with the voice clip (`web/first-200/choner-welcome.mp3`) embedded.

## Current direction: `reflex/`

Three reflex stages, then signup framed as meeting your match:

1. **Catch**: five hanging dots drop one at a time; tap anywhere to catch each.
2. **Warm up**: tap as many popping dots as you can in 10 seconds.
3. **Find them**: keep track of your partner's dot while six dots shuffle.

Then: meeting animation, voice clip, founding-member invitation (#42 is a placeholder for the real count),
the "Meet" form, "You're in", crew board and "Bring your partner" challenge link (`#c<ms>-<first name>`).
A challenged friend must beat the sender's time; after two losses, within 50 ms counts.
Friends who join through the same link get matched with each other first (decided 16 Dec 2026, not built in the app yet).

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
