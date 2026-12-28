# Nightlamp staging test guide

The Android 0.4.4 test app opens directly into the bundled 2.8.14 reader. It has its own WebView storage and never needs the phone's default browser for narration. The website uses browser synthesis. Android native speeds apply only inside the APK.

## Keep existing progress

Keep the previous staging app and the Play app installed. This APK has its own package, com.nightlamp.bible.staging.voice.preview44, version code 12. The original 0.4.3 staging APK uses a different signing certificate. It cannot receive this APK as an in-place upgrade. The old embedded test reader may not support file export. If it does not, keep that installation on the phone. No browser or app data is silently imported.

For a migration trial, use an existing Nightlamp JSON export or create a test profile on the staging website. Export from Settings → Your Data → Backup & Restore. Save a separate copy. In the empty test app import the JSON, inspect the counts and confirm. Journey history is replaced, and study records and bookmarks are merged by key. Do not import multiple independent histories successively. Check the last verse, streak, bookmarks, notes, word highlights and plans. Reopen and check again. A safety copy is created when restoring. Use Your Data → Data recovery to download recovery files, then use Backup & Restore to import one.

After a progress change allow about 10 seconds for the local recovery save. The browser stores the latest recovery snapshot and a copy from the previous saved UTC day when available. Android also keeps a private recovery file. These are local copies, not cloud backups. Clearing app data or uninstalling may remove them. For durable protection export JSON to an external location. Settings that are specific to a browser or device may need to be reset.

## Device checklist

1. Leave Samsung Internet as your default. Open Nightlamp Staging 0.4.4. In Settings → Audio & Narration check ANDROID · ON DEVICE · ENGLISH. Preview Michael twice and record the timing. Repeat for Heart, George and Emma.
2. Play Psalm 23 with the chapter option on. Test scrolling and switching verses in Bible and Salvation Scroll. Try pause, resume and stop. Repeat in airplane mode. Stay in the foreground.
3. Switch through all seven themes under Appearance & Text. Close Settings with X. Tap Bible, Scroll, Plans, Journey and Home. Repeat with Android Back. Test with gesture navigation and three-button navigation, and watch the system bars. Add the four staging widgets, change the theme, and check their colors and stats.
4. Change the default browser, reopen staging, and confirm progress and narration. Keep a record of any delay, the phone model and Android version.

## Staging website and Android UI updates

Extract the web ZIP into the root of Nightlamp-Bible-Staging only. Keep reader-ui.zip intact beside reader-ui.json. The staging website uses its own service worker. Browser AI playback may download about 117 MB on first use. No GitHub deployment is required for the bundled Android trial.

For later compatible 2.8.x releases bump the version in the web release files, run node tools/validate-release.mjs and python3 tools/package-reader.py, then publish the staging tree including the two generated reader-ui files together. The native updater reads the fixed staging GitHub Pages URL over HTTPS. Only use a staging repository you control. The digest detects an inconsistent download and does not independently authenticate the publisher. No Android signing key belongs in the web repository.

On Android choose Settings → About & Updates → Software updates → Check now. A newer compatible version offers Install now. Close the reader fully and reopen it to use the installed files. Use bundled reader reverts the UI on the next launch. Updates cover the root index, version metadata, top-level JS modules and CSS. They do not change Android code, models, tokenizer files, resources, images or Bible data. Changes to these require rebuilding the staging APK. A network failure keeps the existing copy. Test a real upgrade using a later staging version before considering production.
