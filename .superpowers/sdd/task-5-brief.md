### Task 5: Plan Type Page and Route Entry

Own `pages/plan-type/index.js`, `index.wxml`, `index.wxss`, `index.json`, `app.json`, `tests/plan-type.test.js`, and `.superpowers/sdd/task-5-report.md`.

Required page:

- Register `pages/plan-type/index` after home and before adjust-route in `app.json`.
- Remove `pages/select-spots/index` and `pages/generate-route/index` from active `app.json` pages, but do not delete files.
- Four cards with exact IDs/labels: `intensive/特种兵`, `relaxed/轻松游`, `premium/品质游`, `custom/自定义路线`.
- Supporting descriptions: intensive = 景点更多、节奏紧凑; relaxed = 少赶路，预留休息和用餐; premium = 优先特色体验与舒适节奏; custom = 从空白行程开始，自行添加地点.
- `onLoad(query)` decode/validate `cityId`, `startDate`, `endDate`; resolve city with `getCityById`; expose city/date summary.
- Missing city or invalid date shows `wx.showModal` with no cancel and then `wx.navigateBack`.
- Card tap reads `data-plan-type`. `custom` calls `createDraft`; other three call `generateTemplateDraft`.
- Save result with `saveDraftRoute`, then `wx.redirectTo({ url: '/pages/adjust-route/index' })`.
- If a non-custom generated draft has fewer than 2 spots, still save/continue but show toast exact text `该城市推荐地点较少，请通过地图补充地点` with `icon: 'none'` before redirect.
- Prevent double taps with `isCreating`; always reset it if generation throws. On generation error show toast `创建计划失败，请重试` and do not navigate.
- Mobile-friendly visual treatment consistent with green/cream home page; make four types visually distinct without external assets.

Testability:

- Export pure `PLAN_TYPES` and `createRouteForPlan({ city, startDate, endDate, planType })` from a new `pages/plan-type/model.js` instead of exporting from Page file. Add this file to ownership.
- Strict TDD in `tests/plan-type.test.js`: exact IDs/labels, custom produces 0 spots, each template produces >=2 with fixture city, unknown type throws.
- Page consumes this model; do not duplicate type metadata.

Verification: run new test plus all existing tests; `node --check pages/plan-type/index.js`, `node --check pages/plan-type/model.js`; parse app.json. Do not commit. Report RED/GREEN evidence and concerns.
