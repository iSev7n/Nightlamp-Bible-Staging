# Final staging release candidate — web 2.7.33 / Android 0.1.5

Deploy only to Nightlamp-Bible-Staging and install only the existing staging package
(`com.nightlamp.bible.staging`). Production is deliberately untouched.

## Safe flame testing

After GitHub Pages publishes the staging build, open:
https://isev7n.github.io/Nightlamp-Bible-Staging/tools/streak-preview.html

The test page uses the same renderer and CSS as the real Home card and does not
open IndexedDB, write progress, send any native snapshots, or install a service worker.
It shows simulated data. Try the following cases:

| Days before today | Today's verses | Expected |
|---:|---:|---|
| 6 | 8/10 | 6-day streak, orange, today's circle pending |
| 6 | 10/10 | 7-day streak, Blue Embers, today's circle checked |
| 12 | 8/10 | 12-day streak, Blue Embers, 80% bar |
| 13 | 10/10 | 14-day streak, Golden Embers |
| 20 | 10/10 | 21-day streak, Rising Embers |
| 27 | 10/10 | 28-day streak, Violet Flame |
| 363 | 10/10 | Day 364 evolution |
| 370 | 10/10 | Another evolution beyond the first year |

Compare Nightlamp, Light, Sepia, and the other themes. Disable animations and confirm
colors persist while flame, particles, and checks stop moving. Test reduced motion
and very small screens as well.

## On the real staging app

- Export a backup before upgrading, verify the existing streak, best, notes,
  word highlights, saved verses, plans, and settings survive.
- Confirm Home card uses your actual streak; complete a daily goal and confirm
  the check circle and bar become complete, not before. At a seven-day streak
  boundary, the existing daily completion celebration names the newly unlocked flame.
- Journey → Reading activity: lifetime distinct Books completed is a number, not
  0/66, and a completed book counts only once. Existing Bible completion rounds
  remain visible in Bible Completion.
- Long-press or double-tap a verse, tap words in the inline editor, and verify the
  transient native blue overlay is gone; gold selection, color, bold, underline,
  copy and undo continue working.
- For new app updates, check the displayed version, release notes, and that the
  update is detected and installed without clearing data.
- Offline: after caching completes, reopen the staging app offline and verify
  the Home card and Reading Activity render.

## Android test (emulator and Samsung S24 Ultra)

Upgrade the existing 0.1.4 staging app with the 0.1.5 debug APK using `adb install -r`.
Build from the project root with `gradlew.bat assembleDebug`. Do not uninstall
the old staging app or clear Chrome data.

- Check the picker shows independent Verse of the Day and Discover Scripture
  headings, and Reading Activity preview has the eight colored SVG-derived icons.
- Add/resize all four widgets: Bible Journey defaults to 2 wide x 1 tall, all
  widgets grow with available size, and the two verse widgets have Aa controls.
- Open Nightlamp staging; confirm Logcat `verified=true`, `Message channel ready`,
  `Widget snapshot accepted`. The Reading Activity widget should show Books
  Completed with the same integer as web, not the old round count (an em dash
  indicates a compatible older web snapshot or initial unsynced state).
- Toggle all seven themes with system dark mode enabled. Verify widget palette,
  navigation bar, and streak icon color match the real app. Keep the Samsung
  force-dark web-content setting in the working state confirmed previously.
- Native launcher widgets use static icons, not continuously animated particles.
  Their streak accent is synchronized from the real app's snapshot, not the test page.

## Production promotion gate

Once all real-device checks pass, create a **separate production build** using
the production site's path/channel, unmodified production DB/storage namespaces,
production Android application ID and signing identity, correct release metadata,
origin validation, and version progression. Validate backups and in-place updates
against the existing production package before publishing. Do not copy the staging
manifest or staging package wholesale into production.
