function openSpotInMap(spot) {
  wx.openLocation({
    latitude: spot.lat,
    longitude: spot.lng,
    name: spot.name,
    address: spot.address || ''
  })
}

function choosePoi() {
  return new Promise((resolve, reject) => {
    wx.chooseLocation({
      success: resolve,
      fail(error) {
        const message = error && error.errMsg
        if (typeof message === 'string' && message.toLowerCase().includes('cancel')) {
          resolve(null)
          return
        }

        reject(error)
      }
    })
  })
}

module.exports = {
  openSpotInMap,
  choosePoi
}
