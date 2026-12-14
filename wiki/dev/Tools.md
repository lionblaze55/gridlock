# Developer tools

## tools/dev.py

One entry point for everyday work. It needs only Python 3 (plus Playwright for `test`, and `node` for the syntax check if you have it).

| Command | What it does |
|---|---|
| `python3 tools/dev.py build` | Builds `gridlock.html` from `src/` and checks that the result parses. |
| `python3 tools/dev.py lint` | Builds, then checks for the mistakes that have caused real bugs here (below). Exits non-zero on errors. |
| `python3 tools/dev.py who NAME` | Shows where a global is declared, every file that wraps or replaces it in load order, and where it's called from. |
| `python3 tools/dev.py grep TEXT` | Searches `src/` in load order, so you see which match comes last (and wins). |
| `python3 tools/dev.py map` | Rewrites [Code map](Code-Map.md) from the file headers. |
| `python3 tools/dev.py site [--serve]` | Builds the website into `_site/` (the landing page from `docs/`, the game at `/play`, the wiki as web pages) and optionally serves it. GitHub Actions runs the same command to deploy. |
| `python3 tools/dev.py new NAME "Title"` | Creates `src/zz_NAME.js` with a header and adds it to the end of the build. |
| `python3 tools/dev.py serve [PORT]` | Serves the folder on your network and prints the address to open on your phone. |
| `python3 tools/dev.py test [FILES…]` | Runs the browser regression tests and compares them with the known baseline. |
| `python3 tools/dev.py release VERSION` | Lints, bumps the Android version, copies the game to the app and LAN folders and refreshes the code map. Push it and GitHub builds, signs and publishes the APK. |
| `python3 tools/dev.py apk [KEYDIR]` | Builds and signs the APK and zips the Android project into `dist/`. This is what GitHub Actions runs. It needs the release key and refuses to sign with a missing or mismatched one. |

### What lint checks

1. **A function declared twice.** In one shared script the last declaration wins everywhere, so the earlier one is dead without any warning. Wrap instead.
2. **A `const` or `let` declared twice**, or a function and a constant with the same name. The game wouldn't load at all.
3. **Wrapping a name that doesn't exist** (`const _x = foo; foo = function…` when there's no `foo`): a ReferenceError in strict mode.
4. **Build list problems:** files in `src/` that aren't in the build, files listed twice, or files listed that don't exist.
5. **The built game doesn't parse.**
6. **Files without a header comment** (a warning only).
7. **Names declared but never used** anywhere (a warning only). 58 dead functions and constants were removed in 2.08, and this keeps new ones from piling up.

The checks use `tools/jsscan.py`, a small scanner that understands strings, template literals, comments and regex literals well enough to find top-level declarations and wraps in this codebase. It's not a full JavaScript parser.

### Example

```
$ python3 tools/dev.py who drawPed
drawPed — in load order (the last row is what actually runs first when it is called):
  zo_law.js:31      declared (function)   LAW II: surrender & arrest …
  zz_stealth2.js:53 wrapped / replaced    STEALTH II: sneaking, light, noise, suspicion and takedowns
  called from 8 place(s) in 3 file(s): f_render.js ×6, zo_law.js ×1, h_net_ui.js ×1
```

## Tests

`tests/` holds about 175 browser tests. Each `.js` file runs inside the game page after **Play Solo** and returns a result object. `tests/hook.js` is injected first, to catch duplicate dialog options, broken panels and console errors.

- `python3 tools/dev.py test` runs the whole list in `tests/suite.txt` and reports only **new** failures. `tests/baseline.json` lists the tests that already report errors (most were written for older behaviour) and a few timing-sensitive ones. A new failure is re-run once on its own before it counts.
- `python3 tests/run.py tests/smoke.js` runs single tests and prints their results.
- Set `CHROME=/path/to/chrome` to use an installed browser, `HTML=…` to test another build, and `PAR=…` for how many pages run at once (default 4).

## Other test tools

| Folder | What it's for |
|---|---|
| `tools/hud_audit/` | **HUD audit:** captures 21 game states (on foot, wanted, in a car, hacking, interiors, big buttons…) at 6 screen sizes and reports every pair of HUD elements that overlap. Run `OUT=/tmp/hud python3 tools/hud_audit/audit.py`. The target is `TOTAL 0`. `func.py` checks that every button can be tapped. |
| `tools/lookover/` | Long checks: a bot plays a fresh save for 45 game minutes (`play.js`), every building interior is visited and every item used (`sweep.js`), every menu panel is clicked through (`sweep2.js`), and every payphone job is played (`jobs.js`). Run them with `run.py`. |
| `tools/balance/` | Measures background activity (traffic stops, messages, police) over time. |
| `tools/bot/` | Bot library and long-run scripts used for economy balance. |
| `tools/perf/` | Benchmarks: `bench.py` (frame time over a scripted drive, optionally with a crowd or at night), `phase.py` + `calls.js` (canvas calls and time per draw phase), `crowd.js` (cost per person). |
| `tools/test_mp.py`, `tools/test_share.py`, `tools/test_lan.py` | Two browsers in one room: PvP damage, chat, mods and the shared city. They use a mock room (`tools/mock_room.js`, `tools/lanmock/`). |

Old one-off scripts from early development are in `tools/legacy/`, kept for reference.

## Wiki and website

- `wiki/*.md` is the wiki's source. It reads fine on GitHub as it is.
- `python3 tools/dev.py site` turns it into web pages for the site (`tools/build_wiki.py`, no dependencies).
- `python3 tools/publish_github_wiki.py` copies it into the repository's GitHub **Wiki** tab, if you want it there too. Create the first wiki page on GitHub once, then run it from a machine that can push.

## Continuous integration

| Workflow | When | What |
|---|---|---|
| `.github/workflows/check.yml` | Every push and pull request | Lint, check that the committed `gridlock.html` matches the source, and run a few smoke tests in Chromium. |
| `.github/workflows/pages.yml` | Every push to `main` | Builds the site with `tools/dev.py site` and deploys it to GitHub Pages. |
| `.github/workflows/android.yml` | Every push to `main` | Builds and signs the APK with the `SIGNING_KEY` secret. When the app version has no release yet, it also publishes one, with the APK, the Android project zip and the changelog entry. |
