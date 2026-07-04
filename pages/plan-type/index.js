const { getCityById } = require('../../data/cities')
const { validateDateRange } = require('../../utils/date-range')
const { countSpots } = require('../../utils/itinerary')
const { saveDraftRoute } = require('../../utils/storage')
const { PLAN_TYPES, createRouteForPlan } = require('./model')

function decodeQueryValue(value) {
  if (typeof value !== 'string') {
    return ''
  }

  try {
    return decodeURIComponent(value)
  } catch (error) {
    return ''
  }
}

function buildDateSummary(startDate, endDate, days) {
  if (startDate === endDate) {
    return `${startDate} · 共 ${days} 天`
  }

  return `${startDate} - ${endDate} · 共 ${days} 天`
}

function createDraftForSave(route) {
  return route
}

const pageDefinition = {
  data: {
    cityId: '',
    cityName: '',
    startDate: '',
    endDate: '',
    dateSummary: '',
    planTypes: PLAN_TYPES,
    isCreating: false
  },

  onLoad(query = {}) {
    const cityId = decodeQueryValue(query.cityId)
    const startDate = decodeQueryValue(query.startDate)
    const endDate = decodeQueryValue(query.endDate)
    const city = getCityById(cityId)
    const validation = validateDateRange(startDate, endDate)

    if (!city) {
      this.handleInvalidEntry('未找到目的地，请返回重新选择。')
      return
    }

    if (!validation.valid) {
      this.handleInvalidEntry(validation.error)
      return
    }

    this.setData({
      cityId,
      cityName: city.name,
      startDate,
      endDate,
      dateSummary: buildDateSummary(startDate, endDate, validation.days)
    })
  },

  handleInvalidEntry(content) {
    wx.showModal({
      title: '无法创建计划',
      content,
      showCancel: false,
      success: () => {
        wx.navigateBack()
      }
    })
  },

  handlePlanTypeTap(event) {
    if (this.isCreating || this.data.isCreating) {
      return
    }

    const planType = event.currentTarget.dataset.planType
    const city = getCityById(this.data.cityId)
    if (!city) {
      wx.showToast({
        title: '创建计划失败，请重试',
        icon: 'none'
      })
      return
    }

    this.isCreating = true
    this.setData({
      isCreating: true
    })

    try {
      const route = createRouteForPlan({
        city,
        startDate: this.data.startDate,
        endDate: this.data.endDate,
        planType
      })

      saveDraftRoute(createDraftForSave(route))

      if (planType !== 'custom' && countSpots(route) < 2) {
        wx.showToast({
          title: '该城市推荐地点较少，请通过地图补充地点',
          icon: 'none'
        })
      }

      wx.redirectTo({
        url: '/pages/adjust-route/index'
      })
    } catch (error) {
      wx.showToast({
        title: '创建计划失败，请重试',
        icon: 'none'
      })
    } finally {
      this.isCreating = false
      this.setData({
        isCreating: false
      })
    }
  }
}

if (typeof Page === 'function') {
  Page(pageDefinition)
}

module.exports = {
  createDraftForSave
}
