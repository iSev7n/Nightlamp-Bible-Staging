# Nightlamp Web Staging 2.8.13

This is the complete staging site. Extract the archive and place its contents at the root of the Nightlamp-Bible-Staging repository. Keep index.html, version.json, release.json and sw.js together. Include all five narration/model.part files. Serve over HTTPS or localhost. Opening index.html directly from a file manager will not work. Never put this build in the production repository.

In Settings → Audio & Narration select Michael or Heart (US), Emma or George (UK). The browser defaults to device speech. The first AI test needs internet for about 117 MB of local model files. Try the same voice twice to compare startup times. The Android staging APK includes a separate copy of the reader and its own model. Uploading the website does not change the installed APK.

1. Choose English KJV, leave Read to the end of the chapter off, select John 3 verse 16 in Bible and tap the speaker. Expect one verse.
2. Enable the chapter option. Start at verse 1 of a short chapter. Verify the player advances, the selected verse follows, and the final verse finishes. Disable Continue to next chapter for a single chapter.
3. In Salvation Scroll use Continue reading. Tap the speaker, then swipe while playing. The player should continue from the new verse. Curated lists show only verses in the list while the player can read the whole chapter.
4. Try pause, resume, next, previous and close. Resume restarts the verse. Switch voices during preparation and verify the old voice stays silent. Other languages use device speech.
5. Keep the app visible. On slower devices speech generation can introduce pauses. Report the phone model, voice, translation, reference, time to first sound and any gaps.

For private staging tests. Review the included model, phonemizer and translation notices before public distribution.
