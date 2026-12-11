# Gridlock: San Varro for Android

This is a small Android app that runs the game (`app/src/main/assets/index.html`) full screen. It stays in landscape, hides the system bars, keeps saves in local storage, and saves and pauses when you switch to another app. The back button opens the pause menu or closes whatever dialog is open.

## Getting an APK without installing anything

1. Make a new GitHub repository and upload this folder to it, including the hidden `.github` folder.
2. Open the **Actions** tab. The **Build APK** workflow starts on its own, or you can press *Run workflow*.
3. After about four minutes, download the **Gridlock-apk** artifact, unzip it and you'll find `app-release.apk`.
4. Copy it to your phone and open it. Android will ask you to allow installs from your file manager or browser.

## Building it yourself

- **Android Studio:** File → Open → this folder, then Build → Build APK(s).
- **Command line** (with the Android SDK and `ANDROID_HOME` set): `./gradlew assembleRelease`. The APK ends up in `app/build/outputs/apk/release/app-release.apk`.

The release build is signed with the standard debug key so it installs straight away. If you want to publish on the Play Store, make your own keystore and point `app/build.gradle.kts` at it.

## Updating the game

Copy a newer `gridlock.html` over `app/src/main/assets/index.html` and rebuild. Raise `versionCode` so the new APK installs over the old one.

## LAN multiplayer

In the app, go to Multiplayer and choose **Host a LAN game**. You'll see an address such as `192.168.1.20:8080`. Friends on the same Wi-Fi (or on your hotspot) can type it under **Join LAN** in their app, or just open `http://192.168.1.20:8080` in a browser, since the host phone serves the game to them.

To host from a computer instead, put `lan-server.js` next to `gridlock.html` and run `node lan-server.js`.

## Good to know

- Online room codes only work in the version of the game hosted on Claude. The app and the standalone HTML file use LAN multiplayer.
- The fonts come from Google Fonts when you're online. Offline, the game uses your system fonts instead.
