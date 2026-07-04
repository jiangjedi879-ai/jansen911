const cities = [
  {
    id: 'beijing',
    name: '北京',
    centerLat: 39.9042,
    centerLng: 116.4074,
    scenicSpots: [
      {
        id: 'bj-1',
        name: '故宫博物院',
        lat: 39.9163,
        lng: 116.3972,
        category: 'landmark',
        recommendedTimeSlots: ['morning'],
        stayDurationMinutes: 120,
        popularity: 10,
        address: '北京市东城区景山前街4号',
        sourceType: 'curated'
      },
      {
        id: 'bj-2',
        name: '景山公园',
        lat: 39.925,
        lng: 116.397,
        category: 'park',
        recommendedTimeSlots: ['afternoon'],
        stayDurationMinutes: 60,
        popularity: 8,
        address: '北京市西城区景山西街44号',
        sourceType: 'curated'
      },
      {
        id: 'bj-3',
        name: '三里屯',
        lat: 39.936,
        lng: 116.455,
        category: 'food-nightlife',
        recommendedTimeSlots: ['evening'],
        stayDurationMinutes: 120,
        popularity: 9,
        address: '北京市朝阳区三里屯',
        sourceType: 'curated'
      }
    ]
  },
  {
    id: 'shanghai',
    name: '上海',
    centerLat: 31.2304,
    centerLng: 121.4737,
    scenicSpots: [
      {
        id: 'sh-1',
        name: '外滩',
        lat: 31.2401,
        lng: 121.4906,
        category: 'landmark',
        recommendedTimeSlots: ['morning'],
        stayDurationMinutes: 90,
        popularity: 10,
        address: '上海市黄浦区中山东一路',
        sourceType: 'curated'
      },
      {
        id: 'sh-2',
        name: '武康路',
        lat: 31.2085,
        lng: 121.4375,
        category: 'street',
        recommendedTimeSlots: ['afternoon'],
        stayDurationMinutes: 90,
        popularity: 8,
        address: '上海市徐汇区武康路',
        sourceType: 'curated'
      },
      {
        id: 'sh-3',
        name: '豫园',
        lat: 31.2273,
        lng: 121.4923,
        category: 'food-nightlife',
        recommendedTimeSlots: ['evening'],
        stayDurationMinutes: 120,
        popularity: 9,
        address: '上海市黄浦区福佑路168号',
        sourceType: 'curated'
      }
    ]
  },
  {
    id: 'chengdu',
    name: '成都',
    centerLat: 30.5728,
    centerLng: 104.0668,
    scenicSpots: [
      {
        id: 'cd-1',
        name: '成都大熊猫繁育研究基地',
        lat: 30.7338,
        lng: 104.1478,
        category: 'landmark',
        recommendedTimeSlots: ['morning'],
        stayDurationMinutes: 150,
        popularity: 10,
        address: '成都市成华区外北熊猫大道1375号',
        sourceType: 'curated'
      },
      {
        id: 'cd-2',
        name: '人民公园',
        lat: 30.6619,
        lng: 104.0522,
        category: 'park',
        recommendedTimeSlots: ['afternoon'],
        stayDurationMinutes: 90,
        popularity: 8,
        address: '成都市青羊区祠堂街9号',
        sourceType: 'curated'
      },
      {
        id: 'cd-3',
        name: '九眼桥',
        lat: 30.6448,
        lng: 104.0924,
        category: 'food-nightlife',
        recommendedTimeSlots: ['evening'],
        stayDurationMinutes: 120,
        popularity: 9,
        address: '成都市锦江区九眼桥',
        sourceType: 'curated'
      }
    ]
  }
]

function getCities() {
  return cities
}

function getCityById(cityId) {
  return cities.find((city) => city.id === cityId) || null
}

function searchCities(keyword) {
  const normalizedKeyword =
    typeof keyword === 'string' ? keyword.trim().toLowerCase() : ''

  if (!normalizedKeyword) {
    return cities
  }

  return cities.filter((city) => city.name.toLowerCase().includes(normalizedKeyword))
}

module.exports = {
  getCities,
  getCityById,
  searchCities
}
