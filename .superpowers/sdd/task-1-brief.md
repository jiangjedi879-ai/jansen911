### Task 1: Date Range Domain

Create `utils/date-range.js` and `tests/date-range.test.js` using strict TDD.

Required exports:

- `validateDateRange(startDate, endDate, today?) -> { valid, days, error }`
- `buildDateList(startDate, endDate) -> string[]`
- `classifyRoute(route, today?) -> 'future' | 'history'`

Required assertions:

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

Implementation requirements:

- First write the test and run `node tests/date-range.test.js`; confirm it fails because the module is missing.
- Use local calendar arithmetic with `new Date(year, month - 1, day)` to avoid timezone drift.
- Increment dates with `setDate(getDate() + 1)` and format as zero-padded `YYYY-MM-DD`.
- A valid inclusive range is 1 through 7 days.
- Return the exact Chinese error messages in the assertions.
- Run the test again and confirm `date-range tests passed`.
- Do not commit because this repository has no configured Git identity and no initial commit.
- Self-review changed files for correctness and scope.

Write the full report to `.superpowers/sdd/task-1-report.md`. Include RED command/output, GREEN command/output, changed files, self-review, and concerns. Return only status, one-line test summary, and concerns.
