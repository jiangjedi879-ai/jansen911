### Task 6: Unified Multi-Day Route Editor

Own `pages/adjust-route/index.js`, `pages/adjust-route/index.wxml`, `pages/adjust-route/index.wxss`, `pages/adjust-route/index.json`, `utils/map.js`, any new pure helper needed for this task such as `pages/adjust-route/model.js`, any new test file needed for strict TDD such as `tests/adjust-route.test.js`, and `.superpowers/sdd/task-6-report.md`.

Scene-setting:

- Task 5 already creates and saves only the canonical route shape:
  - `{ id, cityId, cityName, startDate, endDate, planType, days:[{ date, slots:{ morning, afternoon, evening } }], createdAt, updatedAt }`
- `utils/itinerary.js` already exports `moveSpot`, `addSpot`, `removeSpot`, `countSpots`, and `migrateRoute`.
- `utils/storage.js` already migrates saved routes/drafts on read and persists the draft.
- Current `pages/adjust-route/*` still uses legacy flat `orderedSpots` and is the known blocker from Task 5 review.

Required behavior:

- Replace flat page state with canonical `route`, `activeDayIndex`, and `activeDay`.
- `onShow` loads `getDraftRoute()`, selects the first day, and renders it. If no draft exists, show a modal and return home.
- Render one tab per trip day with date and `第 N 天`.
- For the active day render three sections: morning, afternoon, evening.
- Keep spot cards readable and compact, but every action must be date-aware.
- Replace local mutation logic with itinerary operations only:
  - up/down inside the same slot
  - delete
  - move to previous day
  - move to next day
  - change slot
- After every successful edit, save the canonical draft with `saveDraftRoute(route)` and refresh `activeDay`.
- Previous/next-day actions must be disabled or no-op at boundaries.
- Add map POI flow:
  - use `choosePoi()`
  - if chooseLocation is cancelled, do nothing
  - after a POI is returned, show an action sheet for every trip date
  - suggest a slot from category or available POI metadata when possible, otherwise use the least populated slot on the chosen day
  - add the spot with `addSpot`
  - if duplicate, show exact toast `该地点已在行程中`
  - if action sheet is cancelled, do nothing
- Before opening route detail:
  - `countSpots(route) < 2` shows exact toast `请至少添加 2 个地点`
  - otherwise save the draft and navigate to `/pages/route-detail/index`
- This task must remove the old dead-end where custom or low-template plans arrive at an editor that cannot add/use canonical multi-day data.

Implementation guidance:

- Follow strict TDD. Write the new failing tests first and record the red failure in the report.
- Prefer a pure helper module for editor logic if it makes TDD practical. Good candidates:
  - slot suggestion from POI/category
  - least-populated-slot selection
  - building action-sheet labels
  - resolving move targets for previous/next day
- If you add a helper module, keep the page thin and event-oriented.
- Update `utils/map.js` so `choosePoi()` treats user cancellation as a non-error signal that the page can safely ignore.
- Do not reintroduce legacy compatibility fields like `selectedSpots`, `orderedSpots`, `segments`, or `groupedRoute`.
- Do not modify `pages/route-detail/*` in this task.
- Do not create a git commit; repository history is unavailable here.

Verification:

- Run the new test file you add for this task.
- Run `node tests/itinerary.test.js`.
- Run `node tests/plan-type.test.js` to ensure the Task 5 entry still works with the new editor.
- Run `node --check pages/adjust-route/index.js`.
- Run `node --check utils/map.js`.
- If you add `pages/adjust-route/model.js`, also run `node --check` on it.

Report requirements:

- Summarize exactly what changed.
- Include RED evidence from the first failing test run.
- Include GREEN evidence from passing test runs.
- List every file changed.
- Call out any remaining concerns clearly.
