const assert = require('node:assert/strict')

const {
  suggestSlotForPoi,
  buildDayOptions,
  getAdjacentDay
} = require('../pages/adjust-route/model')

const route = {
  days: [
    {
      date: '2026-07-10',
      slots: {
        morning: [{ id: 'a' }],
        afternoon: [],
        evening: []
      }
    },
    {
      date: '2026-07-11',
      slots: {
        morning: [],
        afternoon: [{ id: 'b' }, { id: 'c' }],
        evening: []
      }
    }
  ]
}

assert.equal(
  suggestSlotForPoi(
    {
      name: '博物馆',
      category: 'culture'
    },
    route.days[0]
  ),
  'morning'
)

assert.equal(
  suggestSlotForPoi(
    {
      name: '夜市',
      category: 'food'
    },
    route.days[0]
  ),
  'evening'
)

assert.equal(
  suggestSlotForPoi(
    {
      name: '地图补充地点'
    },
    route.days[1]
  ),
  'morning'
)

assert.deepEqual(buildDayOptions(route.days), ['第 1 天 · 2026-07-10', '第 2 天 · 2026-07-11'])
assert.equal(getAdjacentDay(route.days, '2026-07-10', -1), null)
assert.equal(getAdjacentDay(route.days, '2026-07-10', 1), '2026-07-11')
assert.equal(getAdjacentDay(route.days, '2026-07-11', 1), null)

const mapPath = require.resolve('../utils/map')
delete require.cache[mapPath]

global.wx = {
  openLocation: () => {},
  chooseLocation(options) {
    options.fail({
      errMsg: 'chooseLocation:fail cancel'
    })
  }
}

const { choosePoi } = require('../utils/map')

Promise.resolve()
  .then(() => choosePoi())
  .then((result) => {
    assert.equal(result, null)
    console.log('adjust-route tests passed')
  })
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
