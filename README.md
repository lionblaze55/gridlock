# Gridlock: San Varro

A top-down open-world crime game for phones and the browser, in the spirit of the first GTA games. The whole thing is one HTML file you can open anywhere, and there's an Android app with LAN multiplayer.

**Play it:** https://lionblaze55.github.io/gridlock/ · **Android:** [Gridlock-SanVarro.apk](android/apk/Gridlock-SanVarro.apk) · **What's new:** [CHANGELOG.md](CHANGELOG.md)

## Playing

Open `gridlock.html` in a browser and press Play Solo. It works offline, with touch controls on a phone and keyboard and mouse on a computer. Saves live in the browser's local storage, so they stay on that device.

On Android, install the APK from `android/apk/`. The first time, Android will ask you to allow installs from your browser or file manager.

## What's in it

- **The city and around it:** downtown, the docks, small towns, forest and farmland, with traffic, people going about their day, weather, day and night, and radio stations.
- **Cars:** steal them however you like, keep them in garages, and look after them. Every part wears out on its own, and you can repair, swap or upgrade it.
- **The marketplace:** buy and sell cars and parts on your phone, haggle, meet people in person, and try not to get scammed.
- **The law:** witnesses phone you in, the stars go up, and the police come looking. You can lose them, hide, bribe one, or give yourself up.
- **Ways to make money:** payphone jobs, small favours for people on the street, gang work, heists, businesses, farms and property.
- **Weapons**, including a workshop for customising guns.

## How the code is laid out

The game is plain JavaScript in `src/`, with no engine and no dependencies. `tools/build.py` joins the files into `gridlock.html`:

```
python3 tools/build.py
```

Files load in the order listed in `tools/build.py`, and later files change earlier ones. The usual pattern is to keep the original function and wrap it in a later file, so a new feature lives in its own file instead of being spread through old code.

### Android

`android/GridlockSanVarro/` is an Android Studio project that shows the game in a full-screen WebView, loading it from `app/src/main/assets/index.html`. After rebuilding the game, copy it in:

```
cp gridlock.html android/GridlockSanVarro/app/src/main/assets/index.html
```

Then build it in Android Studio. If you don't have the Android SDK, `tools/build_apk.py` can produce a signed APK with plain Python (you'll need your own keystore), and `tools/check_apk.py` checks the result.

### Multiplayer

The app can host a LAN game: friends on the same Wi-Fi join from the app or by opening the host's address in a browser. To host from a computer instead, run `node lan-server.js` from the `lan/` folder.

### Website

The site at https://lionblaze55.github.io/gridlock/ is served from the `docs/` folder. `docs/play/index.html` is a copy of `gridlock.html`, so the browser version on the site is always the latest release.

## Tests

`tests/` has the Playwright scripts used during development. Each `.js` file runs inside the game page:

```
pip install playwright && playwright install chromium
python3 tests/run.py tests/smoke.js
```

Set `CHROME=/path/to/chrome` to use a particular browser, or `HTML=/path/to/gridlock.html` to test another build. Some of the older scripts in `tools/test*.py` still have paths from the original development machine in them.

## License

Copyright (C) 2026 lionblaze55

This program is free software: you can redistribute it and/or modify it under the terms of the GNU General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version.

This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See [LICENSE](LICENSE) for the full text of the GNU General Public License v3.
