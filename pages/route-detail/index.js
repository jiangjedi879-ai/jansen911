const {
  getDraftRoute,
  getSavedRouteById,
  saveDraftRoute,
  saveRoute
} = require('../../utils/storage')
const { openSpotInMap } = require('../../utils/map')
const {
  PLAN_TYPE_LABELS,
  buildDateRangeLabel,
  buildDaySections,
  buildRouteTitle
} = require('./model')

Page({
  data: {
    route: null,
    routeId: '',
    isSavedView: false,
    routeTitle: '',
    dateRangeLabel: '',
    planTypeLabel: '',
    daySections: []
  },

  onLoad(query = {}) {
    this.routeId = query.routeId || ''
  },

  onShow() {
    if (this.routeId) {
      const savedRoute = getSavedRouteById(this.routeId)
      if (!savedRoute) {
        this.handleMissingRoute('未找到已保存的行程，请返回首页重新选择。')
        return
      }

      this.applyRoute(savedRoute, true)
      return
    }

    const draft = getDraftRoute()
    if (!draft) {
      this.handleMissingRoute('当前没有可查看的行程草稿，请先创建计划。')
      return
    }

    this.applyRoute(draft, false)
  },

  handleMissingRoute(content) {
    wx.showModal({
      title: '无法打开行程',
      content,
      showCancel: false,
      success: () => {
        wx.reLaunch({
          url: '/pages/home/index'
        })
      }
    })
  },

  applyRoute(route, isSavedView) {
    this.setData({
      route,
      routeId: route.id || '',
      isSavedView,
      routeTitle: buildRouteTitle(route),
      dateRangeLabel: buildDateRangeLabel(route),
      planTypeLabel: PLAN_TYPE_LABELS[route.planType] || PLAN_TYPE_LABELS.custom,
      daySections: buildDaySections(route)
    })
  },

  handleMapOpen(event) {
    openSpotInMap(event.currentTarget.dataset.spot)
  },

  handleEditRoute() {
    if (!this.data.route) {
      return
    }

    saveDraftRoute(this.data.route)
    wx.navigateTo({
      url: '/pages/adjust-route/index'
    })
  },

  handleSaveRoute() {
    if (!this.data.route) {
      return
    }

    const savedRoute = saveRoute(this.data.route)
    this.routeId = savedRoute.id
    this.applyRoute(savedRoute, true)
    wx.showToast({
      title: '路线已保存',
      icon: 'success'
    })
  }
})
