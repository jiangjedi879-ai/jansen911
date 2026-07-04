const { getCityById } = require('../../data/cities')
const { choosePoi } = require('../../utils/map')
const { saveDraftRoute } = require('../../utils/storage')

Page({
  data: {
    cityId: '',
    cityName: '',
    curatedSpots: [],
    selectedSpots: [],
    selectedSpotsMap: {}
  },

  onLoad(query) {
    const city = getCityById(query.cityId)
    this.setData({
      cityId: query.cityId,
      cityName: city ? city.name : '',
      curatedSpots: city ? city.scenicSpots : []
    })
  },

  buildSelectedSpotsMap(selectedSpots) {
    return selectedSpots.reduce((accumulator, spot) => {
      accumulator[spot.id] = true
      return accumulator
    }, {})
  },

  setSelection(selectedSpots) {
    this.setData({
      selectedSpots,
      selectedSpotsMap: this.buildSelectedSpotsMap(selectedSpots)
    })
  },

  handleToggleSpot(event) {
    const spot = event.currentTarget.dataset.spot
    const exists = this.data.selectedSpots.some((item) => item.id === spot.id)
    const selectedSpots = exists
      ? this.data.selectedSpots.filter((item) => item.id !== spot.id)
      : [...this.data.selectedSpots, spot]

    this.setSelection(selectedSpots)

    if (selectedSpots.length > 8) {
      wx.showToast({
        title: '行程可能过满，建议精简',
        icon: 'none'
      })
    }
  },

  handleAddPoi() {
    choosePoi()
      .then((poi) => {
        const spot = {
          id: `poi-${Date.now()}`,
          name: poi.name || poi.address || '自定义地点',
          lat: Number(poi.latitude),
          lng: Number(poi.longitude),
          category: 'custom-poi',
          recommendedTimeSlots: ['afternoon'],
          stayDurationMinutes: 60,
          popularity: 5,
          address: poi.address || '',
          sourceType: 'poi'
        }

        const exists = this.data.selectedSpots.some((item) => {
          return item.name === spot.name && item.lat === spot.lat && item.lng === spot.lng
        })

        const selectedSpots = exists
          ? this.data.selectedSpots
          : [...this.data.selectedSpots, spot]

        this.setSelection(selectedSpots)

        wx.showToast({
          title: exists ? '地点已存在' : '地点已添加',
          icon: 'none'
        })
      })
      .catch(() => {
        wx.showToast({
          title: '未添加地点',
          icon: 'none'
        })
      })
  },

  handleGenerateRoute() {
    if (!this.data.selectedSpots.length) {
      wx.showToast({
        title: '请先选择地点',
        icon: 'none'
      })
      return
    }

    if (this.data.selectedSpots.length < 2) {
      wx.showToast({
        title: '至少选择两个地点',
        icon: 'none'
      })
      return
    }

    saveDraftRoute({
      cityId: this.data.cityId,
      selectedSpots: this.data.selectedSpots
    })

    wx.navigateTo({
      url: `/pages/generate-route/index?cityId=${this.data.cityId}`
    })
  },

  handleRemoveSelected(event) {
    const spotId = event.currentTarget.dataset.spotId
    const selectedSpots = this.data.selectedSpots.filter((item) => item.id !== spotId)
    this.setSelection(selectedSpots)
  }
})
