const { migrateRoute } = require('./itinerary')

const ROUTES_KEY = 'saved-routes'
const DRAFT_KEY = 'draft-route'

function formatLocalDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getFallbackDate() {
  return formatLocalDate(new Date(Date.now()))
}

function getStorageArray(key) {
  const value = wx.getStorageSync(key)
  return Array.isArray(value) ? value : []
}

function isValidTimestamp(value) {
  return typeof value === 'number' && Number.isFinite(value)
}

function createId() {
  return `route-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function canonicalizeRouteForSave(route, fallbackDate) {
  const migrated = migrateRoute(route || {}, fallbackDate)
  const now = Date.now()
  const hasExistingId =
    route && typeof route.id === 'string' && route.id.trim().length > 0

  return {
    ...migrated,
    id: hasExistingId ? route.id : migrated.id || createId(),
    createdAt: isValidTimestamp(route && route.createdAt)
      ? route.createdAt
      : isValidTimestamp(migrated.createdAt)
        ? migrated.createdAt
        : now,
    updatedAt: now
  }
}

function getSavedRoutes() {
  const fallbackDate = getFallbackDate()
  return getStorageArray(ROUTES_KEY).map((record) => migrateRoute(record, fallbackDate))
}

function getSavedRouteById(routeId) {
  return getSavedRoutes().find((route) => route.id === routeId) || null
}

function saveRoute(route) {
  const fallbackDate = getFallbackDate()
  const routes = getSavedRoutes()
  const canonicalRoute = canonicalizeRouteForSave(route, fallbackDate)
  const index = routes.findIndex((savedRoute) => savedRoute.id === canonicalRoute.id)

  const nextRoutes =
    index >= 0
      ? [...routes.slice(0, index), canonicalRoute, ...routes.slice(index + 1)]
      : [canonicalRoute, ...routes]

  wx.setStorageSync(ROUTES_KEY, nextRoutes)
  clearDraftRoute()
  return canonicalRoute
}

function saveDraftRoute(route) {
  wx.setStorageSync(DRAFT_KEY, route)
}

function getDraftRoute() {
  const draft = wx.getStorageSync(DRAFT_KEY)
  if (!draft) {
    return null
  }

  return migrateRoute(draft, getFallbackDate())
}

function clearDraftRoute() {
  wx.removeStorageSync(DRAFT_KEY)
}

module.exports = {
  getSavedRoutes,
  getSavedRouteById,
  saveRoute,
  saveDraftRoute,
  getDraftRoute,
  clearDraftRoute
}
