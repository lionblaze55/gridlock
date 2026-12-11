# Release checklist

Every release goes to the same places: the single HTML file, the Android APK and project zip, the website, the Claude-hosted version and GitHub.

1. **Lint and test**
   - `python3 tools/dev.py lint` must pass.
   - `python3 tools/dev.py test` must report no new failures.
   - If you touched the HUD, run the HUD audit and get `TOTAL 0`.
   - If you touched multiplayer, run `tools/test_mp.py`.
2. **Package:** `python3 tools/dev.py release 2.xx`. This:
   - raises `versionCode` by one and sets `versionName` in `android/GridlockSanVarro/app/build.gradle.kts`,
   - copies `gridlock.html` to `android/.../assets/index.html` and `lan/gridlock.html`,
   - builds `android/apk/Gridlock-SanVarro.apk` with `tools/build_apk.py` (needs the keys in `android/signing/`, which are not in git) and checks it with `tools/check_apk.py` (it must print `ALL CHECKS PASSED`),
   - zips the Android project to `android/Gridlock-Android-Project.zip`,
   - refreshes the [code map](Code-Map.md).
3. **Changelog:** add `## 2.xx — Short title` at the top of `CHANGELOG.md`. Say what changed for players first, in plain words, then anything technical.
4. **Commit and push.** GitHub Actions rebuilds and deploys the website, including the game at `/play`, the wiki and the version number on the landing page, which comes from the top of the changelog.
5. **Claude-hosted version:** publish the new `gridlock.html` to the artifact.

## Keeping saves working

Before releasing, check that nothing renumbers what saves refer to: weapon indices, item IDs, building IDs, car type keys. New things are appended, never inserted. A quick check is to load an old save slot after building.
