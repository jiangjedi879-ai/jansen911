const { TIME_SLOTS } = require('../../utils/constants')
const { recalculateSegments } = require('../../utils/route-generator')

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

const PLAN_TYPE_LABELS = {
  intensive: '特种兵',
  relaxed: '轻松游',
  premium: '品质游',
  custom: '自定义路线'
}

function buildDateRangeLabel(route) {
  if (!route) {
    return ''
  }

  if (route.startDate === route.endDate) {
    return route.startDate || ''
  }

  return `${route.startDate || ''} - ${route.endDate || ''}`.trim()
}

function buildRouteTitle(route) {
  const cityName = (route && route.cityName) || '路线详情'
  const planTypeLabel = PLAN_TYPE_LABELS[(route && route.planType) || 'custom'] || '自定义路线'
  return `${cityName} · ${planTypeLabel}`
}

function buildSlotSection(day, slot) {
  const spots = (((day || {}).slots || {})[slot] || []).map((spot) => ({ ...spot }))
  return {
    key: slot,
    label: SLOT_LABELS[slot],
    spots,
    segments: recalculateSegments(spots)
  }
}

function buildDaySections(route) {
  return ((route && route.days) || []).map((day, index) => ({
    date: day.date,
    label: `第 ${index + 1} 天`,
    slotSections: SLOT_ORDER.map((slot) => buildSlotSection(day, slot))
  }))
}

module.exports = {
  PLAN_TYPE_LABELS,
  SLOT_LABELS,
  buildDateRangeLabel,
  buildDaySections,
  buildRouteTitle
}
