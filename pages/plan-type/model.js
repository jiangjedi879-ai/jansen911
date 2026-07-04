const { createDraft, generateTemplateDraft } = require('../../utils/itinerary')

const PLAN_TYPES = [
  {
    id: 'intensive',
    label: '特种兵',
    description: '景点更多、节奏紧凑'
  },
  {
    id: 'relaxed',
    label: '轻松游',
    description: '少赶路，预留休息和用餐'
  },
  {
    id: 'premium',
    label: '品质游',
    description: '优先特色体验与舒适节奏'
  },
  {
    id: 'custom',
    label: '自定义路线',
    description: '从空白行程开始，自行添加地点'
  }
]

const PLAN_TYPE_IDS = PLAN_TYPES.map((planType) => planType.id)

function createRouteForPlan({ city, startDate, endDate, planType }) {
  if (!PLAN_TYPE_IDS.includes(planType)) {
    throw new Error(`Unknown plan type: ${planType}`)
  }

  if (planType === 'custom') {
    return createDraft({
      city,
      startDate,
      endDate,
      planType
    })
  }

  return generateTemplateDraft({
    city,
    startDate,
    endDate,
    planType
  })
}

module.exports = {
  PLAN_TYPES,
  createRouteForPlan
}
