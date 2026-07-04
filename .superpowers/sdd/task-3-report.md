# Task 3 Report

## Scope

Implemented Task 3 in `utils/storage.js` and added/updated `tests/storage.test.js` to cover storage upsert, migration, draft recovery, and cleanup.

## RED Evidence

Command:

```bash
node tests/storage.test.js
```

Observed failure before implementation:

```text
TypeError: Cannot read properties of undefined (reading '0')
    at Object.<anonymous> (.../tests/storage.test.js:104:38)
```

Meaning: the current storage stub returned raw legacy saved-route records instead of migrating them into the canonical `days` shape.

## GREEN Evidence

Commands run after implementation:

```bash
node tests/storage.test.js
node tests/date-range.test.js
node tests/itinerary.test.js
```

Result: all three commands exited `0` and printed:

- `storage tests passed`
- `date-range tests passed`
- `itinerary tests passed`

## Files

- Modified `utils/storage.js`
- Added `tests/storage.test.js`
- Added this report at `.superpowers/sdd/task-3-report.md`

## Self-Review

- `getSavedRoutes()` now migrates every record on read and uses a local calendar fallback date.
- `saveRoute()` now returns the canonical saved route, generates an ID only when needed, preserves a numeric `createdAt`, refreshes `updatedAt`, replaces matching IDs in place, prepends new routes, and clears the draft after a successful save.
- `saveDraftRoute()`, `getDraftRoute()`, and `clearDraftRoute()` now support resumable drafts, with `getDraftRoute()` also migrating stored data.

## Concerns

- `saveRoute()` preserves only finite numeric `createdAt` values; ISO string timestamps are normalized to the current save time. That matches the current storage contract, but any page still writing string timestamps should be aligned with this behavior later if needed.
- Read-time migration means saved routes are normalized in memory on each read, which is fine for the MVP but should be kept in mind if the stored list grows significantly.

## Review Fix Evidence

This review pass added explicit regression coverage for two behaviors that were already correct in production:

- `clearDraftRoute()` calling `wx.removeStorageSync('draft-route')` exactly.
- Updating an existing saved route at index 1 keeps that route in place and preserves the route at index 0.

The earlier RED in this task was still the legacy-migration failure from the original Task 3 run. The review fix did not fabricate a new RED; it expanded the test surface around the already-correct upsert and draft-clear behavior.

Commands run after the review fix:

```bash
node tests/storage.test.js
node tests/date-range.test.js
node tests/itinerary.test.js
```

Observed output:

```text
storage tests passed
date-range tests passed
itinerary tests passed
```
