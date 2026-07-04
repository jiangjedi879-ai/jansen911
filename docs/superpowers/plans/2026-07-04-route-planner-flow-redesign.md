# Multi-Day Planning Flow Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rework the mini program into a destination-and-date-first flow with four plan types, editable 1-7 day itineraries, and saved future plans that can be reopened and updated.

**Architecture:** Keep the native WeChat Mini Program structure and local storage. Add pure date, itinerary, and migration modules that can be tested with Node; pages consume those modules and keep drafts in one canonical multi-day route shape. Retire the separate select/generate steps from navigation while preserving map POI selection and route-detail behavior.

**Tech Stack:** Native WeChat Mini Program (`WXML`, `WXSS`, CommonJS JavaScript), WeChat storage and map APIs, Node.js assertions for pure-logic tests.

## Global Constraints

- Support trips from 1 through 7 calendar days inclusive.
- Keep four plan types: `intensive`, `relaxed`, `premium`, and `custom`.
- Template output is only an initial recommendation and must not overwrite manual edits.
- A route requires at least 2 places before opening route detail.
- Existing single-day saved routes must remain readable.
- Saving an existing route updates it by `id` instead of creating a duplicate.
- Do not add accounts, cloud sync, booking, live traffic, multi-city trips, comments, or share-poster generation.

---

## File Structure

- Create `utils/date-range.js`: parse dates, validate 1-7 day ranges, and build day records.
- Create `utils/itinerary.js`: create template/custom drafts, move places, detect duplicates, and migrate old routes.
- Modify `utils/route-generator.js`: expose reusable distance/slot functions for multi-day generation.
- Modify `utils/storage.js`: upsert saved routes and manage resumable drafts.
- Create `tests/date-range.test.js`, `tests/itinerary.test.js`, `tests/storage.test.js`: executable Node tests with mocked `wx` storage.
- Modify `data/cities.js`: expose city search and template-ready city data.
- Modify `pages/home/*`: destination modal, date range, future/history lists, draft warning.
- Create `pages/plan-type/*`: four plan-type choices and draft creation.
- Modify `pages/adjust-route/*`: unified multi-day editor with map add and cross-day movement.
- Modify `pages/route-detail/*`: multi-day display, update save, edit resume, and map navigation.
- Modify `app.json`: register the new page and remove obsolete select/generate pages from the active flow.
- Modify `docs/manual-test-checklist.md`: document complete regression steps.

### Task 1: Date Range Domain

**Files:**
- Create: `utils/date-range.js`
- Create: `tests/date-range.test.js`

**Interfaces:**
- Produces: `validateDateRange(startDate, endDate, today?) -> { valid, days, error }`
- Produces: `buildDateList(startDate, endDate) -> string[]`
- Produces: `classifyRoute(route, today?) -> 'future' | 'history'`

- [ ] **Step 1: Write failing date-domain tests**

```js
const assert = require('node:assert/strict')
const { validateDateRange, buildDateList, classifyRoute } = require('../utils/date-range')

assert.deepEqual(buildDateList('2026-07-10', '2026-07-12'), [
  '2026-07-10', '2026-07-11', '2026-07-12'
])
assert.equal(validateDateRange('2026-07-10', '2026-07-16').valid, true)
assert.equal(validateDateRange('2026-07-10', '2026-07-17').error, '当前最多支持 7 天行程')
assert.equal(validateDateRange('2026-07-12', '2026-07-10').error, '结束日期不能早于开始日期')
assert.equal(classifyRoute({ endDate: '2026-07-03' }, '2026-07-04'), 'history')
assert.equal(classifyRoute({ endDate: '2026-07-04' }, '2026-07-04'), 'future')
console.log('date-range tests passed')
```

- [ ] **Step 2: Run the test and confirm the module is missing**

Run: `node tests/date-range.test.js`

Expected: FAIL with `Cannot find module '../utils/date-range'`.

- [ ] **Step 3: Implement date parsing without timezone drift**

Implement `utils/date-range.js` with local calendar arithmetic: split `YYYY-MM-DD`, create `new Date(year, month - 1, day)`, increment via `setDate(getDate() + 1)`, and format with zero-padded month/day. `validateDateRange` must return exact Chinese error strings from Step 1 and a day count for valid ranges.

- [ ] **Step 4: Run the date tests**

Run: `node tests/date-range.test.js`

Expected: `date-range tests passed`.

- [ ] **Step 5: Commit the date domain**

```bash
git add utils/date-range.js tests/date-range.test.js
git commit -m "feat: add multi-day date range domain"
```

### Task 2: Canonical Itinerary Model and Migration

**Files:**
- Create: `utils/itinerary.js`
- Modify: `utils/route-generator.js`
- Create: `tests/itinerary.test.js`

**Interfaces:**
- Consumes: `buildDateList(startDate, endDate)` from Task 1.
- Produces: `createDraft({ city, startDate, endDate, planType }) -> RouteDraft`
- Produces: `generateTemplateDraft({ city, startDate, endDate, planType }) -> RouteDraft`
- Produces: `moveSpot(route, { spotId, fromDate, fromSlot, toDate, toSlot, toIndex }) -> RouteDraft`
- Produces: `addSpot(route, { spot, date, slot }) -> { route, added }`
- Produces: `removeSpot(route, spotId) -> RouteDraft`
- Produces: `countSpots(route) -> number`
- Produces: `migrateRoute(route, fallbackDate?) -> RouteDraft`

- [ ] **Step 1: Write model tests for all four plan types**

Create fixtures with a city containing at least nine spots and assert:

```js
const assert = require('node:assert/strict')
const {
  createDraft, generateTemplateDraft, addSpot, moveSpot,
  countSpots, migrateRoute
} = require('../utils/itinerary')

const custom = createDraft({ city, startDate: '2026-07-10', endDate: '2026-07-11', planType: 'custom' })
assert.equal(custom.days.length, 2)
assert.equal(countSpots(custom), 0)

for (const planType of ['intensive', 'relaxed', 'premium']) {
  const route = generateTemplateDraft({ city, startDate: '2026-07-10', endDate: '2026-07-11', planType })
  assert.equal(route.days.length, 2)
  assert.ok(countSpots(route) >= 2)
}

const firstAdd = addSpot(custom, { spot: city.spots[0], date: '2026-07-10', slot: 'morning' })
const duplicate = addSpot(firstAdd.route, { spot: city.spots[0], date: '2026-07-11', slot: 'afternoon' })
assert.equal(firstAdd.added, true)
assert.equal(duplicate.added, false)

const moved = moveSpot(firstAdd.route, {
  spotId: city.spots[0].id, fromDate: '2026-07-10', fromSlot: 'morning',
  toDate: '2026-07-11', toSlot: 'evening', toIndex: 0
})
assert.equal(moved.days[1].slots.evening[0].id, city.spots[0].id)

const migrated = migrateRoute({ id: 'old', cityId: 'beijing', route: { morning: [city.spots[0]], afternoon: [], evening: [] } }, '2026-07-04')
assert.equal(migrated.startDate, '2026-07-04')
assert.equal(migrated.planType, 'custom')
assert.equal(migrated.days[0].slots.morning.length, 1)
console.log('itinerary tests passed')
```

- [ ] **Step 2: Run the itinerary test and confirm failure**

Run: `node tests/itinerary.test.js`

Expected: FAIL because `utils/itinerary.js` does not exist.

- [ ] **Step 3: Implement immutable itinerary operations**

Use `days[].slots.morning|afternoon|evening` as the only editable shape. Clone affected arrays before changes. Detect duplicates by matching `id`, or by matching both `name` and rounded coordinates. Export `groupByTimeSlot`, `sortSlotSpots`, and `recalculateSegments` from `utils/route-generator.js` so template generation can reuse them.

- [ ] **Step 4: Implement deterministic template generation**

Use plan limits of 5 spots/day for `intensive`, 3 spots/day for `relaxed`, and 4 spots/day for `premium`. Prefer high-popularity landmarks for `intensive`, balanced leisure categories for `relaxed`, and food/experience categories for `premium`; fall back to available spots. Distribute nearby candidates round-robin across dates, then group by recommended slot.

- [ ] **Step 5: Run pure model tests**

Run: `node tests/date-range.test.js` and `node tests/itinerary.test.js`.

Expected: both print their `tests passed` messages.

- [ ] **Step 6: Commit the canonical model**

```bash
git add utils/itinerary.js utils/route-generator.js tests/itinerary.test.js
git commit -m "feat: add canonical multi-day itinerary model"
```

### Task 3: Storage Upsert and Draft Recovery

**Files:**
- Modify: `utils/storage.js`
- Create: `tests/storage.test.js`

**Interfaces:**
- Consumes: `migrateRoute(route, fallbackDate)` from Task 2.
- Produces: `saveRoute(route) -> RouteDraft` with stable `id` and timestamps.
- Produces: `getSavedRoutes() -> RouteDraft[]` migrated on read.
- Produces: `clearDraftRoute() -> void`.
- Preserves: `saveDraftRoute`, `getDraftRoute`, `getSavedRouteById`.

- [ ] **Step 1: Write storage tests with an in-memory `wx` mock**

```js
const assert = require('node:assert/strict')
const memory = {}
global.wx = {
  getStorageSync: (key) => memory[key],
  setStorageSync: (key, value) => { memory[key] = value },
  removeStorageSync: (key) => { delete memory[key] }
}
const storage = require('../utils/storage')

const created = storage.saveRoute(sampleRoute)
const updated = storage.saveRoute({ ...created, cityName: '新北京' })
assert.equal(storage.getSavedRoutes().length, 1)
assert.equal(updated.id, created.id)
assert.equal(storage.getSavedRouteById(created.id).cityName, '新北京')
storage.saveDraftRoute(sampleRoute)
storage.clearDraftRoute()
assert.equal(storage.getDraftRoute(), null)
console.log('storage tests passed')
```

- [ ] **Step 2: Run the storage test and confirm upsert failure**

Run: `node tests/storage.test.js`

Expected: FAIL because the current implementation prepends duplicate records and lacks `clearDraftRoute`.

- [ ] **Step 3: Implement stable IDs, timestamps, migration, and upsert**

Generate an ID only if absent. Preserve `createdAt`, set `updatedAt` on every save, replace a matching ID in place, and prepend only new routes. Migrate routes returned by reads. Remove the draft after successful save.

- [ ] **Step 4: Run all domain tests**

Run: `node tests/date-range.test.js`, `node tests/itinerary.test.js`, and `node tests/storage.test.js`.

Expected: all three pass.

- [ ] **Step 5: Commit storage behavior**

```bash
git add utils/storage.js tests/storage.test.js
git commit -m "feat: upsert saved routes and recover drafts"
```

### Task 4: Destination-and-Date Home Page

**Files:**
- Modify: `data/cities.js`
- Modify: `pages/home/index.js`
- Modify: `pages/home/index.wxml`
- Modify: `pages/home/index.wxss`
- Modify: `pages/home/index.json`

**Interfaces:**
- Consumes: `validateDateRange`, `classifyRoute`, `getSavedRoutes`, and `getDraftRoute`.
- Produces navigation query: `/pages/plan-type/index?cityId=<id>&startDate=<date>&endDate=<date>`.

- [ ] **Step 1: Add city search as pure data behavior**

Add `searchCities(keyword)` to `data/cities.js`; trim and lowercase the query, return all cities for an empty query, and match city name. Extend `tests/itinerary.test.js` with assertions that `searchCities('北')` includes Beijing and `searchCities('不存在')` returns an empty array.

- [ ] **Step 2: Run the test to verify city search is missing**

Run: `node tests/itinerary.test.js`

Expected: FAIL because `searchCities` is not exported.

- [ ] **Step 3: Implement city search and rerun the test**

Run: `node tests/itinerary.test.js`

Expected: `itinerary tests passed`.

- [ ] **Step 4: Replace permanent city cards with a bottom modal**

The page state must include `isCityPickerOpen`, `cityKeyword`, `filteredCities`, `activeCity`, `startDate`, `endDate`, `futureRoutes`, and `historyRoutes`. Bind a city trigger, modal mask, search input, city result rows, and close action. Prevent mask taps from selecting a city.

- [ ] **Step 5: Add start/end date pickers and validation**

Use native `<picker mode="date">`. On “开始计划”, call `validateDateRange`; show `wx.showToast({ title: error, icon: 'none' })` on failure and navigate only when valid.

- [ ] **Step 6: Split saved plans and protect unfinished drafts**

On `onShow`, classify saved routes into future/history. If a draft exists, show a compact “继续上次编辑” card. Starting a new plan while a draft exists must use `wx.showModal` with “继续编辑” and “放弃并新建”; only the destructive choice clears the draft.

- [ ] **Step 7: Run page syntax checks**

Run: `node --check pages/home/index.js` and `node --check data/cities.js`.

Expected: both exit with code 0.

- [ ] **Step 8: Commit the new home flow**

```bash
git add data/cities.js pages/home
git commit -m "feat: add destination and date first home flow"
```

### Task 5: Plan Type Page and Route Entry

**Files:**
- Create: `pages/plan-type/index.js`
- Create: `pages/plan-type/index.wxml`
- Create: `pages/plan-type/index.wxss`
- Create: `pages/plan-type/index.json`
- Modify: `app.json`

**Interfaces:**
- Consumes: `getCityById`, `createDraft`, `generateTemplateDraft`, and `saveDraftRoute`.
- Produces: canonical draft followed by navigation to `/pages/adjust-route/index`.

- [ ] **Step 1: Register and scaffold the plan-type page**

Register `pages/plan-type/index` after home and before adjust-route. Remove `pages/select-spots/index` and `pages/generate-route/index` from `app.json` active pages, but do not delete their files in this task.

- [ ] **Step 2: Render the four explicit choices**

Use a `planTypes` data array with exact IDs and labels: `intensive/特种兵`, `relaxed/轻松游`, `premium/品质游`, `custom/自定义路线`. Each card includes a one-line explanation and `data-plan-type`.

- [ ] **Step 3: Create the correct draft on selection**

Read `cityId`, `startDate`, and `endDate` in `onLoad`. Use `createDraft` for `custom`, otherwise `generateTemplateDraft`. Save the result before redirecting. If the city is missing, show a modal and navigate back.

- [ ] **Step 4: Handle cities without template spots**

If template generation yields fewer than two spots, retain the generated draft, show “该城市推荐地点较少，请通过地图补充地点”, and continue to the editor.

- [ ] **Step 5: Check page JavaScript and configuration**

Run: `node --check pages/plan-type/index.js` and `node -e "JSON.parse(require('fs').readFileSync('app.json','utf8')); console.log('app json valid')"`.

Expected: syntax succeeds and prints `app json valid`.

- [ ] **Step 6: Commit the plan-type entry**

```bash
git add app.json pages/plan-type
git commit -m "feat: add itinerary plan type selection"
```

### Task 6: Unified Multi-Day Route Editor

**Files:**
- Modify: `pages/adjust-route/index.js`
- Modify: `pages/adjust-route/index.wxml`
- Modify: `pages/adjust-route/index.wxss`
- Modify: `pages/adjust-route/index.json`
- Modify: `utils/map.js`

**Interfaces:**
- Consumes: canonical draft and itinerary operations from Tasks 2-3.
- Consumes: `choosePoi() -> Promise<Spot>` from existing map utility.
- Produces: updated draft for route detail.

- [ ] **Step 1: Load one canonical draft and expose the selected day**

Replace the flat route state with `route`, `activeDayIndex`, and `activeDay`. On `onShow`, load the draft and set the first day active. If no draft exists, show a modal and return home.

- [ ] **Step 2: Render day tabs and three time slots**

Render one tab per `route.days`, with date and “第 N 天”. For the active day, render morning, afternoon, and evening sections. Keep existing spot-card visual language while adding date-aware data attributes.

- [ ] **Step 3: Replace local array mutations with itinerary operations**

Implement handlers for up, down, delete, previous day, next day, and slot change. Every successful action must call `saveDraftRoute(route)` and update the selected-day state. Disable previous/next-day controls at trip boundaries.

- [ ] **Step 4: Add map POI to a chosen day and suggested slot**

After `choosePoi`, show an action sheet listing each trip date. Suggest a slot based on category when available, otherwise choose the least populated slot. Call `addSpot`; if `added` is false, show “该地点已在行程中”. A cancelled map or action sheet must leave the draft unchanged.

- [ ] **Step 5: Validate before route detail**

Use `countSpots(route)`. Fewer than two spots shows “请至少添加 2 个地点”; otherwise save the draft and navigate to route detail without creating a saved route yet.

- [ ] **Step 6: Check editor syntax and domain regression**

Run: `node --check pages/adjust-route/index.js`, `node --check utils/map.js`, and `node tests/itinerary.test.js`.

Expected: syntax exits 0 and itinerary tests pass.

- [ ] **Step 7: Commit the unified editor**

```bash
git add pages/adjust-route utils/map.js
git commit -m "feat: add unified multi-day itinerary editor"
```

### Task 7: Multi-Day Detail, Update Save, and Regression Checklist

**Files:**
- Modify: `pages/route-detail/index.js`
- Modify: `pages/route-detail/index.wxml`
- Modify: `pages/route-detail/index.wxss`
- Modify: `docs/manual-test-checklist.md`
- Modify: `README.md`

**Interfaces:**
- Consumes: `getSavedRouteById`, `getDraftRoute`, `saveRoute`, `saveDraftRoute`, and `openSpotInMap`.
- Produces: saved canonical route records and editable drafts.

- [ ] **Step 1: Load either a saved route or the current draft**

If `routeId` exists, load by ID and mark `isSavedView`. Otherwise load the draft. Render a clear empty-state modal and return home if neither exists.

- [ ] **Step 2: Render all days and route segments**

Show city, date range, plan-type label, and one section per date. Inside each date, show morning, afternoon, and evening places. Keep “查看地图” on every place. Compute segment text per slot using `recalculateSegments` without changing user order.

- [ ] **Step 3: Save by upsert and continue editing**

`handleSaveRoute` calls storage `saveRoute`, updates local state with the returned route, and sets saved view. `handleEditRoute` saves the current route as draft and navigates to adjust-route. Re-saving must retain the same ID and update the existing home card.

- [ ] **Step 4: Update manual test documentation**

Document exact checks for city search, date validation, all four plan types, 1-day and 7-day routes, map cancellation, duplicate POI, cross-day movement, future/history classification, update save, draft recovery, and opening a legacy single-day record.

- [ ] **Step 5: Run complete automated verification**

Run:

```powershell
node tests/date-range.test.js
node tests/itinerary.test.js
node tests/storage.test.js
Get-ChildItem -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName }
node -e "JSON.parse(require('fs').readFileSync('app.json','utf8')); console.log('app json valid')"
git diff --check
```

Expected: all tests pass, all JavaScript syntax checks exit 0, JSON is valid, and `git diff --check` has no output.

- [ ] **Step 6: Perform WeChat DevTools smoke test**

Follow `docs/manual-test-checklist.md` from a clean storage state. Confirm map selection on a real DevTools session because `wx.chooseLocation` cannot be exercised by Node tests.

- [ ] **Step 7: Commit the completed flow**

```bash
git add pages/route-detail docs/manual-test-checklist.md README.md
git commit -m "feat: complete multi-day planning flow"
```

