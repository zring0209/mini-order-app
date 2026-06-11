/**
 * 优惠券数据模块
 * 包含满减、折扣、免费加料、新人专享等多种类型
 */

const coupons = [
  {
    id: 'CPN001',
    name: '新人专享 - 满30减10',
    type: '新人专享',
    condition: '满30元可用',
    minAmount: 30,
    discount: 10,
    discountType: '满减',
    validPeriod: {
      start: '2026-06-01',
      end: '2026-07-31'
    },
    isUsed: false,
    isExpired: false,
    description: '新用户首单满30元立减10元，不可与其他优惠叠加使用',
    scope: '全场通用'
  },
  {
    id: 'CPN002',
    name: '下午茶时光 - 满25减8',
    type: '满减',
    condition: '满25元可用（14:00-17:00）',
    minAmount: 25,
    discount: 8,
    discountType: '满减',
    validPeriod: {
      start: '2026-06-01',
      end: '2026-06-30'
    },
    isUsed: false,
    isExpired: false,
    description: '每日14:00-17:00使用，满25元立减8元',
    scope: '全场通用'
  },
  {
    id: 'CPN003',
    name: '鲜果茶8折券',
    type: '折扣',
    condition: '鲜果茶品类可用',
    minAmount: 0,
    discount: 0.8,
    discountType: '折扣',
    validPeriod: {
      start: '2026-06-01',
      end: '2026-06-15'
    },
    isUsed: false,
    isExpired: false,
    description: '鲜果茶系列全场8折，每单限用一张',
    scope: '鲜果茶'
  },
  {
    id: 'CPN004',
    name: '免费加料券',
    type: '免费加料',
    condition: '任意饮品可用',
    minAmount: 0,
    discount: 0,
    discountType: '免费加料',
    validPeriod: {
      start: '2026-06-01',
      end: '2026-07-15'
    },
    isUsed: false,
    isExpired: false,
    description: '可免费添加一份小料（珍珠/椰果/布丁/仙草/红豆任选其一）',
    scope: '全场饮品'
  },
  {
    id: 'CPN005',
    name: '周末畅饮 - 满50减15',
    type: '满减',
    condition: '满50元可用（周六日）',
    minAmount: 50,
    discount: 15,
    discountType: '满减',
    validPeriod: {
      start: '2026-06-07',
      end: '2026-06-30'
    },
    isUsed: false,
    isExpired: false,
    description: '仅限周六日使用，满50元立减15元',
    scope: '全场通用'
  },
  {
    id: 'CPN006',
    name: '会员专享 - 9折券',
    type: '折扣',
    condition: '会员专属',
    minAmount: 0,
    discount: 0.9,
    discountType: '折扣',
    validPeriod: {
      start: '2026-06-01',
      end: '2026-06-30'
    },
    isUsed: false,
    isExpired: false,
    description: '金卡及以上会员专享全场9折优惠',
    scope: '全场通用'
  },
  {
    id: 'CPN007',
    name: '双人同行 - 第二杯半价',
    type: '折扣',
    condition: '购买2杯及以上',
    minAmount: 0,
    discount: 0.5,
    discountType: '折扣',
    validPeriod: {
      start: '2026-05-20',
      end: '2026-06-20'
    },
    isUsed: true,
    isExpired: false,
    description: '购买2杯及以上饮品，第二杯半价（按较低价格计算）',
    scope: '全场饮品'
  },
  {
    id: 'CPN008',
    name: '生日特惠 - 免费升杯',
    type: '免费加料',
    condition: '生日当月可用',
    minAmount: 0,
    discount: 0,
    discountType: '免费加料',
    validPeriod: {
      start: '2026-06-01',
      end: '2026-06-30'
    },
    isUsed: false,
    isExpired: false,
    description: '生日当月免费升级大杯，与会员生日信息匹配后自动发放',
    scope: '全场饮品'
  },
  {
    id: 'CPN009',
    name: '满40减12（已过期）',
    type: '满减',
    condition: '满40元可用',
    minAmount: 40,
    discount: 12,
    discountType: '满减',
    validPeriod: {
      start: '2026-05-01',
      end: '2026-05-31'
    },
    isUsed: false,
    isExpired: true,
    description: '满40元立减12元，已过期',
    scope: '全场通用'
  },
  {
    id: 'CPN010',
    name: '限定特饮7折券',
    type: '折扣',
    condition: '限定特饮品类可用',
    minAmount: 0,
    discount: 0.7,
    discountType: '折扣',
    validPeriod: {
      start: '2026-06-10',
      end: '2026-06-25'
    },
    isUsed: false,
    isExpired: false,
    description: '限定特饮系列7折优惠，限时使用',
    scope: '限定特饮'
  }
]

/**
 * 获取所有优惠券
 * @param {Object} options - 筛选选项
 * @param {boolean} options.available - 仅获取可用优惠券
 * @param {boolean} options.used - 仅获取已使用优惠券
 * @param {boolean} options.expired - 仅获取已过期优惠券
 * @returns {Array} 优惠券列表
 */
function getCoupons(options = {}) {
  let result = [...coupons]

  if (options.available) {
    result = result.filter(c => !c.isUsed && !c.isExpired)
  }
  if (options.used) {
    result = result.filter(c => c.isUsed)
  }
  if (options.expired) {
    result = result.filter(c => c.isExpired)
  }

  return result
}

/**
 * 根据ID获取优惠券详情
 * @param {string} couponId - 优惠券ID
 * @returns {Object|null} 优惠券详情
 */
function getCouponById(couponId) {
  return coupons.find(item => item.id === couponId) || null
}

/**
 * 使用优惠券（标记为已使用）
 * @param {string} couponId - 优惠券ID
 * @returns {boolean} 是否使用成功
 */
function useCoupon(couponId) {
  const coupon = coupons.find(item => item.id === couponId)
  if (coupon && !coupon.isUsed && !coupon.isExpired) {
    coupon.isUsed = true
    return true
  }
  return false
}

module.exports = {
  coupons,
  getCoupons,
  getCouponById,
  useCoupon
}
