const { buildInitialRoute } = require('../../utils/route-generator')
const { getDraftRoute, saveDraftRoute } = require('../../utils/storage')

Page({
  data: {
    groupedRoute: {
      morning: [],
      afternoon: [],
      evening: []
    },
    orderedSpots: [],
    segments: []
  },

  onShow() {
    const draft = getDraftRoute()
    if (!draft || !draft.selectedSpots || draft.selectedSpots.length < 2) {
      wx.showToast({
        title: '至少选择两个地点',
        icon: 'none'
      })
      return
    }

    const generated = buildInitialRoute(draft.selectedSpots)
    saveDraftRoute({
      ...draft,
      ...generated
    })

    this.setData({
      groupedRoute: generated.groupedRoute,
      orderedSpots: generated.orderedSpots,
      segments: generated.segments
    })
  },

  handleAdjustRoute() {
    wx.navigateTo({
      url: '/pages/adjust-route/index'
    })
  }
})
