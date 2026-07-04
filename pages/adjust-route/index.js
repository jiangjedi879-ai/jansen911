const { addSpot, countSpots, moveSpot, removeSpot } = require('../../utils/itinerary')
const { choosePoi } = require('../../utils/map')
const { getDraftRoute, saveDraftRoute } = require('../../utils/storage')
const {
  SLOT_LABELS,
  SLOT_ORDER,
  buildDayOptions,
  getAdjacentDay,
  mapPoiToSpot,
  suggestSlotForPoi
} = require('./model')

function buildSlotSections(day) {
  return SLOT_ORDER.map((slot) => ({
    key: slot,
    label: SLOT_LABELS[slot],
    spots: (((day || {}).slots || {})[slot] || []).map((spot, index) => ({
      ...spot,
      slotIndex: index
    }))
  }))
}

Page({
  data: {
    route: null,
    activeDayIndex: 0,
    activeDay: null,
    slotSections: [],
    slotLabels: SLOT_LABELS,
    canMoveToPreviousDay: false,
    canMoveToNextDay: false
  },

  onShow() {
    const route = getDraftRoute()
    if (!route || !Array.isArray(route.days) || route.days.length === 0) {
      wx.showModal({
        title: '未找到行程草稿',
        content: '请先返回首页创建一个计划。',
        showCancel: false,
        success: () => {
          wx.reLaunch({
            url: '/pages/home/index'
          })
        }
      })
      return
    }

    this.syncRouteState(route, 0)
  },

  syncRouteState(route, activeDayIndex) {
    const safeRoute = route
    const maxIndex = Math.max(0, (safeRoute.days || []).length - 1)
    const nextDayIndex = Math.max(0, Math.min(activeDayIndex, maxIndex))
    const activeDay = safeRoute.days[nextDayIndex] || null

    this.setData({
      route: safeRoute,
      activeDayIndex: nextDayIndex,
      activeDay,
      slotSections: buildSlotSections(activeDay),
      canMoveToPreviousDay: nextDayIndex > 0,
      canMoveToNextDay: nextDayIndex < maxIndex
    })
  },

  persistRoute(route, activeDayIndex) {
    saveDraftRoute(route)
    this.syncRouteState(route, activeDayIndex)
  },

  handleSelectDay(event) {
    const dayIndex = Number(event.currentTarget.dataset.dayIndex)
    if (!Number.isInteger(dayIndex) || !this.data.route) {
      return
    }

    this.syncRouteState(this.data.route, dayIndex)
  },

  handleMoveUp(event) {
    const { slot, index, spotId } = event.currentTarget.dataset
    const slotIndex = Number(index)
    if (slotIndex <= 0 || !this.data.activeDay) {
      return
    }

    const route = moveSpot(this.data.route, {
      spotId,
      fromDate: this.data.activeDay.date,
      fromSlot: slot,
      toDate: this.data.activeDay.date,
      toSlot: slot,
      toIndex: slotIndex - 1
    })

    this.persistRoute(route, this.data.activeDayIndex)
  },

  handleMoveDown(event) {
    const { slot, index, spotId } = event.currentTarget.dataset
    const slotIndex = Number(index)
    const spots = (((this.data.activeDay || {}).slots || {})[slot] || [])
    if (slotIndex >= spots.length - 1 || !this.data.activeDay) {
      return
    }

    const route = moveSpot(this.data.route, {
      spotId,
      fromDate: this.data.activeDay.date,
      fromSlot: slot,
      toDate: this.data.activeDay.date,
      toSlot: slot,
      toIndex: slotIndex + 1
    })

    this.persistRoute(route, this.data.activeDayIndex)
  },

  handleRemoveSpot(event) {
    const spotId = event.currentTarget.dataset.spotId
    const route = removeSpot(this.data.route, spotId)
    this.persistRoute(route, this.data.activeDayIndex)
  },

  moveSpotToAdjacentDay(event, step) {
    const { spotId, slot } = event.currentTarget.dataset
    const targetDate = getAdjacentDay(
      this.data.route && this.data.route.days,
      this.data.activeDay && this.data.activeDay.date,
      step
    )

    if (!targetDate || !this.data.activeDay) {
      return
    }

    const route = moveSpot(this.data.route, {
      spotId,
      fromDate: this.data.activeDay.date,
      fromSlot: slot,
      toDate: targetDate,
      toSlot: slot,
      toIndex: Number.MAX_SAFE_INTEGER
    })

    this.persistRoute(route, this.data.activeDayIndex + step)
  },

  handleMoveToPreviousDay(event) {
    this.moveSpotToAdjacentDay(event, -1)
  },

  handleMoveToNextDay(event) {
    this.moveSpotToAdjacentDay(event, 1)
  },

  handleChangeSlot(event) {
    const { spotId, slot } = event.currentTarget.dataset
    const labels = SLOT_ORDER.map((slotName) => SLOT_LABELS[slotName])

    wx.showActionSheet({
      itemList: labels,
      success: (result) => {
        const targetSlot = SLOT_ORDER[result.tapIndex]
        if (!targetSlot || targetSlot === slot || !this.data.activeDay) {
          return
        }

        const route = moveSpot(this.data.route, {
          spotId,
          fromDate: this.data.activeDay.date,
          fromSlot: slot,
          toDate: this.data.activeDay.date,
          toSlot: targetSlot,
          toIndex: Number.MAX_SAFE_INTEGER
        })

        this.persistRoute(route, this.data.activeDayIndex)
      }
    })
  },

  handleAddPoi() {
    choosePoi()
      .then((poi) => {
        if (!poi || !this.data.route) {
          return null
        }

        return new Promise((resolve, reject) => {
          wx.showActionSheet({
            itemList: buildDayOptions(this.data.route.days),
            success: (result) => resolve({ poi, tapIndex: result.tapIndex }),
            fail: (error) => {
              const message = error && error.errMsg
              if (typeof message === 'string' && message.toLowerCase().includes('cancel')) {
                resolve(null)
                return
              }

              reject(error)
            }
          })
        })
      })
      .then((selection) => {
        if (!selection || !this.data.route) {
          return
        }

        const day = this.data.route.days[selection.tapIndex]
        if (!day) {
          return
        }

        const spot = mapPoiToSpot(selection.poi)
        const slot = suggestSlotForPoi(selection.poi, day)
        const result = addSpot(this.data.route, {
          spot,
          date: day.date,
          slot
        })

        if (!result.added) {
          wx.showToast({
            title: '该地点已在行程中',
            icon: 'none'
          })
          return
        }

        this.persistRoute(result.route, selection.tapIndex)
      })
      .catch(() => {
        wx.showToast({
          title: '地图添加失败，请重试',
          icon: 'none'
        })
      })
  },

  handleSaveAndContinue() {
    if (!this.data.route || countSpots(this.data.route) < 2) {
      wx.showToast({
        title: '请至少添加 2 个地点',
        icon: 'none'
      })
      return
    }

    saveDraftRoute(this.data.route)
    wx.navigateTo({
      url: '/pages/route-detail/index'
    })
  }
})
