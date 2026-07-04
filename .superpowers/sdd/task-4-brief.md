### Task 4: Destination-and-Date Home Page

Own `data/cities.js`, `pages/home/index.js`, `pages/home/index.wxml`, `pages/home/index.wxss`, `pages/home/index.json`, `tests/cities.test.js`, and `.superpowers/sdd/task-4-report.md`.

Required data behavior:

- Add/export `searchCities(keyword)` from `data/cities.js`.
- Empty/whitespace query returns all cities; trim query; match Chinese city name case-insensitively where relevant.
- Tests must prove `searchCities('北')` includes 北京, whitespace returns all, and unmatched query returns `[]`.

Required page state:

- `isCityPickerOpen`, `cityKeyword`, `filteredCities`, `activeCity`, `startDate`, `endDate`, `futureRoutes`, `historyRoutes`, `draftRoute`.
- Initialize both dates to the current local calendar date in `YYYY-MM-DD` (not UTC conversion).
- On `onShow`, refresh saved routes and draft; split saved routes with `classifyRoute`; sort future ascending by startDate and history descending by endDate.

Required UI/interaction:

- Remove permanent city cards. Show one destination selector card/row opening a bottom modal.
- Modal has mask, search input, popular/all city rows, empty-result message, and close control. Mask closes without changing selection; content tap must not bubble to mask.
- Selecting a city updates activeCity and closes modal.
- Show native date pickers for start/end dates.
- “开始计划” requires city and valid `validateDateRange`. Toast exact validation errors with `icon: 'none'`.
- Normal navigation target: `/pages/plan-type/index?cityId=<encoded>&startDate=<encoded>&endDate=<encoded>`.
- If a draft exists when starting a new plan, show modal offering `继续编辑` and `放弃并新建`. Confirm continues to `/pages/adjust-route/index`; cancel clears draft then starts the new plan. Copy must clearly match button behavior.
- Show a “继续上次编辑” card whenever draft exists; tapping saves nothing and navigates to adjust-route.
- Render separate “未来计划” and “历史行程” sections. Route cards show city and date range; tap opens `/pages/route-detail/index?routeId=<encoded>`.
- Keep layout mobile-friendly and consistent with current warm green visual language; no external dependencies.

Testing/verification:

- Strict TDD for `searchCities`: write/run `node tests/cities.test.js` RED before implementation, then GREEN.
- Page event behavior is verified by syntax plus manual checklist later; keep handlers small and deterministic.
- Run `node tests/cities.test.js`, existing three tests, `node --check pages/home/index.js`, `node --check data/cities.js`.
- Do not modify app.json or create plan-type page yet. Do not commit.
- Write RED/GREEN evidence, changed files, self-review, concerns to `.superpowers/sdd/task-4-report.md`.
