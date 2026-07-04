const { TIME_SLOTS } = require('./constants')

function toRadians(value) {
  return (value * Math.PI) / 180
}

function haversineKm(from, to) {
  const earthRadiusKm = 6371
  const dLat = toRadians(to.lat - from.lat)
  const dLng = toRadians(to.lng - from.lng)
  const startLat = toRadians(from.lat)
  const endLat = toRadians(to.lat)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(startLat) * Math.cos(endLat) * Math.sin(dLng / 2) ** 2
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function sortSlotSpots(spots) {
  return [...spots].sort((left, right) => right.popularity - left.popularity)
}

function groupByTimeSlot(spots) {
  const grouped = {
    [TIME_SLOTS.MORNING]: [],
    [TIME_SLOTS.AFTERNOON]: [],
    [TIME_SLOTS.EVENING]: []
  }

  spots.forEach((spot) => {
    const preferredSlot =
      spot.recommendedTimeSlots && spot.recommendedTimeSlots[0]
    const slot = grouped[preferredSlot] ? preferredSlot : TIME_SLOTS.AFTERNOON
    grouped[slot].push(spot)
  })

  grouped[TIME_SLOTS.MORNING] = sortSlotSpots(grouped[TIME_SLOTS.MORNING])
  grouped[TIME_SLOTS.AFTERNOON] = sortSlotSpots(grouped[TIME_SLOTS.AFTERNOON])
  grouped[TIME_SLOTS.EVENING] = sortSlotSpots(grouped[TIME_SLOTS.EVENING])

  return grouped
}

function recalculateSegments(spots) {
  if (!spots || spots.length < 2) {
    return []
  }

  const segments = []
  for (let index = 0; index < spots.length - 1; index += 1) {
    const from = spots[index]
    const to = spots[index + 1]
    const distanceKm = Number(haversineKm(from, to).toFixed(1))
    segments.push({
      fromSpotId: from.id,
      fromSpotName: from.name,
      toSpotId: to.id,
      toSpotName: to.name,
      distanceKm,
      driveMinutes: Math.max(5, Math.round(distanceKm * 4)),
      transitMinutes: Math.max(8, Math.round(distanceKm * 6))
    })
  }
  return segments
}

function buildInitialRoute(spots) {
  const groupedRoute = groupByTimeSlot(spots)
  const orderedSpots = [
    ...groupedRoute[TIME_SLOTS.MORNING],
    ...groupedRoute[TIME_SLOTS.AFTERNOON],
    ...groupedRoute[TIME_SLOTS.EVENING]
  ]

  return {
    groupedRoute,
    orderedSpots,
    segments: recalculateSegments(orderedSpots)
  }
}

module.exports = {
  buildInitialRoute,
  groupByTimeSlot,
  sortSlotSpots,
  recalculateSegments
}
