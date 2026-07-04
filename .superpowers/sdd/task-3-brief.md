### Task 3: Storage Upsert and Draft Recovery

Own `utils/storage.js`, `tests/storage.test.js`, and `.superpowers/sdd/task-3-report.md`. Use strict TDD.

Required behavior:

- Keep keys `saved-routes` and `draft-route`.
- `getSavedRoutes()` returns an array and migrates every record through `migrateRoute(record, fallbackDate)`.
- `getSavedRouteById(id)` reads migrated routes and returns match or `null`.
- `saveRoute(route)` returns the canonical saved route. Generate an ID only when missing, preserve valid `createdAt`, and always refresh `updatedAt`.
- Saving a route with an existing ID replaces that record without changing list position or creating duplicates. A new route is prepended.
- `saveDraftRoute(route)` stores the draft.
- `getDraftRoute()` returns a migrated draft or `null`.
- `clearDraftRoute()` calls `wx.removeStorageSync`.
- After a successful `saveRoute`, clear the draft.
- Use a local date formatter for the migration fallback date; do not rely on UTC `toISOString()`.
- Handle missing storage values as empty array/null. Do not silently swallow storage exceptions.

Tests must install an in-memory `global.wx` before requiring storage. Cover: first save creates ID/timestamps; second save with same ID updates one record; new second route prepends; createdAt preserved and updatedAt refreshed; get by ID; save/get/clear draft; saved legacy route migrates; empty storage. Control `Date.now` in tests where timestamp ordering matters and restore it afterward.

RED: first create/run `node tests/storage.test.js` against current storage and confirm failure for duplicate upsert or missing clear function. GREEN: run `node tests/storage.test.js`, `node tests/itinerary.test.js`, `node tests/date-range.test.js`. Do not commit. Record exact RED/GREEN evidence, files, self-review, concerns in `.superpowers/sdd/task-3-report.md`.
