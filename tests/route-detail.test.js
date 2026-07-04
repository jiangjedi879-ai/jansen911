const assert = require('node:assert/strict')

const {
  PLAN_TYPE_LABELS,
  buildDateRangeLabel,
  buildDaySections,
  buildRouteTitle
} = require('../pages/route-detail/model')

const route = {
  cityName: '成都',
  startDate: '2026-07-10',
  endDate: '2026-07-11',
  planType: 'premium',
  days: [
    {
      date: '2026-07-10',
      slots: {
        morning: [
          { id: 'a', name: '宽窄巷子', lat: 30.66, lng: 104.05, address: '青羊区' },
          { id: 'b', name: '人民公园', lat: 30.65, lng: 104.06, address: '青羊区' }
        ],
        afternoon: [],
        evening: [{ id: 'c', name: '锦里', lat: 30.64, lng: 104.04, address: '武侯区' }]
      }
    },
    {
      date: '2026-07-11',
      slots: {
        morning: [],
        afternoon: [{ id: 'd', name: '东郊记忆', lat: 30.67, lng: 104.12, address: '成华区' }],
        evening: []
      }
    }
  ]
}

assert.equal(PLAN_TYPE_LABELS.premium, '品质游')
assert.equal(buildDateRangeLabel(route), '2026-07-10 - 2026-07-11')
assert.equal(buildRouteTitle(route), '成都 · 品质游')

const daySections = buildDaySections(route)
assert.equal(daySections.length, 2)
assert.equal(daySections[0].label, '第 1 天')
assert.equal(daySections[0].slotSections[0].label, '上午')
assert.equal(daySections[0].slotSections[0].segments.length, 1)
assert.equal(daySections[0].slotSections[0].segments[0].fromSpotId, 'a')
assert.equal(daySections[1].slotSections[1].spots[0].id, 'd')
assert.equal(daySections[1].slotSections[1].segments.length, 0)

console.log('route-detail tests passed')
