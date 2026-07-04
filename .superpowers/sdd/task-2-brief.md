### Task 2: Canonical Itinerary Model and Migration

Own `utils/itinerary.js`, `utils/route-generator.js`, `tests/itinerary.test.js`, and `.superpowers/sdd/task-2-report.md`. Use strict TDD and do not touch other files.

Required exports from `utils/itinerary.js`:

- `createDraft({ city, startDate, endDate, planType })`
- `generateTemplateDraft({ city, startDate, endDate, planType })`
- `moveSpot(route, { spotId, fromDate, fromSlot, toDate, toSlot, toIndex })`
- `addSpot(route, { spot, date, slot }) -> { route, added }`
- `removeSpot(route, spotId)`
- `countSpots(route)`
- `migrateRoute(route, fallbackDate?)`

Canonical shape: `{ id, cityId, cityName, startDate, endDate, planType, days: [{ date, slots: { morning: [], afternoon: [], evening: [] } }], createdAt, updatedAt }`.

Required behavior:

- `createDraft` makes one empty day per `buildDateList` result.
- `generateTemplateDraft` supports `intensive`, `relaxed`, `premium`; limits are respectively 5, 3, 4 spots per day. It must produce at least two spots when enough city spots exist, distribute spots across dates, then group by recommended time slot.
- Use `city.scenicSpots` as the current city collection (not `city.spots`).
- `intensive` favors popularity/landmarks; `relaxed` favors balanced leisure categories; `premium` favors food/experience categories, with deterministic fallback to available spots.
- Operations are immutable: clone affected route/day/slot arrays.
- Duplicate detection matches `id`, or both `name` and coordinates rounded to 5 decimals, across the whole plan.
- `moveSpot` supports cross-day and cross-slot movement; invalid source returns an unchanged clone.
- `removeSpot` removes a spot anywhere in the plan; `countSpots` counts all slots/days.
- `migrateRoute` returns canonical routes unchanged except safe normalization. Convert old `{ route: { morning, afternoon, evening } }` or old `groupedRoute` into `days[0].slots`; use `fallbackDate` for missing dates and `custom` for missing plan type.
- Modify `utils/route-generator.js` to export existing `groupByTimeSlot`, `sortSlotSpots`, and `recalculateSegments` without changing existing behavior.

Tests must cover: two-day empty custom draft; all three templates; add + duplicate across another day; cross-day move; remove/count; input immutability; migration from both `route` and `groupedRoute`; exported route-generator helpers. Use a fixture city with at least nine `scenicSpots`.

Run RED before creating production code, then GREEN with `node tests/itinerary.test.js`; also run `node tests/date-range.test.js`. Do not commit because Git identity/initial commit are unavailable. Write commands, outputs, changed files, self-review, and concerns to `.superpowers/sdd/task-2-report.md`. Return only status, one-line tests, concerns.
