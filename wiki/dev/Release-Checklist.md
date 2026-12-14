# Release checklist

Releases are built and signed by GitHub Actions. Nobody needs the signing key on their own computer.

1. **Lint and test**
   - `python3 tools/dev.py lint` must pass.
   - `python3 tools/dev.py test` must report no new failures.
   - If you touched the HUD, run the HUD audit and get `TOTAL 0`.
   - If you touched multiplayer, run `tools/test_mp.py`.
2. **Changelog:** add `## 2.xx — Short title` at the top of `CHANGELOG.md`. Say what changed for players first, in plain words, then anything technical. This becomes the release notes.
3. **Prepare:** `python3 tools/dev.py release 2.xx`. It raises `versionCode` by one, sets `versionName` in `android/GridlockSanVarro/app/build.gradle.kts`, copies `gridlock.html` into the Android app and `lan/`, and refreshes the [code map](Code-Map.md).
4. **Commit and push:**
   ```
   git commit -am "v2.xx: ..."
   git push
   ```
5. **GitHub does the rest:**
   - `android.yml` builds the APK, signs it with the release key and checks it. Because version 2.xx has no release yet, it also publishes **release v2.xx** (and creates the tag) with `Gridlock-SanVarro.apk` and `Gridlock-Android-Project.zip` attached. The website's download button always points at the latest release.
   - `pages.yml` rebuilds the website, with the game at `/play`, the wiki, and the version number from the changelog.
   - `check.yml` runs lint and the smoke tests.
6. **Claude-hosted version:** publish the new `gridlock.html` to the artifact.

## The signing key

- Android only installs an update over an existing app if both are signed with the same key. Every release must use the same key.
- The private key is stored only in the repository secret **SIGNING_KEY** (Settings → Secrets and variables → Actions). Its certificate, which is public, is `android/signing-cert.pem`. The build refuses to run if the secret is missing or doesn't match the certificate, so a release can never go out with the wrong key.
- Keep a private backup of the key somewhere safe, such as a password manager. GitHub never shows a secret again after it's saved, and if the key is lost, the next release can't update existing installs.
- Never commit the private key. `.gitignore` ignores any `signing/` folder.
- A key that leaked (2.07 and earlier had one committed) can't be taken back, because it stays in the git history. That's why 2.09 moved to a new key.

## Keeping saves working

Before releasing, check that nothing renumbers what saves refer to: weapon indices, item IDs, building IDs, car type keys. New things are appended, never inserted. A quick check is to load an old save slot after building.
