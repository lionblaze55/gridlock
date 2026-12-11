# Systems in depth

How the main parts of the game work, and where to look in the code. `python3 tools/dev.py who NAME` shows where any of these functions is declared and everything that wraps it.

## The update chain

`update(dt)` runs once per frame (dt in seconds, capped at 0.05). It's built in layers:

```
update0      e_play.js      timers, player control, traffic and people or the current room,
                            projectiles and fx, subsystem ticks, camera
updateK      zk_factory.js  + marketplace and factory
updateZ      zm_icons.js    + street gigs, followers, cops, law, break-ins
update       zz_return.js   + drivers coming back for their cars
update = …   ~45 later files, each adding its own tick (insurance, meetups, factions, hacking, tips, …)
```

Inside `update0`, outdoors: `spawnCity` tops up the population, then every car runs `updateCarAI` and `updateCar`, cars collide with each other (`carCarCollide`) and with people (`carPedHits`), and every person runs `updatePedAI` and `updatePedMove`. Indoors only the room's people are updated. Then come projectiles and effects, then the subsystem ticks (wanted level, navigation, world, life sim, combat, animals, witnesses…), then the mission's `update`, then the camera.

The rule for a new tick: wrap `update`, call the original first, and check `G.mode === 'play'` (and `!G.scene` if it's an outdoor thing).

## Entities

**Car** (c_ent.js): position `x, y`, heading `a`, velocity `vx, vy`, `fwd` and `spd`, controls `throttle / steer / brake / hand`, stats `st` (from `calcSt`: max speed, acceleration, grip, steering, health, braking), `hp`, `mods`, `driver`, `ai` (traffic, police or parked behaviour), and flags such as `owned`, `isRide`, `persist`, `missionCar` and `remote`. The physics are explained in the comment above `updateCar0`: a forward/sideways velocity split, where grip decays the sideways part.

**Ped**: position, heading `a`, `hp`, `role` (`civ`, `cop`, `swat`, `patron`…), `gang`, look (`shirt, pants, skin, hair, hs, hat, jk, shades…`) and an AI `state`. The common states are `idle`, `walk`, `goto`, `flee`, `fight`, `chase` and `done`, and some systems add their own (the marketplace adds `scam`). The player is a Ped too (`G.player`, with `isPlayer`).

## Rendering

`render()` (f_render.js) clears the canvas, then draws the city (`renderCity`) or a room (`renderInterior`), then overlays (`renderOverlays`), then the HUD (`renderHUD`) and touch controls (`renderControls`). Other files usually wrap those last three, not `render`.

City layers, bottom to top:

1. **Ground:** `groundDraw` paints 4×4-tile chunks once and reuses them, one `drawImage` per chunk. Chunks are kept per zoom bucket, made at most 3 per frame, re-checked one per frame against the tile map, and capped at 28 MB (14 MB on low graphics).
2. Steam, puddles, decals (skid marks, blood), the seawall.
3. Shadows (`drawShadows`, sun direction from `G.tod`).
4. Props, traffic lights, pickups.
5. Cars and people. People come from cached sprites (`pedSpr`: torso and head per look); only the limbs are drawn live, because they animate.
6. Buildings (`drawBuildings`): walls lean away from the camera in proportion to height, which is how the city looks 3D. A lookup grid (`BGRID`) finds the visible ones.
7. Effects, birds, aircraft and clouds.
8. **Night lighting** (`lightPass`, i_ext.js): a light map at half resolution, multiplied over the scene. Add a light with `pushLight(kind, x, y, radius, colour, alpha, angle)`; the kind decides its shape (round glow or headlight cone).
9. Weather (rain).

Rooms cache their floor and walls in an image too (`drawInteriorStatic`, zi_perf.js).

Resolution: `DPR` is `G.autoDpr`, which `perfAdapt` lowers by 0.25 when frames average over 21 ms and raises again when there's room. The cap is 2 on high graphics and 1.25 on low.

## HUD layout

`f_hud.js` decides where everything on screen goes, so nothing overlaps on any screen size:

- `hudBegin` reserves the fixed things first: touch controls, the top-left stats and the minimap.
- Everything else asks for a spot: `hudPill` (the action-button row next to the stick), `hudPrompt` (info cards), `hudLine` (the message column), `hudBadge` (the stack under the top-left stats), `hudStatus` (stars and tags beside the minimap) and `hudTitle`.
- `hudEnd` places them all and draws them. It runs after the network HUD, so everything is known by then.

The [HUD audit](Tools.md#hud-audit) checks 21 game states on 6 screen sizes for overlaps.

## Input

`Input.layout()` (g_input.js) builds the control layout for the current screen size and settings: the stick region and the buttons `{id, x, y, r, label, show}`. The result is in `Input._L`. Touch handlers hit-test buttons and rects (`Input.menuBtn`, `Input.bagBtn`, `Input.phoneBtn`, `Input.miniBtn`). One-frame presses are cleared by `Input.clearEdges()`. `controlPlayer(dt)` turns input into movement, driving and actions.

## Menus, panels and dialogs

- **Menus** (`showMenu(fn)`, h_net_ui.js): full-screen DOM pages (main, pause, settings, multiplayer). Build them with `h(tag, attrs)`, `btn(text, fn)` and `seg(label, options, value, onChange)`.
- **Panels** (`Panel.open(mode, opt)`, k_inv.js): the sheet used for the bag, phone, shops, garages, workshops and so on. Each mode is a function `PMODES[mode] = function (H) { … }` that builds its content with helpers on `H` (`H.col`, `H.row`, `H.btn`, `H.tabBtn`, …). There are about 30 modes (inv, phone, shopk, gunshop, hgarage, market, devws, …).
- **Dialogs** (`say(who, text, options)` / `showDialog`, e_play.js): the talking box, with up to nine numbered options.

## Missions

A job is an object in `G.mission`: `{ title, pitch, reward, init(), update(dt), cleanup(), … }`. `startMission(m)` starts it, `completeMission()` pays out (Charisma adds a bonus), and `failMission(reason)` ends it. `genMission()` (e_play.js) builds payphone jobs. It never offers the same kind twice in a row (`G.lastJob`).

## Police

`crime(severity, label)` reports a crime. If a cop sees it, the wanted level (`G.heat`; stars are `Math.floor(G.heat)`) goes up straight away. Otherwise a witness may phone it in after a delay, shown as a ☎ countdown (`reportCrime` / `reportTick`). `wantedUpdate` fades heat when no cop has seen you for a while, and `policeResponse` decides how many units come. Since 2.04, `SIMPLE.police` in `zz_simple.js` switches off descriptions and memory. Set it to 0 for the full system.

## Saving

See [Architecture → Saving](Architecture.md#saving) and [Conventions → Saving](Conventions.md#saving). Save keys in localStorage: `gl_save_0` … `gl_save_5` (slots), `gl_settings`, `gl_name`, `gl_col`, `gl_seenhelp`. Autosave runs every minute and when the page is hidden (`zz_fix197.js`).

## Networking

- **Online rooms** (h_net_ui.js `Net`) use the `room` capability of the Claude-hosted page. Every client sends **presence** 15 times a second: `{ s: snapshot, ev: recent events }`. The snapshot has your position, heading, health, look, car and so on. Events (shots, hits, chat, kills…) are kept in a ring for 1.8 s with sequence numbers, so each one is handled once even though presence repeats it.
- **LAN** (zz_lan3.js): the Android app exposes raw sockets (`window.AndroidNet`), and this file implements a small WebSocket server and UDP discovery on top, speaking the same protocol. `lan/lan-server.js` does the same in Node for computers.
- **Hosted worlds** (zz_world.js): a guest's profile is stored inside the host's save, keyed by guest.
- **Shared city** (zz_share.js): one client is the authority for ambient traffic and people, which it spawns around every player and streams to the others. Damage and theft are forwarded to the owner. The clock and weather follow the host.

## Audio

Everything is synthesised (a_audio.js, x_sound.js, zz_exh.js). `Snd.play(name, x, y, volume)` plays positional effects relative to `Snd.listener`, which follows the camera. Radio stations generate songs live from scales, chords and drum kits. Engine notes, horns, exhausts and voices are shaped per vehicle and per person.

## Tutorial tips

`zz_tut.js`: a list of tips, `TIPS`, each `{ id, when(), text(), at(), done(), after }`. One shows at a time, as a DOM card. `at()` returns `[x, y, r]` for a ring around the control. Progress is in `G.settings.tutSeen`, and `G.settings.tut` is 1 (running), 0 (off) or undefined (never asked).
