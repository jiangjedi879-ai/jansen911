const { getCities, getCityById, searchCities } = require('../../data/cities')
const { validateDateRange, classifyRoute } = require('../../utils/date-range')
const {
  clearDraftRoute,
  getDraftRoute,
  getSavedRoutes
} = require('../../utils/storage')

const allCities = getCities()
const popularCities = allCities.slice(0, 3)

function formatLocalDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getToday() {
  const now = new Date()
  return formatLocalDate(new Date(now.getFullYear(), now.getMonth(), now.getDate()))
}

function buildRouteSummary(route) {
  const city = getCityById(route.cityId)
  const cityName = route.cityName || (city && city.name) || route.cityId || '未命名城市'
  const startDate = route.startDate || ''
  const endDate = route.endDate || startDate

  return {
    ...route,
    cityName,
    dateRange:
      startDate && endDate && startDate !== endDate
        ? `${startDate} - ${endDate}`
        : startDate || endDate || '日期待定'
  }
}

function sortFutureRoutes(left, right) {
  const leftStart = left.startDate || ''
  const rightStart = right.startDate || ''
  return leftStart.localeCompare(rightStart)
}

function sortHistoryRoutes(left, right) {
  const leftEnd = left.endDate || left.startDate || ''
  const rightEnd = right.endDate || right.startDate || ''
  return rightEnd.localeCompare(leftEnd)
}

Page({
  data: {
    isCityPickerOpen: false,
    cityKeyword: '',
    filteredCities: allCities,
    activeCity: {},
    startDate: getToday(),
    endDate: getToday(),
    futureRoutes: [],
    historyRoutes: [],
    draftRoute: null,
    popularCities
  },

  onShow() {
    const today = getToday()
    const savedRoutes = getSavedRoutes().map(buildRouteSummary)
    const futureRoutes = savedRoutes
      .filter((route) => classifyRoute(route, today) === 'future')
      .sort(sortFutureRoutes)
    const historyRoutes = savedRoutes
      .filter((route) => classifyRoute(route, today) === 'history')
      .sort(sortHistoryRoutes)
    const draftRoute = getDraftRoute()

    this.setData({
      futureRoutes,
      historyRoutes,
      draftRoute: draftRoute ? buildRouteSummary(draftRoute) : null
    })
  },

  handleOpenCityPicker() {
    this.setData({
      isCityPickerOpen: true,
      cityKeyword: '',
      filteredCities: allCities
    })
  },

  handleCloseCityPicker() {
    this.setData({
      isCityPickerOpen: false,
      cityKeyword: '',
      filteredCities: allCities
    })
  },

  stopCityPickerTap() {},

  handleCityKeywordInput(event) {
    const cityKeyword = event.detail.value || ''

    this.setData({
      cityKeyword,
      filteredCities: searchCities(cityKeyword)
    })
  },

  handleSelectCity(event) {
    const cityId = event.currentTarget.dataset.cityId
    const city = getCityById(cityId)
    if (!city) {
      return
    }

    this.setData({
      activeCity: city,
      isCityPickerOpen: false,
      cityKeyword: '',
      filteredCities: allCities
    })
  },

  handleStartDateChange(event) {
    this.setData({
      startDate: event.detail.value
    })
  },

  handleEndDateChange(event) {
    this.setData({
      endDate: event.detail.value
    })
  },

  navigateToPlanType() {
    const cityId = encodeURIComponent(this.data.activeCity.id)
    const startDate = encodeURIComponent(this.data.startDate)
    const endDate = encodeURIComponent(this.data.endDate)

    wx.navigateTo({
      url: `/pages/plan-type/index?cityId=${cityId}&startDate=${startDate}&endDate=${endDate}`
    })
  },

  handleStartPlanning() {
    if (!this.data.activeCity.id) {
      wx.showToast({
        title: '请先选择目的地',
        icon: 'none'
      })
      return
    }

    const validation = validateDateRange(this.data.startDate, this.data.endDate)
    if (!validation.valid) {
      wx.showToast({
        title: validation.error,
        icon: 'none'
      })
      return
    }

    if (!this.data.draftRoute) {
      this.navigateToPlanType()
      return
    }

    wx.showModal({
      title: '继续未完成行程？',
      content: '继续编辑会打开上次内容，放弃并新建会清除当前草稿后开始新的计划。',
      confirmText: '继续编辑',
      cancelText: '放弃并新建',
      success: (result) => {
        if (result.confirm) {
          this.handleContinueDraft()
          return
        }

        if (result.cancel) {
          clearDraftRoute()
          this.setData({
            draftRoute: null
          })
          this.navigateToPlanType()
        }
      }
    })
  },

  handleContinueDraft() {
    wx.navigateTo({
      url: '/pages/adjust-route/index'
    })
  },

  handleOpenSavedRoute(event) {
    const routeId = event.currentTarget.dataset.routeId
    if (!routeId) {
      return
    }

    wx.navigateTo({
      url: `/pages/route-detail/index?routeId=${encodeURIComponent(routeId)}`
    })
  }
})
