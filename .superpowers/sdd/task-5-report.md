# Task 5 Report

## Status

- Completed without creating a commit.
- Added the new `pages/plan-type` entry flow and registered it in `app.json`.
- Preserved legacy `pages/select-spots` and `pages/generate-route` files while removing them from active routing.

## RED Evidence

- Added `tests/plan-type.test.js` before production code.
- First run failed as expected because `../pages/plan-type/model` did not exist.

```text
Error: Cannot find module '../pages/plan-type/model'
```

## GREEN Evidence

- Added `pages/plan-type/model.js` with pure `PLAN_TYPES` metadata and `createRouteForPlan({ city, startDate, endDate, planType })`.
- Implemented `pages/plan-type/index.js`, `index.wxml`, `index.wxss`, and `index.json`.
- Re-ran the new test successfully:

```text
plan-type tests passed
```

## Canonical Data Fix

### Additional RED Evidence

- Added a stricter `tests/plan-type.test.js` assertion against a page save helper.
- First run failed because `createDraftForSave` was not exposed from `pages/plan-type/index.js`.

```text
TypeError: createDraftForSave is not a function
```

### Additional GREEN Evidence

- Added pure `createDraftForSave(route)` in `pages/plan-type/index.js`.
- Updated the plan-type page to save only the canonical route returned by `createRouteForPlan(...)`.
- Removed Task 5 ownership of flattened compatibility fields such as `selectedSpots`, `orderedSpots`, and `segments`.
- Re-ran `node tests/plan-type.test.js` successfully after the change.

## Verification

- `node tests/plan-type.test.js`
- `node tests/cities.test.js`
- `node tests/date-range.test.js`
- `node tests/itinerary.test.js`
- `node tests/storage.test.js`
- `node --check pages/plan-type/index.js`
- `node --check pages/plan-type/model.js`
- `node -e "JSON.parse(require('fs').readFileSync('app.json','utf8')); console.log('app json valid')"`

Observed outputs:

```text
cities tests passed
date-range tests passed
itinerary tests passed
storage tests passed
plan-type tests passed
app json valid
```

## Concerns

- `adjust-route` and `route-detail` still consume legacy flattened fields instead of only the canonical `days` structure. This fix intentionally does not modify those pages; that dead-end remains an explicit dependency on Task 6 and should be re-reviewed after Task 6 lands.
