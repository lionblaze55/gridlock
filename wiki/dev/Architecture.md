# Architecture

## One file, no engine

Gridlock is plain JavaScript drawing on a single HTML canvas. There is no engine, no framework and no package manager. The source is 122 files in `src/` (about 14,000 lines). `tools/build.py` concatenates them in a fixed order and drops the result into `src/shell.html` to make `gridlock.html`, which is the whole game. It also writes `game.js` (the bare script) for syntax checks.

```
src/*.js  ──(tools/build.py, in the order listed there)──▶  game.js  ──(into src/shell.html)──▶  gridlock.html
```

The same `gridlock.html` is used everywhere:

| Where | Copy |
|---|---|
| Android app | `android/GridlockSanVarro/app/src/main/assets/index.html` |
| LAN server for computers | `lan/gridlock.html` |
| The website | built from source by GitHub Actions and served at `/play` |
| Claude-hosted version (online rooms) | published separately |

## Load order is the architecture

All files share one global scope, because they end up in one `<script>`. A file can use anything declared in an earlier file, and later files change earlier behaviour by **wrapping** functions:

```js
{ const _update = update; update = function (dt) { _update(dt); myTick(dt); }; }
```

So the build list in `tools/build.py` is ordered from foundations to features:

1. `a_*` to `g_*`: core utilities, audio, world generation, entities, combat, play logic, rendering, HUD layout, input.
2. `i_*` to `y_*`: the first big systems (lighting, countryside, inventory, AI, vehicles, map, life sim, law, heists, interiors…).
3. `z*` and `zz_*`: features added later, each in its own file, mostly by wrapping what came before. The `zz_` prefix only means "late"; the build list, not the alphabet, decides the order.
4. `h_net_ui.js` sits near the end on purpose. It holds the menus and `boot()`, which runs as soon as that file loads.
5. Multiplayer layers (`zz_lan3`, `zz_world`, `zz_share`) and the newest rules (`zz_simple`, `zz_pace`, `zz_tut`) come last.

[Code map](Code-Map.md) lists every file in order, with what it does and which functions it wraps.

## Startup

1. All files run their top-level code in order: tables, constants and wraps are set up.
2. `boot()` (end of `h_net_ui.js`) builds tile and wall pictures, generates the city (`genCity`), builds the minimap, loads the save slot, creates the player and shows the main menu. Files after `h_net_ui.js` run their top-level code after this, but before the first frame.
3. `requestAnimationFrame(frame)` starts the loop. While the menu is up, the city drifts by in the background (`attract`).
4. **Play** calls `startGame()`: it loads the save into `G`, spawns the player and their car, and sets `G.mode = 'play'`.

## The frame

```
frame(t)            zi_perf.js    caps at 60 fps, adjusts resolution (G.autoDpr) if frames run long
└─ frame0(t)        h_net_ui.js   catches errors so one bad frame can't stop the game
   ├─ pollKeys()                  keyboard → Input
   ├─ update(dt)                  the game update chain (dt ≤ 0.05 s)
   └─ render()                    draw everything
```

`update` is a chain: `update0` (e_play.js) ← `updateK` ← `updateZ` ← `update` (zz_return.js) ← about 45 wrappers. See [Systems in depth](Systems.md#the-update-chain).

## State

| Object | Where | What |
|---|---|---|
| `G` | c_ent.js | Everything that moves or changes while playing: `G.player`, `G.cars`, `G.peds`, `G.fx`, `G.cam`, `G.heat` (wanted), `G.msgs`, `G.scene` (the room you're in), `G.tod` (hour), `G.settings`, `G.save`… |
| `W` | b_world.js | The world: flat tile arrays (`W.tile`, `W.timg`, `W.solid`, `W.bmap`, `W.rur`), `W.buildings`, `W.props`, `W.blocks`. Generated once, from a fixed seed. |
| `G.save` | d_game.js | The save game: a plain JSON object in localStorage under `gl_save_<slot>`. |
| `Input` | g_input.js | Touch, mouse and keyboard state and the on-screen control layout. |
| `HUD` | f_hud.js | The HUD layout for this frame (reserved areas and placed items). |
| `Net` | h_net_ui.js | Online room state; `LH`/`LD` in zz_lan3.js for LAN. |
| `Snd`, `Music`, `Radio` | a_audio.js | Synthesised sound. |

## Coordinates

- World units: `T = 64` units per tile. A car is about 34 units long, and a person's radius is 9.
- Angles are radians, 0 = east, and +y points down the screen.
- Tile `(tx, ty)` covers world `tx*T … (tx+1)*T`. Index into the flat arrays with `idx(tx, ty) = ty * N + tx`.
- Screen space is CSS pixels (`VW × VH`). The canvas backing store is `DPR` times bigger. `worldXform(z)` maps world to screen around `G.cam`.

## Saving

`doSave()` copies live values (cash, ammo, bag…) into `G.save` and writes it with `store.set`. Systems keep their own data in `G.save` and create it the first time they need it, which is how old saves keep loading: a save is never migrated all at once. See [Conventions](Conventions.md#saving).
