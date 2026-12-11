# Conventions

## Change behaviour by wrapping, not by editing old files

Most features live in their own file and hook into existing functions:

```js
// in a new file near the end of the build:
{ const _update = update; update = function (dt) { _update(dt); if (G.mode === 'play') myFeatureTick(dt); }; }
{ const _talkTo = talkTo; talkTo = function (q) { if (q.myThing) return myTalk(q); return _talkTo(q); }; }
```

- Keep the original in a block-scoped `const _name`, so it doesn't leak into the global scope.
- Call the original unless you're deliberately replacing it.
- To see everything that already wraps a function, in order: `python3 tools/dev.py who update`.

Editing an old file is fine for a bug fix or a small change that belongs there (the core files are still edited). For anything feature-sized, add a file.

## Never declare the same function twice

Everything is one script, so if two files both write `function foo()`, the **last one wins everywhere**, even in files that load before it. The earlier one is silently dead. This caused real bugs (31 dead duplicates were removed in 2.08), so `tools/dev.py lint` now fails on it. Wrap instead.

The same goes for `const` and `let`: two files declaring the same top-level name stop the whole game from loading. Pick distinctive names for module-level helpers (a short prefix per file works well: `tut…`, `hk…`, `sh…`, `gr…`).

## Names ending in 0, K, Z…

An older pattern renamed the original instead of wrapping it: `update0` is the original, `updateK` calls it, `updateZ` calls that, and `update` calls `updateZ`. The same goes for `drawPed0`, `enterCar0`, `hurtPlayer0`, `talkTo0` and others. The name without the suffix is the live one. Call that.

## File headers

Every file starts with:

```js
// ================= SHORT TITLE IN CAPITALS =================
// What this file adds or changes, in a sentence or two.
```

`tools/dev.py map` builds the [Code map](Code-Map.md) from these, and lint warns when one is missing. `tools/dev.py new NAME "Title"` creates a file with the header and adds it to the end of the build.

## Saving

- Keep a system's saved data in `G.save` (or `LIFE()` for life-sim data), created when first needed: `const D = G.save.myThing || (G.save.myThing = { … });`
- Only plain data: numbers, strings, arrays, plain objects. Never live objects (a `Car`, a `Ped`, a canvas, anything with a loop). `store.str` cuts loops, but the data is lost.
- Never rename or renumber something saves refer to: weapon indices (new guns are appended), building IDs, item IDs. The world is generated from a fixed seed, and land added later is generated after the original city, so existing IDs never move.

## Performance habits

- Don't allocate in hot loops (per frame × per entity). Reuse arrays, as `BLIST`, `PIU` and `MPN` in the renderer do.
- Don't create gradients or measure text every frame. Draw once into a cached canvas (`mkCanvas`) and `drawImage` it. People, cars, icons and the ground all work this way.
- Cull before drawing: `inView(x, y, margin)`.
- `money()` caches its strings. Use it rather than `toLocaleString` in anything that runs per frame.

## HUD

Don't draw HUD text or buttons at fixed positions. Ask the layout manager in `f_hud.js` (`hudPill`, `hudPrompt`, `hudLine`, `hudBadge`, `hudStatus`), which keeps things from overlapping on any screen size. `tools/hud_audit/` checks 21 game states on 6 screen sizes for overlaps.

## Writing for players

Messages, tips and descriptions are short and plain: say what happened or what to do, using the names on the buttons.

## Adding a feature, step by step

1. `python3 tools/dev.py new myfeature "My feature"` creates `src/zz_myfeature.js` and adds it to the build.
2. Write the feature. Hook into `update`, `talkTo`, `useItem`, `renderHUD` and so on by wrapping.
3. `python3 tools/dev.py lint` builds, syntax-checks and runs the checks.
4. Test in a browser: `python3 tools/dev.py serve` and open the address on your phone, or open `gridlock.html` directly.
5. Run the tests that touch what you changed (see [Developer tools](Tools.md)).
6. Add a changelog entry and follow the [release checklist](Release-Checklist.md).
