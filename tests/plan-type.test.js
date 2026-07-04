const assert = require('node:assert/strict')

const { getCityById } = require('../data/cities')
const { PLAN_TYPES, createRouteForPlan } = require('../pages/plan-type/model')
const originalPage = global.Page

global.Page = () => {}
const { createDraftForSave } = require('../pages/plan-type/index')
global.Page = originalPage

function countSpots(route) {
  return (route.days || []).reduce((total, day) => {
    return (
      total +
      ['morning', 'afternoon', 'evening'].reduce((slotTotal, slot) => {
        return slotTotal + (((day.slots || {})[slot] || []).length)
      }, 0)
    )
  }, 0)
}

const city = getCityById('chengdu')

assert.deepEqual(
  PLAN_TYPES.map((planType) => ({
    id: planType.id,
    label: planType.label,
    description: planType.description
  })),
  [
    {
      id: 'intensive',
      label: '特种兵',
      description: '景点更多、节奏紧凑'
    },
    {
      id: 'relaxed',
      label: '轻松游',
      description: '少赶路，预留休息和用餐'
    },
    {
      id: 'premium',
      label: '品质游',
      description: '优先特色体验与舒适节奏'
    },
    {
      id: 'custom',
      label: '自定义路线',
      description: '从空白行程开始，自行添加地点'
    }
  ]
)

const customRoute = createRouteForPlan({
  city,
  startDate: '2026-07-10',
  endDate: '2026-07-11',
  planType: 'custom'
})
assert.equal(customRoute.planType, 'custom')
assert.equal(countSpots(customRoute), 0)
assert.equal(Array.isArray(customRoute.days), true)
assert.equal(createDraftForSave(customRoute), customRoute)
;['selectedSpots', 'orderedSpots', 'segments', 'groupedRoute'].forEach((field) => {
  assert.equal(Object.prototype.hasOwnProperty.call(customRoute, field), false)
  assert.equal(Object.prototype.hasOwnProperty.call(createDraftForSave(customRoute), field), false)
})

;['intensive', 'relaxed', 'premium'].forEach((planType) => {
  const route = createRouteForPlan({
    city,
    startDate: '2026-07-10',
    endDate: '2026-07-11',
    planType
  })

  assert.equal(route.planType, planType)
  assert.equal(countSpots(route) >= 2, true)
})

assert.throws(
  () =>
    createRouteForPlan({
      city,
      startDate: '2026-07-10',
      endDate: '2026-07-11',
      planType: 'surprise'
    }),
  (error) => error instanceof Error && error.message === 'Unknown plan type: surprise'
)

console.log('plan-type tests passed')
