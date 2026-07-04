const assert = require('node:assert/strict')

const ROUTES_KEY = 'saved-routes'
const DRAFT_KEY = 'draft-route'

const memory = Object.create(null)
const removeCalls = []
const originalWx = global.wx
const originalDateNow = Date.now

global.wx = {
  getStorageSync(key) {
    return memory[key]
  },
  setStorageSync(key, value) {
    memory[key] = value
  },
  removeStorageSync(key) {
    removeCalls.push(key)
    delete memory[key]
  }
}

const storage = require('../utils/storage')

function resetStorage() {
  delete memory[ROUTES_KEY]
  delete memory[DRAFT_KEY]
  removeCalls.length = 0
}

function makeCanonicalRoute(overrides = {}) {
  return {
    id: overrides.id,
    cityId: overrides.cityId || 'beijing',
    cityName: overrides.cityName || '北京',
    startDate: overrides.startDate || '2026-07-04',
    endDate: overrides.endDate || '2026-07-04',
    planType: overrides.planType || 'custom',
    days:
      overrides.days || [
        {
          date: overrides.startDate || '2026-07-04',
          slots: {
            morning: [],
            afternoon: [],
            evening: []
          }
        }
      ],
    orderedSpots: overrides.orderedSpots || [],
    segments: overrides.segments || [],
    createdAt: overrides.createdAt,
    updatedAt: overrides.updatedAt
  }
}

function makeLegacyRoute(overrides = {}) {
  return {
    id: overrides.id,
    cityId: overrides.cityId || 'chengdu',
    cityName: overrides.cityName || '成都',
    startDate: overrides.startDate,
    endDate: overrides.endDate,
    createdAt: overrides.createdAt,
    updatedAt: overrides.updatedAt,
    route:
      overrides.route || {
        morning: [
          {
            id: 'spot-1',
            name: '宽窄巷子'
          }
        ],
        afternoon: [],
        evening: []
      }
  }
}

try {
  resetStorage()

  assert.deepEqual(storage.getSavedRoutes(), [])
  assert.equal(storage.getDraftRoute(), null)
  assert.equal(storage.getSavedRouteById('missing-route'), null)

  Date.now = () => Date.UTC(2026, 6, 4, 16, 30, 0)
  memory[ROUTES_KEY] = [
    makeLegacyRoute({
      id: 'legacy-route',
      route: {
        morning: [
          {
            id: 'spot-legacy',
            name: '夜游锦江'
          }
        ],
        afternoon: [],
        evening: []
      }
    })
  ]

  const migratedRoutes = storage.getSavedRoutes()
  assert.equal(migratedRoutes.length, 1)
  assert.equal(migratedRoutes[0].days[0].date, '2026-07-05')
  assert.equal(migratedRoutes[0].days[0].slots.morning[0].id, 'spot-legacy')
  assert.equal(typeof migratedRoutes[0].createdAt, 'number')
  assert.equal(typeof migratedRoutes[0].updatedAt, 'number')

  resetStorage()
  Date.now = () => 1000

  const legacyDraft = makeLegacyRoute({
    id: 'draft-route',
    createdAt: '2026-07-01T10:00:00.000Z',
    updatedAt: '2026-07-01T11:00:00.000Z'
  })
  storage.saveDraftRoute(legacyDraft)

  const draft = storage.getDraftRoute()
  assert.equal(draft.id, 'draft-route')
  assert.equal(draft.days[0].slots.morning[0].id, 'spot-1')

  storage.clearDraftRoute()
  assert.equal(storage.getDraftRoute(), null)
  assert.equal(memory[DRAFT_KEY], undefined)
  assert.deepEqual(removeCalls, ['draft-route'])

  const firstSaved = storage.saveRoute(
    makeCanonicalRoute({
      id: 'route-a',
      createdAt: 111,
      updatedAt: 222,
      cityName: '北京'
    })
  )
  assert.equal(firstSaved.id, 'route-a')
  assert.equal(firstSaved.createdAt, 111)
  assert.equal(firstSaved.updatedAt, 1000)
  assert.equal(storage.getSavedRoutes().length, 1)
  assert.equal(storage.getSavedRouteById('route-a').cityName, '北京')

  Date.now = () => 2000
  const secondSaved = storage.saveRoute(
    makeCanonicalRoute({
      cityId: 'shanghai',
      cityName: '上海',
      startDate: '2026-07-05',
      endDate: '2026-07-05'
    })
  )
  assert.ok(secondSaved.id)
  assert.equal(secondSaved.createdAt, 2000)
  assert.equal(secondSaved.updatedAt, 2000)
  assert.deepEqual(storage.getSavedRoutes().map((route) => route.cityName), [
    '上海',
    '北京'
  ])

  Date.now = () => 3000
  const updatedSaved = storage.saveRoute({
    ...secondSaved,
    cityName: '上海（更新）'
  })
  assert.equal(updatedSaved.id, secondSaved.id)
  assert.equal(updatedSaved.createdAt, secondSaved.createdAt)
  assert.equal(updatedSaved.updatedAt, 3000)
  assert.deepEqual(storage.getSavedRoutes().map((route) => route.cityName), [
    '上海（更新）',
    '北京'
  ])
  assert.equal(storage.getSavedRoutes().length, 2)
  assert.equal(storage.getSavedRouteById(secondSaved.id).cityName, '上海（更新）')

  resetStorage()
  Date.now = () => 5000

  const firstRoute = storage.saveRoute(
    makeCanonicalRoute({
      id: 'route-first',
      cityId: 'beijing',
      cityName: '北京',
      createdAt: 111,
      updatedAt: 111
    })
  )
  const secondRoute = storage.saveRoute(
    makeCanonicalRoute({
      id: 'route-second',
      cityId: 'shanghai',
      cityName: '上海',
      createdAt: 222,
      updatedAt: 222
    })
  )
  const thirdRoute = storage.saveRoute(
    makeCanonicalRoute({
      id: 'route-third',
      cityId: 'guangzhou',
      cityName: '广州',
      createdAt: 333,
      updatedAt: 333
    })
  )

  assert.deepEqual(storage.getSavedRoutes().map((route) => route.id), [
    'route-third',
    'route-second',
    'route-first'
  ])

  Date.now = () => 6000
  const updatedSecondRoute = storage.saveRoute({
    ...secondRoute,
    cityName: '上海（重排）'
  })

  const reorderedRoutes = storage.getSavedRoutes()
  assert.equal(reorderedRoutes[0].id, 'route-third')
  assert.equal(reorderedRoutes[0].cityName, '广州')
  assert.equal(reorderedRoutes[1].id, 'route-second')
  assert.equal(reorderedRoutes[1].cityName, '上海（重排）')
  assert.equal(reorderedRoutes[2].id, 'route-first')
  assert.equal(updatedSecondRoute.id, 'route-second')
  assert.equal(reorderedRoutes.length, 3)

  storage.saveDraftRoute(makeCanonicalRoute({ id: 'saved-draft' }))
  Date.now = () => 4000
  storage.saveRoute(makeCanonicalRoute({ cityId: 'guangzhou', cityName: '广州' }))
  assert.equal(storage.getDraftRoute(), null)
  assert.equal(memory[DRAFT_KEY], undefined)

  console.log('storage tests passed')
} finally {
  Date.now = originalDateNow
  global.wx = originalWx
}
