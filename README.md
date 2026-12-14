# Gridlock: San Varro

A top-down open-world crime game for phones and the browser, in the spirit of the first GTA games. The whole thing is one HTML file you can open anywhere, and there's an Android app with LAN multiplayer.

**Play it:** https://lionblaze55.github.io/gridlock/ · **Android:** [Gridlock-SanVarro.apk](https://github.com/lionblaze55/gridlock/releases/latest/download/Gridlock-SanVarro.apk) (latest release) · **Wiki:** [player guide and developer docs](wiki/Home.md) · **What's new:** [CHANGELOG.md](CHANGELOG.md)

## Playing

Open `gridlock.html` in a browser and press Play Solo. It works offline, with touch controls on a phone and keyboard and mouse on a computer. Saves live in the browser's local storage, so they stay on that device.

On Android, install the APK from the [latest release](https://github.com/lionblaze55/gridlock/releases/latest). The first time, Android will ask you to allow installs from your browser or file manager.

## What's in it

- **The city and around it:** downtown, the docks, small towns, forest and farmland, with traffic, people going about their day, weather, day and night, and radio stations.
- **Cars:** steal them however you like, keep them in garages, and look after them. Every part wears out on its own, and you can repair, swap or upgrade it.
- **The marketplace:** buy and sell cars and parts on your phone, haggle, meet people in person, and try not to get scammed.
- **The law:** witnesses phone you in, the stars go up, and the police come looking. You can lose them, hide, bribe one, or give yourself up.
- **Ways to make money:** payphone jobs, small favours for people on the street, gang work, heists, businesses, farms and property.
- **Weapons**, including a workshop for customising guns.

## Working on the code

The game is plain JavaScript in `src/`, with no engine and no dependencies. `tools/dev.py` has the everyday commands:

```
python3 tools/dev.py build          # join src/*.js into gridlock.html
python3 tools/dev.py lint           # build, then check for duplicate functions, broken wraps and build-list mistakes
python3 tools/dev.py who update     # where a function is declared and every file that wraps it, in load order
python3 tools/dev.py serve          # open the game on your phone over Wi-Fi
python3 tools/dev.py test           # browser regression tests (needs Playwright)
python3 tools/dev.py site --serve   # build the website (landing page, game, wiki) and preview it
python3 tools/dev.py release 2.xx   # version bump and copies; then tag v2.xx and GitHub builds, signs and publishes the APK
```

Files load in the order listed in `tools/build.py`, and later files change earlier ones by wrapping their functions, so a new feature lives in its own file instead of being spread through old code. Start with [Architecture](wiki/dev/Architecture.md) and [Conventions](wiki/dev/Conventions.md) in the wiki, and see [CONTRIBUTING.md](CONTRIBUTING.md).

### Android

`android/GridlockSanVarro/` is an Android Studio project that shows the game in a full-screen WebView, loading it from `app/src/main/assets/index.html`. After rebuilding the game, copy it in:

```
cp gridlock.html android/GridlockSanVarro/app/src/main/assets/index.html
```

Then build it in Android Studio. If you don't have the Android SDK, `tools/build_apk.py` can produce a signed APK with plain Python (it makes its own key the first time), and `tools/check_apk.py` checks the result.

### Releases

Release APKs are built and signed on GitHub, not on anyone's computer. `.github/workflows/android.yml` builds a signed APK on every push to `main` (download it from the run's Artifacts) and, when you push a tag like `v2.09`, publishes it as a GitHub release with the changelog entry as notes. The private signing key lives only in the repository's `SIGNING_KEY` secret; its certificate is `android/signing-cert.pem`. See [Release checklist](wiki/dev/Release-Checklist.md).

### Multiplayer

The app can host a LAN game: friends on the same Wi-Fi join from the app or by opening the host's address in a browser. To host from a computer instead, run `node lan-server.js` from the `lan/` folder.

### Website

The site at https://lionblaze55.github.io/gridlock/ is built by GitHub Actions on every push (`.github/workflows/pages.yml`): the landing page from `docs/`, the game at `/play` straight from the source, and the wiki from `wiki/*.md`. Nothing generated is committed. To preview it locally, run `python3 tools/dev.py site --serve`. One-time setup: Settings → Pages → Source → **GitHub Actions**.

## Tests

`tests/` has about 175 browser tests. Each `.js` file runs inside the game page. `python3 tools/dev.py test` runs them all and reports only new failures against `tests/baseline.json`. To run single tests, use `python3 tests/run.py tests/smoke.js`. Set `CHROME=/path/to/chrome` to use an installed browser, or `HTML=/path/to/gridlock.html` to test another build. [Developer tools](wiki/dev/Tools.md) in the wiki covers the HUD audit, the long bot playthroughs and the benchmarks too.

Every push runs `.github/workflows/check.yml`: build, lint, and a few smoke tests. Old one-off scripts from early development are in `tools/legacy/`.

## License

Copyright (C) 2026 lionblaze55

This program is free software: you can redistribute it and/or modify it under the terms of the GNU General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version.

This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See [LICENSE](LICENSE) for the full text of the GNU General Public License v3.
