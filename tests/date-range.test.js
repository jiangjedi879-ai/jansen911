const assert = require('node:assert/strict')
const {
  validateDateRange,
  buildDateList,
  classifyRoute
} = require('../utils/date-range')

function formatLocalDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getLocalYesterday() {
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  return formatLocalDate(yesterday)
}

assert.deepEqual(buildDateList('2026-07-10', '2026-07-12'), [
  '2026-07-10',
  '2026-07-11',
  '2026-07-12'
])
assert.equal(validateDateRange('2026-07-10', '2026-07-16').valid, true)
assert.equal(
  validateDateRange('2026-07-01', '2026-07-02', '2026-07-04').valid,
  true
)
assert.equal(
  validateDateRange('2026-07-10', '2026-07-17').error,
  '当前最多支持 7 天行程'
)
assert.equal(
  validateDateRange('2026-07-12', '2026-07-10').error,
  '结束日期不能早于开始日期'
)
assert.equal(
  classifyRoute({ endDate: '2026-07-03' }, '2026-07-04'),
  'history'
)
assert.equal(
  classifyRoute({ endDate: '2026-07-04' }, '2026-07-04'),
  'future'
)
assert.equal(classifyRoute({ endDate: getLocalYesterday() }), 'history')
console.log('date-range tests passed')
