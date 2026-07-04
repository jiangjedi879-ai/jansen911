# Task 2 Report

## Scope

- Task: Canonical itinerary model and migration
- Owned files only:
  - `utils/itinerary.js`
  - `utils/route-generator.js`
  - `tests/itinerary.test.js`
  - `.superpowers/sdd/task-2-report.md`

## TDD Log

### RED

Command:

```powershell
node tests/itinerary.test.js
```

Output:

```text
Error: Cannot find module '../utils/itinerary'
Require stack:
- C:\Users\JANSEN\Documents\路游书 小程序\.worktrees\codex\route-planner-mvp\tests\itinerary.test.js
Node.js v24.18.0
```

Result:

- Failed for the expected reason before production code existed.

### GREEN

Commands:

```powershell
node tests/itinerary.test.js
node tests/date-range.test.js
```

Outputs:

```text
itinerary tests passed
date-range tests passed
```

Result:

- Both required test commands passed after implementing the itinerary module and export change.

## Changed Files

- `utils/itinerary.js`
  - Added canonical itinerary draft creation, template generation, immutable plan operations, duplicate detection, counting, and legacy migration.
- `utils/route-generator.js`
  - Exported `groupByTimeSlot` and `sortSlotSpots` alongside existing behavior.
- `tests/itinerary.test.js`
  - Added fixture-driven coverage for custom drafts, all template types, duplicate detection across days, cross-day movement, remove/count, immutability, migration paths, and route-generator helper exports.
- `.superpowers/sdd/task-2-report.md`
  - Added this implementation report.

## Self-Review

- Confirmed `createDraft` builds one empty day per `buildDateList`.
- Confirmed template drafts use `city.scenicSpots`, enforce per-plan daily caps, and distribute selected spots across dates before slot grouping.
- Confirmed `addSpot`, `moveSpot`, and `removeSpot` return cloned route structures and do not mutate source inputs.
- Confirmed duplicate detection checks either identical `id` or matching `name` plus coordinates rounded to 5 decimals anywhere in the plan.
- Confirmed `migrateRoute` handles both legacy `route` and `groupedRoute` shapes and normalizes canonical routes without changing their plan content.
- Confirmed `route-generator.js` behavior stayed intact while exposing the extra helpers required by the brief.

## Concerns

- `generateTemplateDraft` uses deterministic heuristic ranking to satisfy the brief’s “favors” language, but the exact weighting policy is inferred because the brief does not define a stricter scoring formula.
- `git status` could not be used for a final repo summary because the worktree is blocked by Git safe-directory ownership checks in this sandbox:

```text
fatal: detected dubious ownership in repository at 'C:/Users/JANSEN/Documents/路游书 小程序/.worktrees/codex/route-planner-mvp'
```

## Review Changes

### RED 1: `createDraft` enforces 1-7 day ranges

Command:

```powershell
node tests/itinerary.test.js
```

Output:

```text
AssertionError [ERR_ASSERTION]: Missing expected exception.
    at Object.<anonymous> (C:\Users\JANSEN\Documents\路游书 小程序\.worktrees\codex\route-planner-mvp\tests\itinerary.test.js:161:8)
Node.js v24.18.0
```

Change:

- Added failing assertions for reversed ranges and 8-day ranges.
- Updated `createDraft` to call `validateDateRange` and throw `RangeError(result.error)` before building days.

### RED 2: `generateTemplateDraft` keeps `custom` empty

Command:

```powershell
node tests/itinerary.test.js
```

Output:

```text
AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

4 !== 0

    at Object.<anonymous> (C:\Users\JANSEN\Documents\路游书 小程序\.worktrees\codex\route-planner-mvp\tests\itinerary.test.js:245:8)
Node.js v24.18.0
```

Change:

- Added failing assertions that `planType: 'custom'` returns an empty canonical draft.
- Added failing assertions that unknown plan types normalize to empty `custom`.
- Updated `generateTemplateDraft` so only `intensive`, `relaxed`, and `premium` auto-populate spots.

### RED 3: migration normalizes canonical metadata

Command:

```powershell
node tests/itinerary.test.js
```

Output:

```text
AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

'string' !== 'number'

    at Object.<anonymous> (C:\Users\JANSEN\Documents\路游书 小程序\.worktrees\codex\route-planner-mvp\tests\itinerary.test.js:352:8)
Node.js v24.18.0
```

Change:

- Added failing assertions that migrated canonical output always has numeric `createdAt` and `updatedAt`.
- Added failing assertions that numeric timestamp inputs are preserved.
- Added failing assertions that migrated output always includes `id`, `cityId`, and `cityName` keys.
- Updated `migrateRoute` to normalize metadata shape and use one captured `Date.now()` fallback for missing or non-numeric timestamps.

### GREEN

Commands:

```powershell
node tests/itinerary.test.js
node tests/date-range.test.js
```

Outputs:

```text
itinerary tests passed
date-range tests passed
```

Behavior summary:

- `createDraft` now rejects invalid itinerary lengths at the model boundary.
- `generateTemplateDraft` now returns empty canonical drafts for `custom` and unknown plan types.
- `migrateRoute` now guarantees complete canonical metadata keys and numeric timestamps.
