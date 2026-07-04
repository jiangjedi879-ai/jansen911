const { TIME_SLOTS } = require('../../utils/constants')

const SLOT_ORDER = [
  TIME_SLOTS.MORNING,
  TIME_SLOTS.AFTERNOON,
  TIME_SLOTS.EVENING
]

const SLOT_LABELS = {
  [TIME_SLOTS.MORNING]: '上午',
  [TIME_SLOTS.AFTERNOON]: '下午',
  [TIME_SLOTS.EVENING]: '晚上'
}

const CATEGORY_SLOT_MAP = {
  culture: TIME_SLOTS.MORNING,
  history: TIME_SLOTS.MORNING,
  landmark: TIME_SLOTS.MORNING,
  museum: TIME_SLOTS.MORNING,
  nature: TIME_SLOTS.MORNING,
  park: TIME_SLOTS.MORNING,
  leisure: TIME_SLOTS.AFTERNOON,
  shopping: TIME_SLOTS.AFTERNOON,
  cafe: TIME_SLOTS.AFTERNOON,
  experience: TIME_SLOTS.AFTERNOON,
  food: TIME_SLOTS.EVENING,
  nightlife: TIME_SLOTS.EVENING,
  bar: TIME_SLOTS.EVENING
}

function normalizeText(value) {
  return typeof value === 'string' ? value.toLowerCase() : ''
}

function getSlotCount(day, slot) {
  return (((day || {}).slots || {})[slot] || []).length
}

function getLeastPopulatedSlot(day) {
  return SLOT_ORDER.reduce((selected, slot) => {
    if (!selected) {
      return slot
    }

    return getSlotCount(day, slot) < getSlotCount(day, selected) ? slot : selected
  }, '')
}

function inferSlotFromText(poi) {
  const name = normalizeText(poi && poi.name)
  const category = normalizeText((poi && poi.category) || (poi && poi.type))
  const combined = `${name} ${category}`

  if (
    combined.includes('夜') ||
    combined.includes('酒') ||
    combined.includes('小吃') ||
    combined.includes('火锅') ||
    combined.includes('晚')
  ) {
    return TIME_SLOTS.EVENING
  }

  if (
    combined.includes('公园') ||
    combined.includes('博物') ||
    combined.includes('古') ||
    combined.includes('寺')
  ) {
    return TIME_SLOTS.MORNING
  }

  return ''
}

function suggestSlotForPoi(poi, day) {
  const preferredSlot = poi && poi.recommendedTimeSlots && poi.recommendedTimeSlots[0]
  if (SLOT_ORDER.includes(preferredSlot)) {
    return preferredSlot
  }

  const categoryKey = normalizeText((poi && poi.category) || (poi && poi.type))
  if (CATEGORY_SLOT_MAP[categoryKey]) {
    return CATEGORY_SLOT_MAP[categoryKey]
  }

  const textSlot = inferSlotFromText(poi)
  if (textSlot) {
    return textSlot
  }

  return getLeastPopulatedSlot(day) || TIME_SLOTS.AFTERNOON
}

function buildDayOptions(days) {
  return (days || []).map((day, index) => `第 ${index + 1} 天 · ${day.date}`)
}

function getAdjacentDay(days, currentDate, step) {
  const currentIndex = (days || []).findIndex((day) => day.date === currentDate)
  if (currentIndex < 0) {
    return null
  }

  const targetIndex = currentIndex + step
  if (targetIndex < 0 || targetIndex >= days.length) {
    return null
  }

  return days[targetIndex].date
}

function createSpotId(poi) {
  if (poi && poi.id) {
    return poi.id
  }

  const name = (poi && poi.name) || 'poi'
  const lat = Number((poi && (poi.latitude || poi.lat)) || 0).toFixed(5)
  const lng = Number((poi && (poi.longitude || poi.lng)) || 0).toFixed(5)
  return `${name}-${lat}-${lng}`
}

function mapPoiToSpot(poi) {
  return {
    id: createSpotId(poi),
    name: (poi && poi.name) || '未命名地点',
    address: (poi && poi.address) || '',
    lat: Number((poi && (poi.latitude || poi.lat)) || 0),
    lng: Number((poi && (poi.longitude || poi.lng)) || 0),
    category: (poi && poi.category) || (poi && poi.type) || '',
    recommendedTimeSlots: []
  }
}

module.exports = {
  SLOT_ORDER,
  SLOT_LABELS,
  buildDayOptions,
  getAdjacentDay,
  getLeastPopulatedSlot,
  mapPoiToSpot,
  suggestSlotForPoi
}
