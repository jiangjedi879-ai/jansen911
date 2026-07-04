const assert = require('node:assert/strict')
const {
  createDraft,
  generateTemplateDraft,
  moveSpot,
  addSpot,
  removeSpot,
  countSpots,
  migrateRoute
} = require('../utils/itinerary')
const {
  groupByTimeSlot,
  sortSlotSpots,
  recalculateSegments
} = require('../utils/route-generator')

const city = {
  id: 'chengdu',
  name: '成都',
  scenicSpots: [
    {
      id: 'spot-1',
      name: '宽窄巷子',
      category: 'landmark',
      popularity: 98,
      lat: 30.66612,
      lng: 104.04985,
      recommendedTimeSlots: ['morning']
    },
    {
      id: 'spot-2',
      name: '武侯祠',
      category: 'history',
      popularity: 96,
      lat: 30.64641,
      lng: 104.04311,
      recommendedTimeSlots: ['afternoon']
    },
    {
      id: 'spot-3',
      name: '锦里',
      category: 'food',
      popularity: 95,
      lat: 30.64425,
      lng: 104.04264,
      recommendedTimeSlots: ['evening']
    },
    {
      id: 'spot-4',
      name: '成都大熊猫繁育研究基地',
      category: 'experience',
      popularity: 100,
      lat: 30.73372,
      lng: 104.14435,
      recommendedTimeSlots: ['morning']
    },
    {
      id: 'spot-5',
      name: '人民公园',
      category: 'leisure',
      popularity: 87,
      lat: 30.65865,
      lng: 104.05673,
      recommendedTimeSlots: ['afternoon']
    },
    {
      id: 'spot-6',
      name: '青羊宫',
      category: 'culture',
      popularity: 82,
      lat: 30.66552,
      lng: 104.03445,
      recommendedTimeSlots: ['morning']
    },
    {
      id: 'spot-7',
      name: '东郊记忆',
      category: 'experience',
      popularity: 84,
      lat: 30.67018,
      lng: 104.12031,
      recommendedTimeSlots: ['evening']
    },
    {
      id: 'spot-8',
      name: '鹤鸣茶社',
      category: 'leisure',
      popularity: 83,
      lat: 30.65918,
      lng: 104.05501,
      recommendedTimeSlots: ['afternoon']
    },
    {
      id: 'spot-9',
      name: '玉林路小酒馆',
      category: 'food',
      popularity: 81,
      lat: 30.62755,
      lng: 104.06663,
      recommendedTimeSlots: ['evening']
    }
  ]
}

function spotIds(route) {
  return route.days.flatMap((day) =>
    ['morning', 'afternoon', 'evening'].flatMap((slot) =>
      day.slots[slot].map((spot) => spot.id)
    )
  )
}

const duplicateByCoordinates = {
  id: 'duplicate-coordinates',
  name: '人民公园',
  lat: 30.6586499,
  lng: 104.0567302,
  popularity: 70,
  recommendedTimeSlots: ['morning']
}

const customSpot = {
  id: 'custom-1',
  name: '夜游锦江',
  category: 'experience',
  popularity: 79,
  lat: 30.65001,
  lng: 104.08123,
  recommendedTimeSlots: ['evening']
}

const fallbackSpot = {
  id: 'fallback-1',
  name: '随机散步',
  category: 'misc',
  popularity: 10,
  lat: 30.6,
  lng: 104.0,
  recommendedTimeSlots: []
}

const emptyDraft = createDraft({
  city,
  startDate: '2026-07-10',
  endDate: '2026-07-11',
  planType: 'custom'
})

assert.equal(emptyDraft.cityId, 'chengdu')
assert.equal(emptyDraft.cityName, '成都')
assert.equal(emptyDraft.planType, 'custom')
assert.deepEqual(
  emptyDraft.days.map((day) => day.date),
  ['2026-07-10', '2026-07-11']
)
assert.deepEqual(emptyDraft.days[0].slots, {
  morning: [],
  afternoon: [],
  evening: []
})
assert.throws(
  () =>
    createDraft({
      city,
      startDate: '2026-07-10',
      endDate: '2026-07-09',
      planType: 'custom'
    }),
  (error) => error instanceof RangeError && error.message === '结束日期不能早于开始日期'
)
assert.throws(
  () =>
    createDraft({
      city,
      startDate: '2026-07-10',
      endDate: '2026-07-17',
      planType: 'custom'
    }),
  (error) => error instanceof RangeError && error.message === '当前最多支持 7 天行程'
)

const intensiveDraft = generateTemplateDraft({
  city,
  startDate: '2026-07-10',
  endDate: '2026-07-11',
  planType: 'intensive'
})

assert.equal(intensiveDraft.planType, 'intensive')
assert.equal(countSpots(intensiveDraft) >= 2, true)
assert.equal(countSpots(intensiveDraft) <= 10, true)
assert.deepEqual(spotIds(intensiveDraft).slice(0, 4), [
  'spot-4',
  'spot-1',
  'spot-2',
  'spot-3'
])
assert.equal(intensiveDraft.days.every((day) => countSpots({ days: [day] }) >= 1), true)

const relaxedDraft = generateTemplateDraft({
  city,
  startDate: '2026-07-10',
  endDate: '2026-07-12',
  planType: 'relaxed'
})

assert.equal(relaxedDraft.planType, 'relaxed')
assert.equal(countSpots(relaxedDraft) >= 3, true)
assert.equal(
  spotIds(relaxedDraft).includes('spot-5') || spotIds(relaxedDraft).includes('spot-8'),
  true
)
assert.equal(
  relaxedDraft.days.every((day) => countSpots({ days: [day] }) <= 3),
  true
)

const premiumDraft = generateTemplateDraft({
  city,
  startDate: '2026-07-10',
  endDate: '2026-07-11',
  planType: 'premium'
})

assert.equal(premiumDraft.planType, 'premium')
assert.equal(countSpots(premiumDraft) >= 2, true)
assert.deepEqual(spotIds(premiumDraft).slice(0, 4), [
  'spot-4',
  'spot-3',
  'spot-7',
  'spot-9'
])
assert.equal(
  premiumDraft.days.every((day) => countSpots({ days: [day] }) <= 4),
  true
)

const customTemplateDraft = generateTemplateDraft({
  city,
  startDate: '2026-07-10',
  endDate: '2026-07-11',
  planType: 'custom'
})
assert.equal(customTemplateDraft.planType, 'custom')
assert.equal(countSpots(customTemplateDraft), 0)
assert.deepEqual(customTemplateDraft.days[0].slots, {
  morning: [],
  afternoon: [],
  evening: []
})

const unknownTemplateDraft = generateTemplateDraft({
  city,
  startDate: '2026-07-10',
  endDate: '2026-07-11',
  planType: 'surprise'
})
assert.equal(unknownTemplateDraft.planType, 'custom')
assert.equal(countSpots(unknownTemplateDraft), 0)

const addedOnce = addSpot(emptyDraft, {
  spot: customSpot,
  date: '2026-07-10',
  slot: 'evening'
})
assert.equal(addedOnce.added, true)
assert.notEqual(addedOnce.route, emptyDraft)
assert.deepEqual(emptyDraft.days[0].slots.evening, [])
assert.deepEqual(addedOnce.route.days[0].slots.evening.map((spot) => spot.id), [
  'custom-1'
])

const addedPark = addSpot(addedOnce.route, {
  spot: city.scenicSpots[4],
  date: '2026-07-10',
  slot: 'afternoon'
})
assert.equal(addedPark.added, true)

const addedDuplicate = addSpot(addedPark.route, {
  spot: duplicateByCoordinates,
  date: '2026-07-11',
  slot: 'morning'
})
assert.equal(addedDuplicate.added, false)
assert.equal(countSpots(addedDuplicate.route), 2)

const addedFallback = addSpot(addedOnce.route, {
  spot: fallbackSpot,
  date: '2026-07-11',
  slot: 'morning'
})
const movedRoute = moveSpot(addedFallback.route, {
  spotId: 'custom-1',
  fromDate: '2026-07-10',
  fromSlot: 'evening',
  toDate: '2026-07-11',
  toSlot: 'morning',
  toIndex: 0
})
assert.deepEqual(movedRoute.days[0].slots.evening, [])
assert.deepEqual(movedRoute.days[1].slots.morning.map((spot) => spot.id), [
  'custom-1',
  'fallback-1'
])

const invalidMove = moveSpot(addedFallback.route, {
  spotId: 'missing',
  fromDate: '2026-07-10',
  fromSlot: 'evening',
  toDate: '2026-07-11',
  toSlot: 'morning',
  toIndex: 0
})
assert.notEqual(invalidMove, addedFallback.route)
assert.deepEqual(invalidMove, addedFallback.route)

const removedRoute = removeSpot(movedRoute, 'fallback-1')
assert.equal(countSpots(removedRoute), 1)
assert.deepEqual(removedRoute.days[1].slots.morning.map((spot) => spot.id), [
  'custom-1'
])
assert.deepEqual(movedRoute.days[1].slots.morning.map((spot) => spot.id), [
  'custom-1',
  'fallback-1'
])

const migratedFromRoute = migrateRoute(
  {
    id: 'legacy-1',
    cityId: 'chengdu',
    cityName: '成都',
    startDate: '2026-07-10',
    endDate: '2026-07-10',
    createdAt: '2026-07-01T10:00:00.000Z',
    updatedAt: '2026-07-01T11:00:00.000Z',
    route: {
      morning: [city.scenicSpots[0]],
      afternoon: [city.scenicSpots[1]],
      evening: []
    }
  },
  '2026-07-10'
)
assert.equal(migratedFromRoute.planType, 'custom')
assert.deepEqual(migratedFromRoute.days[0].slots.morning.map((spot) => spot.id), [
  'spot-1'
])
assert.deepEqual(migratedFromRoute.days[0].slots.afternoon.map((spot) => spot.id), [
  'spot-2'
])
assert.equal(typeof migratedFromRoute.createdAt, 'number')
assert.equal(typeof migratedFromRoute.updatedAt, 'number')
assert.equal(migratedFromRoute.createdAt, migratedFromRoute.updatedAt)
assert.equal('id' in migratedFromRoute, true)
assert.equal('cityId' in migratedFromRoute, true)
assert.equal('cityName' in migratedFromRoute, true)

const migratedFromGroupedRoute = migrateRoute(
  {
    id: 'legacy-2',
    cityId: 'chengdu',
    cityName: '成都',
    groupedRoute: {
      morning: [city.scenicSpots[3]],
      afternoon: [],
      evening: [city.scenicSpots[2]]
    }
  },
  '2026-07-20'
)
assert.equal(migratedFromGroupedRoute.startDate, '2026-07-20')
assert.equal(migratedFromGroupedRoute.endDate, '2026-07-20')
assert.equal(migratedFromGroupedRoute.days[0].date, '2026-07-20')
assert.deepEqual(migratedFromGroupedRoute.days[0].slots.evening.map((spot) => spot.id), [
  'spot-3'
])
assert.equal(typeof migratedFromGroupedRoute.createdAt, 'number')
assert.equal(typeof migratedFromGroupedRoute.updatedAt, 'number')
assert.equal(migratedFromGroupedRoute.createdAt, migratedFromGroupedRoute.updatedAt)

const migratedWithNumericTimestamps = migrateRoute(
  {
    route: {
      morning: [],
      afternoon: [],
      evening: []
    },
    createdAt: 123,
    updatedAt: 456
  },
  '2026-07-21'
)
assert.equal(migratedWithNumericTimestamps.createdAt, 123)
assert.equal(migratedWithNumericTimestamps.updatedAt, 456)
assert.equal('id' in migratedWithNumericTimestamps, true)
assert.equal('cityId' in migratedWithNumericTimestamps, true)
assert.equal('cityName' in migratedWithNumericTimestamps, true)

const canonicalRoute = createDraft({
  city,
  startDate: '2026-07-15',
  endDate: '2026-07-15',
  planType: 'custom'
})
const normalizedRoute = migrateRoute(canonicalRoute)
assert.notEqual(normalizedRoute, canonicalRoute)
assert.deepEqual(normalizedRoute.days, canonicalRoute.days)
assert.equal(normalizedRoute.id, canonicalRoute.id)
assert.equal(typeof normalizedRoute.createdAt, 'number')
assert.equal(typeof normalizedRoute.updatedAt, 'number')

const sorted = sortSlotSpots([
  city.scenicSpots[8],
  city.scenicSpots[4],
  city.scenicSpots[6]
])
assert.deepEqual(
  sorted.map((spot) => spot.id),
  ['spot-5', 'spot-7', 'spot-9']
)

const grouped = groupByTimeSlot([
  city.scenicSpots[2],
  city.scenicSpots[0],
  fallbackSpot
])
assert.deepEqual(grouped.morning.map((spot) => spot.id), ['spot-1'])
assert.deepEqual(grouped.afternoon.map((spot) => spot.id), ['fallback-1'])
assert.deepEqual(grouped.evening.map((spot) => spot.id), ['spot-3'])

const segments = recalculateSegments([
  city.scenicSpots[0],
  city.scenicSpots[1],
  city.scenicSpots[2]
])
assert.equal(segments.length, 2)
assert.equal(segments[0].fromSpotId, 'spot-1')
assert.equal(segments[1].toSpotId, 'spot-3')

console.log('itinerary tests passed')
