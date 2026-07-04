function parseLocalDate(value) {
  if (typeof value !== 'string') {
    return null
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) {
    return null
  }

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }

  return date
}

function formatLocalDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function compareLocalDates(left, right) {
  const leftValue = new Date(
    left.getFullYear(),
    left.getMonth(),
    left.getDate()
  ).getTime()
  const rightValue = new Date(
    right.getFullYear(),
    right.getMonth(),
    right.getDate()
  ).getTime()

  return leftValue - rightValue
}

function buildDateList(startDate, endDate) {
  const start = parseLocalDate(startDate)
  const end = parseLocalDate(endDate)

  if (!start || !end) {
    return []
  }

  const dates = []
  const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate())

  while (compareLocalDates(cursor, end) <= 0) {
    dates.push(formatLocalDate(cursor))
    cursor.setDate(cursor.getDate() + 1)
  }

  return dates
}

function validateDateRange(startDate, endDate, today) {
  const start = parseLocalDate(startDate)
  const end = parseLocalDate(endDate)

  if (!start || !end) {
    return {
      valid: false,
      days: 0,
      error: '日期格式不正确'
    }
  }

  if (compareLocalDates(end, start) < 0) {
    return {
      valid: false,
      days: 0,
      error: '结束日期不能早于开始日期'
    }
  }

  const days = buildDateList(startDate, endDate).length

  if (days < 1 || days > 7) {
    return {
      valid: false,
      days,
      error: '当前最多支持 7 天行程'
    }
  }

  return {
    valid: true,
    days,
    error: null
  }
}

function getCurrentLocalDate() {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

function classifyRoute(route, today) {
  const endDate = route && route.endDate
  const end = parseLocalDate(endDate)
  const currentDay = parseLocalDate(today) || getCurrentLocalDate()

  if (!end) {
    return 'future'
  }

  return compareLocalDates(end, currentDay) < 0 ? 'history' : 'future'
}

module.exports = {
  validateDateRange,
  buildDateList,
  classifyRoute
}
