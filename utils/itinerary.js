const { buildDateList, validateDateRange } = require('./date-range')
const { TIME_SLOTS } = require('./constants')

const SLOT_NAMES = [
  TIME_SLOTS.MORNING,
  TIME_SLOTS.AFTERNOON,
  TIME_SLOTS.EVENING
]

const PLAN_LIMITS = {
  intensive: 5,
  relaxed: 3,
  premium: 4,
  custom: 0
}

function createTimestamp() {
  return new Date().toISOString()
}

function createId() {
  return `route-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function emptySlots() {
  return {
    [TIME_SLOTS.MORNING]: [],
    [TIME_SLOTS.AFTERNOON]: [],
    [TIME_SLOTS.EVENING]: []
  }
}

function cloneSpot(spot) {
  return { ...spot }
}

function cloneSlots(slots) {
  const source = slots || {}
  return {
    [TIME_SLOTS.MORNING]: [...(source[TIME_SLOTS.MORNING] || [])].map(cloneSpot),
    [TIME_SLOTS.AFTERNOON]: [...(source[TIME_SLOTS.AFTERNOON] || [])].map(cloneSpot),
    [TIME_SLOTS.EVENING]: [...(source[TIME_SLOTS.EVENING] || [])].map(cloneSpot)
  }
}

function cloneDay(day) {
  return {
    date: day.date,
    slots: cloneSlots(day.slots)
  }
}

function cloneRoute(route) {
  return {
    ...route,
    days: (route.days || []).map(cloneDay)
  }
}

function normalizeCityField(city, key, fallbackKey) {
  if (!city) {
    return ''
  }

  return city[key] || city[fallbackKey] || ''
}

function normalizeTimestampPair(createdAt, updatedAt) {
  const createdIsNumber = typeof createdAt === 'number' && Number.isFinite(createdAt)
  const updatedIsNumber = typeof updatedAt === 'number' && Number.isFinite(updatedAt)

  if (createdIsNumber && updatedIsNumber) {
    return {
      createdAt,
      updatedAt
    }
  }

  const capturedNow = Date.now()
  return {
    createdAt: createdIsNumber ? createdAt : capturedNow,
    updatedAt: updatedIsNumber ? updatedAt : capturedNow
  }
}

function ensureCanonicalMetadata(route) {
  return {
    ...route,
    id: Object.prototype.hasOwnProperty.call(route || {}, 'id') ? route.id : null,
    cityId: Object.prototype.hasOwnProperty.call(route || {}, 'cityId')
      ? route.cityId
      : '',
    cityName: Object.prototype.hasOwnProperty.call(route || {}, 'cityName')
      ? route.cityName
      : ''
  }
}

function createDraft({ city, startDate, endDate, planType }) {
  const validation = validateDateRange(startDate, endDate)
  if (!validation.valid) {
    throw new RangeError(validation.error)
  }

  const timestamp = createTimestamp()
  return {
    id: createId(),
    cityId: normalizeCityField(city, 'id', 'cityId'),
    cityName: normalizeCityField(city, 'name', 'cityName'),
    startDate,
    endDate,
    planType: planType || 'custom',
    days: buildDateList(startDate, endDate).map((date) => ({
      date,
      slots: emptySlots()
    })),
    createdAt: timestamp,
    updatedAt: timestamp
  }
}

function getSpotSlot(spot) {
  const slot = spot && spot.recommendedTimeSlots && spot.recommendedTimeSlots[0]
  return SLOT_NAMES.includes(slot) ? slot : TIME_SLOTS.AFTERNOON
}

function scoreIntensive(spot) {
  const categoryBonus =
    spot.category === 'landmark' || spot.category === 'history' ? 8 : 0
  return (spot.popularity || 0) + categoryBonus
}

function buildBalancedRelaxed(spots) {
  const preferredCategories = ['leisure', 'culture', 'history', 'food', 'landmark']
  const remaining = [...spots].sort((left, right) => (right.popularity || 0) - (left.popularity || 0))
  const chosen = []

  preferredCategories.forEach((category) => {
    const index = remaining.findIndex((spot) => spot.category === category)
    if (index >= 0) {
      chosen.push(remaining.splice(index, 1)[0])
    }
  })

  return chosen.concat(remaining)
}

function scorePremium(spot) {
  const categoryBonus =
    spot.category === 'food' || spot.category === 'experience' ? 20 : 0
  return (spot.popularity || 0) + categoryBonus
}

function rankSpots(spots, planType) {
  const safeSpots = [...spots]

  if (planType === 'intensive') {
    return safeSpots.sort((left, right) => scoreIntensive(right) - scoreIntensive(left))
  }

  if (planType === 'relaxed') {
    return buildBalancedRelaxed(safeSpots)
  }

  if (planType === 'premium') {
    return safeSpots.sort((left, right) => scorePremium(right) - scorePremium(left))
  }

  return safeSpots.sort((left, right) => (right.popularity || 0) - (left.popularity || 0))
}

function getTemplateSpotCount(planType, dayCount, availableCount) {
  if (availableCount <= 0) {
    return 0
  }

  const desiredPerDay = {
    intensive: 4,
    relaxed: 2,
    premium: 2
  }[planType] || 2

  const minimumCount = availableCount >= 2 ? 2 : 1
  return Math.min(availableCount, Math.max(minimumCount, desiredPerDay * dayCount))
}

function assignTemplateSpots(route, rankedSpots) {
  const dayCount = route.days.length
  if (!dayCount) {
    return route
  }

  const nextRoute = cloneRoute(route)
  const perDayBase = Math.floor(rankedSpots.length / dayCount)
  const remainder = rankedSpots.length % dayCount
  let cursor = 0

  nextRoute.days.forEach((day, index) => {
    const takeCount = perDayBase + (index < remainder ? 1 : 0)
    const daySpots = rankedSpots.slice(cursor, cursor + takeCount)
    cursor += takeCount

    daySpots.forEach((spot) => {
      day.slots[getSpotSlot(spot)].push(cloneSpot(spot))
    })

    SLOT_NAMES.forEach((slot) => {
      day.slots[slot].sort((left, right) => (right.popularity || 0) - (left.popularity || 0))
    })
  })

  return nextRoute
}

function generateTemplateDraft({ city, startDate, endDate, planType }) {
  const isTemplatePlan =
    planType === 'intensive' || planType === 'relaxed' || planType === 'premium'
  const safePlanType = isTemplatePlan ? planType : 'custom'
  const draft = createDraft({
    city,
    startDate,
    endDate,
    planType: safePlanType
  })

  if (!isTemplatePlan) {
    return draft
  }

  const allSpots = (city && city.scenicSpots) || []
  const rankedSpots = rankSpots(allSpots, safePlanType)
  const totalCount = getTemplateSpotCount(
    safePlanType,
    draft.days.length,
    allSpots.length
  )
  const selected = rankedSpots.slice(0, totalCount)
  const populated = assignTemplateSpots(draft, selected)
  const dailyLimit = PLAN_LIMITS[safePlanType] || 0

  if (!dailyLimit) {
    return populated
  }

  populated.days.forEach((day) => {
    let total = countSpots({ days: [day] })
    if (total <= dailyLimit) {
      return
    }

    SLOT_NAMES.forEach((slot) => {
      while (total > dailyLimit && day.slots[slot].length > 0) {
        day.slots[slot].pop()
        total -= 1
      }
    })
  })

  return populated
}

function roundCoordinate(value) {
  return Number(Number(value || 0).toFixed(5))
}

function isDuplicateSpot(existingSpot, incomingSpot) {
  if (!existingSpot || !incomingSpot) {
    return false
  }

  if (existingSpot.id && incomingSpot.id && existingSpot.id === incomingSpot.id) {
    return true
  }

  return (
    existingSpot.name === incomingSpot.name &&
    roundCoordinate(existingSpot.lat) === roundCoordinate(incomingSpot.lat) &&
    roundCoordinate(existingSpot.lng) === roundCoordinate(incomingSpot.lng)
  )
}

function addSpot(route, { spot, date, slot }) {
  const nextRoute = cloneRoute(route)
  const duplicated = nextRoute.days.some((day) =>
    SLOT_NAMES.some((slotName) =>
      day.slots[slotName].some((existingSpot) => isDuplicateSpot(existingSpot, spot))
    )
  )

  if (duplicated) {
    return {
      route: nextRoute,
      added: false
    }
  }

  const targetDay = nextRoute.days.find((day) => day.date === date)
  const targetSlot = SLOT_NAMES.includes(slot) ? slot : TIME_SLOTS.AFTERNOON

  if (!targetDay) {
    return {
      route: nextRoute,
      added: false
    }
  }

  targetDay.slots[targetSlot] = [...targetDay.slots[targetSlot], cloneSpot(spot)]
  return {
    route: nextRoute,
    added: true
  }
}

function moveSpot(route, { spotId, fromDate, fromSlot, toDate, toSlot, toIndex }) {
  const nextRoute = cloneRoute(route)
  const sourceDay = nextRoute.days.find((day) => day.date === fromDate)
  const destinationDay = nextRoute.days.find((day) => day.date === toDate)
  const safeFromSlot = SLOT_NAMES.includes(fromSlot) ? fromSlot : null
  const safeToSlot = SLOT_NAMES.includes(toSlot) ? toSlot : null

  if (!sourceDay || !destinationDay || !safeFromSlot || !safeToSlot) {
    return nextRoute
  }

  const sourceIndex = sourceDay.slots[safeFromSlot].findIndex((spot) => spot.id === spotId)
  if (sourceIndex < 0) {
    return nextRoute
  }

  const [movedSpot] = sourceDay.slots[safeFromSlot].splice(sourceIndex, 1)
  const insertAt = Math.max(
    0,
    Math.min(
      Number.isInteger(toIndex) ? toIndex : destinationDay.slots[safeToSlot].length,
      destinationDay.slots[safeToSlot].length
    )
  )
  destinationDay.slots[safeToSlot].splice(insertAt, 0, movedSpot)
  nextRoute.updatedAt = createTimestamp()
  return nextRoute
}

function removeSpot(route, spotId) {
  const nextRoute = cloneRoute(route)

  nextRoute.days.forEach((day) => {
    SLOT_NAMES.forEach((slot) => {
      day.slots[slot] = day.slots[slot].filter((spot) => spot.id !== spotId)
    })
  })

  nextRoute.updatedAt = createTimestamp()
  return nextRoute
}

function countSpots(route) {
  return (route.days || []).reduce(
    (total, day) =>
      total +
      SLOT_NAMES.reduce(
        (slotTotal, slot) => slotTotal + ((day.slots && day.slots[slot]) || []).length,
        0
      ),
    0
  )
}

function normalizeDay(day, fallbackDate) {
  return {
    date: day.date || fallbackDate,
    slots: cloneSlots(day.slots)
  }
}

function normalizeLegacySlots(source) {
  return {
    [TIME_SLOTS.MORNING]: [...((source && source[TIME_SLOTS.MORNING]) || [])].map(cloneSpot),
    [TIME_SLOTS.AFTERNOON]: [...((source && source[TIME_SLOTS.AFTERNOON]) || [])].map(cloneSpot),
    [TIME_SLOTS.EVENING]: [...((source && source[TIME_SLOTS.EVENING]) || [])].map(cloneSpot)
  }
}

function migrateRoute(route, fallbackDate) {
  if (route && Array.isArray(route.days)) {
    const nextRoute = ensureCanonicalMetadata(cloneRoute(route))
    const normalizedFallbackDate =
      fallbackDate || route.startDate || route.endDate || (route.days[0] && route.days[0].date) || ''
    const timestamps = normalizeTimestampPair(route.createdAt, route.updatedAt)
    nextRoute.planType = nextRoute.planType || 'custom'
    nextRoute.startDate = nextRoute.startDate || normalizedFallbackDate
    nextRoute.endDate =
      nextRoute.endDate ||
      (nextRoute.days[nextRoute.days.length - 1] &&
        nextRoute.days[nextRoute.days.length - 1].date) ||
      normalizedFallbackDate
    nextRoute.days = nextRoute.days.map((day) => normalizeDay(day, normalizedFallbackDate))
    nextRoute.createdAt = timestamps.createdAt
    nextRoute.updatedAt = timestamps.updatedAt
    return nextRoute
  }

  const normalizedDate =
    fallbackDate || (route && route.startDate) || (route && route.endDate) || ''
  const slotsSource =
    (route && route.route) || (route && route.groupedRoute) || emptySlots()
  const timestamps = normalizeTimestampPair(route && route.createdAt, route && route.updatedAt)
  const migratedRoute = ensureCanonicalMetadata({
    ...route,
    planType: (route && route.planType) || 'custom',
    startDate: (route && route.startDate) || normalizedDate,
    endDate: (route && route.endDate) || normalizedDate,
    createdAt: timestamps.createdAt,
    updatedAt: timestamps.updatedAt,
    days: [
      {
        date: normalizedDate,
        slots: normalizeLegacySlots(slotsSource)
      }
    ]
  })

  delete migratedRoute.route
  delete migratedRoute.groupedRoute

  return migratedRoute
}

module.exports = {
  createDraft,
  generateTemplateDraft,
  moveSpot,
  addSpot,
  removeSpot,
  countSpots,
  migrateRoute
}
