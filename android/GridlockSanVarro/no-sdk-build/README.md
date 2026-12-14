# Building the APK without the Android SDK

`build_apk.py` puts together a complete, signed APK using nothing but Python 3 and the `cryptography` package. It writes a tiny WebView launcher in hand-written Dalvik bytecode, a binary manifest, a resource table with one icon, and signs the whole thing with APK Signature Scheme v2.

    python3 build_apk.py ../app/src/main/assets/index.html \
        ../app/src/main/res/mipmap-xxxhdpi/ic_launcher.png Gridlock-SanVarro.apk signing <versionCode> <versionName>
    python3 check_apk.py Gridlock-SanVarro.apk     # checks the structure and signature on its own

The first run makes a key in `signing/`. Hold on to it and never commit it (it's ignored by git): Android only installs an update over an existing app if both are signed with the same key. Raise `versionCode` with every release. Official releases are built and signed by GitHub Actions with a separate key; see `wiki/dev/Release-Checklist.md` in the main repository.

A couple of differences from the Gradle build in `../app`: this launcher can't *host* LAN games (joining one still works), and it skips the cleanup in `onDestroy`. The two builds are also signed with different keys, so uninstall one before installing the other.
