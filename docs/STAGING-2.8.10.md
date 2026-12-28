# Nightlamp Bible 2.8.10 • Android narration trial

This is the 2.8.9 staging site plus optional Kokoro speech. The production
2.9.1 project is unchanged. No APK, signing changes, service account, VoiceLink
installation or cloud synthesis service is involved. The Android staging
wrapper needs to open /Nightlamp-Bible-Staging/ for this build to appear.

## Install and test privately

1. Unzip the patch outside the repository. Copy its contents into the existing
   Nightlamp-Bible-Staging checkout. Merge folders and replace matching files.
   Keep the existing data, assets, CSS and .git directory. Do not use production.
2. From the parent of Nightlamp-Bible-Staging, run
   `python3 -m http.server 8080 --bind 127.0.0.1` (Windows: `py -m http.server 8080 --bind 127.0.0.1`).
3. With an authorized Android test phone and Android Platform Tools, connect
   via USB debugging and run `adb reverse tcp:8080 tcp:8080`. In phone Chrome,
   open http://localhost:8080/Nightlamp-Bible-Staging/ and check 2.8.10 STAGING.
   This browser test uses separate local data. For cleanup use
   `adb reverse --remove tcp:8080`, stop the server and disable USB debugging.
4. For a hosted trial, review narration/NOTICE.txt and upstream redistribution
   requirements first. Commit the patch files to the staging site's publishing
   branch with Git. Keep all five model.part files in narration/. No Git LFS
   pointers. Check https://isev7n.github.io/Nightlamp-Bible-Staging/version.json
   and apply the app update. Open the staging Android app and confirm 2.8.10.
   A wrapper pointing to production will still open production. The wrapper
   source was not in either archive.

## On each phone

- Use Wi-Fi. Leave Quiet Place to access Settings → Audio & Narration.
  Device voice is the default. Test Psalm 23:1 uses Heart if no AI voice
  is selected. Choose Michael, Heart, Emma or George and run the test twice
  at 1x. First use loads about 117 MB from the staging folder, plus browser
  working memory. Wait for the clip to finish. The second test should be
  started within a minute while the model is warm.
- Note model of phone, Android version, browser version, time to prepare,
  duration, intelligibility and any gaps. If warm preparation exceeds audio
  duration, expect gaps. If memory pressure closes the tab, select Device
  voice on restart. The fallback cannot recover a terminated browser tab.
- In Bible, select KJV, Psalms 23, verse 1 and tap the speaker. Enable
  “Read aloud through the rest of the chapter” to check continuous playback.
  Check the active verse, pause/resume (restarts the verse), skip and stop.
  Try Scroll and a non-English version. Device speech handles non-English text.
- Test airplane mode after successful online playback and a reload with the
  staging service worker active. Cached files can be evicted. Try the same
  narrator first. A missing file can require another online launch. Device
  fallback depends on installed speech support. AI never sends the verse to
  an inference service. Device voices may use a network.
- Repeat in the installed staging app. Test with the screen locked and after
  switching apps. Background playback is not guaranteed. No word timing is
  generated. Existing verse following is retained. Pitch affects device voices.
- To opt out, choose Device voice. For rollback, revert the staging commit and
  bump the staging version above 2.8.10 so installed clients see the change.
  Do not clear shared site storage to remove voices, as this could erase notes.

## Validation and limits

Run `node --test tests/*.mjs` and `node tools/validate-release.mjs` at the
repository root. Headless desktop Chromium with a 390 × 844 mobile viewport
generated all four voices. The integrated Michael test produced 3.6 seconds
of audio after 13.7 seconds on this host. Two queued phrases completed.
A simulated offline reload with the service worker and same voice also worked.
No physical Android tests were run. These times are host-specific.

If phones cannot sustain chapter playback, consider pre-rendered, licensed
chapter audio with verse timestamps. Static hosting can serve audio files but
does not run a live synthesis server. Check each translation's audio rights.
