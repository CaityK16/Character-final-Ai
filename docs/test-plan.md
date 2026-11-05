# Midterm browser test plan

Status: partially executed in visible Chrome on November 4, 2026. Browser control stopped responding before all variants could be completed. See the execution record below; this is not an all-tests-passed report.

## Basis and scope

Reviewed `app/page.tsx`, `app/globals.css`, `app/kitchen-artwork.tsx`, `AGENTS.md`, `README.md`, and `docs/character-activities.md` in the midterm repository. No `intent.md` exists in this checkout. The project mirror has an `intent.md` about an AI filmmaking editorial, which is unrelated and was not used as the game's intent. Confirm the intended game requirements against the midterm intent document when it becomes available.

The behavior notes describe a responsive, cozy bedroom-and-kitchen game: move Caitlyn, choose activities, navigate between rooms, and collect four self-care moments saved locally and reset every five minutes. The three tests below prioritize completion, cancellation, and recovery. Risks are predictions from reading the source, not observed failures.

When executed later, use isolated browser storage for each test. Run the main flows at desktop size and repeat the indicated interaction checks at a narrow mobile size (390 × 844; include 360px width for layout boundaries). Check visible artwork, dialogue, selected choices, completion counts, and usable controls together; a changed label alone does not prove an animation finished.

## Test 1 — Bedroom activities complete once and cancel cleanly

Why it matters: bedroom activities are the core play loop. Ivy watering has eight timed phases, delayed completion, and several ways to interrupt it.

### Steps and expected results

1. Open a fresh game in the bedroom. Choose “Read a book.” Wait for Caitlyn to reach the armchair. Finish with “All done,” then repeat using the chair or its + marker.
   - Caitlyn walks to the chair before reading; artwork and dialogue match. Reading adds one checklist item only, even after repetition. Finishing restores a controllable idle character.
2. Choose “Take a little nap,” then use “Wake up.” Repeat once and click the floor or press an arrow key to leave the bed.
   - Caitlyn rests on the bed, the rest item counts once, and either exit clears the sleeping pose and resumes movement.
3. Choose “Care for the ivy” and let the full sequence finish: reach, lower, place, water, pickup, return, settle, idle.
   - The plant moves from shelf to table and back, stays aligned with Caitlyn's hands, and is not duplicated. Watering counts once after the watering phase; the finish control is unavailable during lifting/return phases. The plant ends on the shelf and controls work again.
4. Repeat ivy care, using “Finish this little moment” during watering. In separate repetitions, interrupt before watering by clicking the floor, selecting reading while still walking, and changing rooms while the plant is on the table. Wait beyond the old sequence's duration.
   - Early finish during watering returns the plant to the shelf and counts once. Cancellation before watering completes does not earn the ivy item. The latest action wins; old timers do not move the plant, change dialogue, award progress, or re-start an abandoned activity later. Returning to the bedroom shows the plant on its shelf.
5. Repeat the furniture and choice-card entry points on mobile, including a selection made when Caitlyn is already at the destination.
   - Both entry points work without clipping or overlapping targets. Activities start even when no walking is required; a furniture click does not also trigger a floor-movement cancellation.

### What could go wrong

- A pending arrival starts an old activity after a new choice or room change.
- Watering timers survive cancellation, leaving a floating/duplicated pot, stale pose, incorrect progress, or disabled controls.
- Repeated clicks inflate the checklist, or finishing too early skips the plant's return.
- Small-screen hit areas do not line up with the furniture.

## Test 2 — Room navigation and kitchen sequences recover from rapid input

Why it matters: navigation depends on animation-end events, while cooking adds timed turning/eating states. A stuck transition can block the whole game.

### Steps and expected results

1. From the bedroom, enter the kitchen using the dialogue room button. During the transition, rapidly click other room controls, an activity, and the floor; press movement keys.
   - One transition occurs: Caitlyn walks to center, faces the camera, zooms toward it, then turns away and walks into the kitchen. The title, artwork, choices, and selected room agree. Input cannot queue a second transition or start a hidden bedroom activity. The overlay disappears and controls recover.
2. Choose “Make something warm.” Let cooking finish automatically.
   - Caitlyn reaches the stove, cooking effects appear, and after about 3.2 seconds she turns for about 0.45 seconds, then eats facing the camera for about 5.4 seconds before returning to idle. Turn controls are disabled briefly. No kitchen action adds an unrelated self-care checklist item.
3. Repeat cooking with “Ready to eat,” then “Finish eating.” Repeat again, interrupting once while walking to the stove and once while eating by choosing the fridge or changing rooms. Wait beyond the abandoned timers.
   - Manual completion works. The new choice or room wins, and no old cooking/eating effect, message, or finish button returns later.
4. Open the fridge and close it; wash dishes and finish. Use the sidebar and scene room buttons to return to the bedroom, including selecting the current room.
   - Fridge and sink visuals match the selected action and clear on finish. Each navigation control reaches the same destination. Selecting the current room is harmless. Completed moments survive room changes.
5. Repeat a room round trip with reduced motion enabled and on mobile; resize once during the zoom.
   - Both animation stages still complete, overlays clear, artwork remains usable, and there is no permanent busy state or off-screen navigation control.

### What could go wrong

- A missing or mismatched animation-end event leaves the transition overlay or movement lock active forever.
- Rapid input or child animation events change rooms twice or strand the character.
- A cooking timer fires after cancellation, causing eating in the wrong room or stale dialogue.
- Reduced-motion styles or resizing break transition completion or character alignment.

## Test 3 — Outside view and saved Little Moments survive reloads and expiry

Why it matters: the window overlay blocks movement, and the checklist mixes saved data with a five-minute clock. Image failures and malformed saves can prevent normal play.

### Steps and expected results

1. With fresh storage, earn reading and rest. Open the bedroom window activity, then try moving or changing rooms while the forest photo is visible.
   - The forest photo displays for two seconds after loading, then closes automatically. Movement/navigation are ignored while it is visible, page scrolling is restored afterward, and the golden-hour item counts once.
2. Visit the kitchen and choose “Enjoy the sunshine.” Repeat with a slow image response, then a failed image response in a separate run.
   - Both rooms show the same outside view and share one golden-hour item. A slow image gets its full two-second display after loading. A failed image must not trap the player indefinitely; record a defect if no dismissal or recovery is possible. The current source has an on-load timer but no image-error recovery.
3. Complete ivy care to reach 4/4, repeat a completed activity, and reload before expiry.
   - All four unique checks and the completion message appear, the count never exceeds 4/4, and the same progress returns after reload. The countdown continues toward the original reset time instead of restarting at five minutes.
4. Leave the page open through expiry, then repeat with the tab in the background past expiry and return. Reload once more after expiry.
   - Within the next timer tick or focus/visibility update, old checks clear to 0/4 and a valid new countdown appears. No negative time or stale completion banner remains. New activities can earn progress again. Repeat once across several missed five-minute cycles.
5. In separate isolated runs, prepare an expired save, malformed JSON, a legacy array containing duplicates/out-of-range values, and browser storage that rejects reads/writes. Reload each run.
   - Expired or malformed saves start a fresh playable cycle. Legacy data keeps only unique integer task IDs 0–3. Storage failure does not crash or block play; persistence is not expected when storage is unavailable. A valid save has the shape `{ done: [0, 2], resetAt: <future timestamp> }` under `caitlyn-home`.
6. Begin ivy care shortly before reset and let watering finish after the boundary.
   - Previous-cycle progress clears once. Watering completed in the new cycle counts once; stale callbacks do not restore the previous checklist. Confirm this boundary rule with the missing intent document if different behavior is desired.

### What could go wrong

- A forest image error leaves an undismissable overlay, locked movement, and disabled scrolling.
- Reload extends the cycle, expired storage resurrects checks, or background timer suspension delays the reset indefinitely.
- Duplicate or invalid saved task IDs inflate the count or crash rendering.
- Storage denial crashes initialization or prevents activities from working.
- Reset and activity-completion callbacks race at the cycle boundary.
- Help currently says “There's no timer” while the progress panel resets every five minutes; flag the conflicting explanation for clarification.


## Execution record — November 4, 2026

### Environment and limits

- The app was already listening on port 3000; no second app server was started.
- Used a real Chrome window and a dedicated “Midterm tests” tab, not headless. After initial input timeouts, keyboard activation worked; mouse clicks worked after the desktop viewport override. The test window/tab was explicitly brought to the front when the native Chrome controls became available. Earlier actions were in a real browser tab but were not guaranteed to be foreground throughout.
- Observations combined accessibility snapshots and rendered screenshots. Developer-console fixtures were entered through visible Chrome controls for storage and clock cases. Browser storage was shared with the original localhost tab during most of this run, so strict test isolation was not achieved. A brief 127.0.0.1 trial produced development-server origin errors and was abandoned; these were not classified as game defects.
- Chrome developer tools had an existing 342px device override. A 1440 × 1000 desktop override was exercised, but later opening developer tools restored its narrow device setting. Exact 390 × 844 and 360px runs remain incomplete.
- Browser control subsequently timed out repeatedly, including after resetting the connection and attempting a direct tab reconnection. This prevented the remaining interactions, controlled network failures, reruns, and browser-setting cleanup. No headless substitute was used.

### Test 1 results — partial pass

Passed observations:

- Reading began after walking to the chair and displayed the reading artwork. “All done” restored standing. Repeating through the furniture target at the same destination started immediately and kept progress at 1/4.
- Rest displayed the sleeping pose on the bed and added one item (2/4 total). “Wake up” restored standing. Repeating rest and pressing ArrowLeft cancelled the pose and resumed movement without another checklist item.
- The ivy sequence showed lowering, table watering, pickup, returning, and eventual standing with the plant on its shelf. The checklist advanced once to 3/4. The finish control was disabled during lifting/return phases.
- Clicking “Finish this little moment” during watering advanced to pickup with the return dialogue and disabled finish control, then completed the return sequence.
- Keyboard movement cancelled ivy care; choosing reading after selecting ivy while walking replaced the pending arrival. Changing rooms during table watering immediately restored the plant to its shelf and cleared the bedroom activity.

Still required:

- A fresh, isolated pre-watering cancellation run to prove the ivy item is not awarded after old timers would have finished. In this run, ivy was already checked during most interruption checks.
- Floor-click cancellation separately from keyboard movement, and a deliberately long observation of each interrupted sequence.
- Choice-card and furniture repetitions at exactly 390 × 844 and 360px. Initial narrow-screen reading/furniture activation worked, but that does not complete the planned mobile matrix.

### Test 2 results — partial pass

Passed observations:

- Bedroom-to-kitchen navigation completed both approach and reveal stages; the kitchen title, artwork, and choices appeared. During transition, sidebar room activation and a movement key did not queue a competing room change. Controls became usable afterward.
- Automatic stove cooking advanced to front-facing sandwich eating and then standing with the final dialogue. The self-care count remained 3/4 throughout the kitchen actions.
- “Ready to eat” advanced manually to eating; “Finish eating” cleared the action and restored standing.
- Rapid fridge → stove → fridge selection while walking ended at the fridge, with the fridge artwork, selected snack choice, and close control matching the latest choice.
- Closing the fridge restored standing and removed the open-fridge action. Sink use reached the washing state, and “Finish up” cleared it with the washing-complete dialogue.
- Previously completed checklist items survived entering the kitchen.

Still required:

- Cancel eating through both a new activity and a room change, then wait beyond the abandoned timer to check for stale effects.
- Exercise every return-navigation entry point and selecting the current room.
- Complete the reduced-motion round trip, mobile round trip, and resize-during-zoom variants. Reduced-motion emulation was selected in developer tools, but browser control stalled before the navigation assertions; this is not a pass.
- Full rapid-input matrix including actual floor clicks and attempted activity selection during transition.

### Test 3 results — partial pass

Passed observations:

- The kitchen sunshine activity returned to the kitchen with the golden-hour item checked and the total at 4/4. The completion message appeared.
- Reload before expiry preserved 4/4 and continued the existing countdown (observed 0:09 before reload and 0:06 afterward).
- Starting ivy near that deadline and allowing watering to finish across the boundary cleared old progress and left exactly the new cycle's ivy item (1/4), with a new 4:55 countdown.
- Malformed JSON (`{broken`) under `caitlyn-home` recovered on reload to a playable 0/4 state with a fresh countdown.
- A legacy array `[0,0,2,4,-1,1.5,"1",null]` restored exactly reading and rest (2/4); duplicates and invalid values were discarded.
- An expired object containing all four tasks recovered to 0/4 with a fresh countdown.
- With reading earned, a console clock fixture advanced page time by 16 minutes after switching away, then the tab was brought back. The visible count was 0/4 and the countdown was positive (3:35), demonstrating catch-up across multiple missed cycles. This used a controlled clock jump, not sixteen minutes of real background waiting. The original Date.now function was restored afterward and the test save was removed; the subsequent reload/cleanup was not fully verified because browser control stalled.

Still required:

- Observe the actual forest photo and its two-second visibility duration in both rooms, and confirm movement/navigation blocking and scroll restoration while the overlay is visible. The kitchen activity returned normally, but that alone does not prove every overlay assertion.
- Slow-image and failed-image fixtures. The missing onError recovery remains a source-level risk, not a reproduced failure in this run.
- Browser storage rejecting reads and writes, and continued play without persistence.
- Explicit reload after a completed expiry, and a completely isolated four-item/duplicate completion run.

### Failures, fixes, and reruns

- Confirmed game failures: none established by completed checks. Unfinished cases are not counted as passing.
- Test infrastructure failures: repeated mouse-input timeouts at the start; later developer-tools/browser snapshot timeouts; finally all browser reconnection attempts timed out. Keyboard activation and a desktop viewport change allowed testing to continue initially, but the final connection failure could not be recovered.
- App fixes: none. No app source, dependency, or configuration was changed. No bug-fix rerun can be claimed.
- The help text's “There's no timer” sentence conflicts with the implemented five-minute checklist reset. This remains a documentation issue identified in source review; no copy change was made in this incomplete run.
- Remaining work: resume the “Still required” items above in visible Chrome, reproduce any game failure before changing it, fix it, rerun the affected test, and replace this partial status only when all checks finish. Restore temporary viewport/reduced-motion settings when browser control is available.


## Rerunnable Playwright suite

The plan is implemented in `tests/browser/bedroom.spec.ts`, `tests/browser/kitchen.spec.ts`, and `tests/browser/progress.spec.ts` (29 independently isolated cases). Shared browser actions live in `tests/browser/helpers.ts`; `playwright.config.ts` runs one visible Chromium window at a time and starts the app on port 3000 if needed. Each test uses a fresh browser context, so saved-data fixtures do not touch your regular Chrome profile.

From the midterm repository:

```sh
npm install
npm run test:browser:setup   # once per computer: download Chromium
npm test                    # all 29 cases, visible browser
```

Run one group or inspect results:

```sh
npm run test:browser:bedroom
npm run test:browser:kitchen
npm run test:browser:progress
npm run test:browser:ui      # interactive runner
npm run test:browser:report  # HTML report from the last run
```

Pass `-- --grep "test title"` to a group command to run one case. Runs retain a trace, video, and screenshot for failures under `test-results/`; the HTML report is in `playwright-report/`. Both directories are ignored by Git. Important activity phases also attach scene screenshots to the report. These screenshots aid visual review; they are not approved pixel-comparison baselines.

Coverage mapping:

- Plan 1: reading/rest entry points, repeats at the same destination, floor/keyboard exits, all ivy phases, manual finish, three interruption variants, and 390px/360px layouts. Furniture-entry tests hide hint markers first so pointer input reaches furniture rather than the marker over its center.
- Plan 2: competing navigation input and every room-control entry point; automatic and manual cooking/eating; fridge/sink completion; pending-arrival and eating cancellations; both reduced-motion settings, mobile navigation, and resizing during zoom.
- Plan 3: both windows and scroll/input blocking; delayed and aborted forest responses; complete/duplicate/persisted progress; one and several elapsed reset cycles with tab background/return; malformed/expired/legacy data; denied storage reads/writes; ivy across expiry; and help-copy consistency.

Reset tests advance the browser's Date with Playwright's clock while letting animation timers run normally. Delayed/aborted image requests use Playwright routing; denied storage is installed before application hydration. No test reaches into React state or changes production source to simulate a failure. Cancellation tests deliberately wait beyond the abandoned timers.

API references: [Playwright configuration](https://playwright.dev/docs/test-configuration), [Playwright clock](https://playwright.dev/docs/clock).

## Automated suite verification

On November 4, 2026, `npm test` passed all 29 browser tests. The initial run exposed that invisible hint markers intercepted clicks on furniture and kitchen targets; the hidden markers now ignore pointer input, and the full suite passed on rerun. `npm run lint` and `npx tsc --noEmit` also passed.
