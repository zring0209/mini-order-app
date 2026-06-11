/**
 * API 封装层
 * 使用 Mock 数据模拟后端接口，通过 Promise + setTimeout 模拟网络延迟
 * 后期可无缝替换为真实 wx.request 请求
 *
 * 设计原则：
 * 1. 所有接口返回 Promise，统一使用 async/await 调用
 * 2. 模拟真实网络延迟（300-800ms），提升开发体验
 * 3. 统一响应格式 { code, data, message }
 * 4. 便于后期替换为真实 API 调用
 */

const mock = require('../mock/index')
const { generateOrderNo, generatePickupCode } = require('./util')

// ==================== 模拟延迟配置 ====================

/** 默认模拟延迟范围（毫秒） */
const DELAY_MIN = 300
const DELAY_MAX = 800

/** 支付相关接口延迟（稍长，模拟支付处理） */
const PAYMENT_DELAY_MIN = 1000
const PAYMENT_DELAY_MAX = 2000

/**
 * 生成模拟延迟
 * @param {number} min - 最小延迟（毫秒）
 * @param {number} max - 最大延迟（毫秒）
 * @returns {Promise<void>}
 */
function mockDelay(min = DELAY_MIN, max = DELAY_MAX) {
  const delay = Math.floor(Math.random() * (max - min + 1)) + min
  return new Promise(resolve => setTimeout(resolve, delay))
}

/**
 * 构造成功响应
 * @param {*} data - 响应数据
 * @param {string} message - 响应消息
 * @returns {Object} 标准响应格式
 */
function successResponse(data, message = 'success') {
  return {
    code: 0,
    data: data,
    message: message
  }
}

/**
 * 构造失败响应
 * @param {string} message - 错误消息
 * @param {number} code - 错误码
 * @returns {Object} 标准错误格式
 */
function errorResponse(message = '请求失败', code = -1) {
  return {
    code: code,
    data: null,
    message: message
  }
}

// ==================== 商品相关接口 ====================

/**
 * 获取商品列表
 * @param {Object} params - 查询参数
 * @param {string} params.categoryId - 分类ID（可选）
 * @returns {Promise<Object>} 商品列表响应
 */
async function getProducts(params = {}) {
  await mockDelay()

  try {
    const { categoryId } = params
    let productList

    if (categoryId) {
      productList = mock.getProductsByCategory(categoryId)
    } else {
      productList = mock.products
    }

    return successResponse({
      list: productList,
      total: productList.length
    })
  } catch (err) {
    return errorResponse('获取商品列表失败')
  }
}

/**
 * 获取商品详情
 * @param {string} productId - 商品ID
 * @returns {Promise<Object>} 商品详情响应
 */
async function getProductDetail(productId) {
  await mockDelay()

  try {
    if (!productId) {
      return errorResponse('商品ID不能为空', 400)
    }

    const detail = mock.getProductById(productId)
    if (!detail) {
      return errorResponse('商品不存在', 404)
    }

    return successResponse(detail)
  } catch (err) {
    return errorResponse('获取商品详情失败')
  }
}

/**
 * 获取推荐商品
 * @param {string} tag - 推荐标签（可选，默认'人气推荐'）
 * @returns {Promise<Object>} 推荐商品响应
 */
async function getRecommendedProducts(tag) {
  await mockDelay()

  try {
    const list = mock.getRecommendedProducts(tag)
    return successResponse({
      list: list,
      total: list.length
    })
  } catch (err) {
    return errorResponse('获取推荐商品失败')
  }
}

/**
 * 获取商品分类列表
 * @returns {Promise<Object>} 分类列表响应
 */
async function getCategories() {
  await mockDelay()

  try {
    return successResponse({
      list: mock.getCategories(),
      total: mock.getCategories().length
    })
  } catch (err) {
    return errorResponse('获取分类列表失败')
  }
}

// ==================== 门店相关接口 ====================

/**
 * 获取门店列表
 * @returns {Promise<Object>} 门店列表响应
 */
async function getStores() {
  await mockDelay()

  try {
    const storeList = mock.getAllStores()
    return successResponse({
      list: storeList,
      total: storeList.length
    })
  } catch (err) {
    return errorResponse('获取门店列表失败')
  }
}

/**
 * 获取门店详情
 * @param {string} storeId - 门店ID
 * @returns {Promise<Object>} 门店详情响应
 */
async function getStoreDetail(storeId) {
  await mockDelay()

  try {
    if (!storeId) {
      return errorResponse('门店ID不能为空', 400)
    }

    const detail = mock.getStoreById(storeId)
    if (!detail) {
      return errorResponse('门店不存在', 404)
    }

    return successResponse(detail)
  } catch (err) {
    return errorResponse('获取门店详情失败')
  }
}

/**
 * 获取最近门店
 * @returns {Promise<Object>} 最近门店响应
 */
async function getNearestStore() {
  await mockDelay()

  try {
    const store = mock.getNearestStore()
    return successResponse(store)
  } catch (err) {
    return errorResponse('获取最近门店失败')
  }
}

// ==================== 订单相关接口 ====================

/**
 * 创建订单
 * @param {Object} orderData - 订单数据
 * @param {string} orderData.storeId - 门店ID
 * @param {Array} orderData.items - 商品项列表
 * @param {number} orderData.totalPrice - 总价
 * @param {string} orderData.couponId - 优惠券ID（可选）
 * @param {string} orderData.remark - 备注（可选）
 * @returns {Promise<Object>} 创建订单响应
 */
async function createOrder(orderData) {
  await mockDelay(PAYMENT_DELAY_MIN, PAYMENT_DELAY_MAX)

  try {
    if (!orderData || !orderData.items || orderData.items.length === 0) {
      return errorResponse('订单商品不能为空', 400)
    }

    const store = mock.getStoreById(orderData.storeId)
    if (!store) {
      return errorResponse('门店不存在', 404)
    }

    // 生成订单号和取餐码
    const orderNo = generateOrderNo()
    const pickupCode = generatePickupCode()
    const now = new Date()
    const createdAt = now.toISOString().replace('T', ' ').substring(0, 19)

    // 预估取餐时间（15-25分钟后）
    const estimatedMinutes = 15 + Math.floor(Math.random() * 11)
    const estimatedTime = new Date(now.getTime() + estimatedMinutes * 60000)
      .toISOString()
      .replace('T', ' ')
      .substring(0, 19)

    const newOrder = {
      id: 'ORD' + Date.now(),
      orderNo: orderNo,
      storeInfo: {
        id: store.id,
        name: store.name,
        address: store.address
      },
      items: orderData.items,
      totalPrice: orderData.totalPrice,
      originalPrice: orderData.originalPrice || orderData.totalPrice,
      couponDiscount: orderData.couponDiscount || 0,
      status: '待支付',
      pickupCode: pickupCode,
      createdAt: createdAt,
      estimatedTime: estimatedTime,
      remark: orderData.remark || ''
    }

    // 将新订单添加到 mock 数据中
    mock.orders.unshift(newOrder)

    return successResponse({
      orderId: newOrder.id,
      orderNo: newOrder.orderNo,
      pickupCode: newOrder.pickupCode,
      estimatedTime: newOrder.estimatedTime
    }, '订单创建成功')
  } catch (err) {
    return errorResponse('创建订单失败')
  }
}

/**
 * 模拟支付订单
 * @param {string} orderId - 订单ID
 * @returns {Promise<Object>} 支付结果响应
 */
async function payOrder(orderId) {
  await mockDelay(PAYMENT_DELAY_MIN, PAYMENT_DELAY_MAX)

  try {
    const order = mock.getOrderById(orderId)
    if (!order) {
      return errorResponse('订单不存在', 404)
    }

    if (order.status !== '待支付') {
      return errorResponse('订单状态异常，无法支付', 400)
    }

    // 更新订单状态为制作中
    order.status = '制作中'

    return successResponse({
      orderId: order.id,
      status: order.status,
      pickupCode: order.pickupCode
    }, '支付成功')
  } catch (err) {
    return errorResponse('支付失败')
  }
}

/**
 * 获取订单列表
 * @param {Object} params - 查询参数
 * @param {string} params.status - 订单状态筛选（可选）
 * @returns {Promise<Object>} 订单列表响应
 */
async function getOrders(params = {}) {
  await mockDelay()

  try {
    const orderList = mock.getOrders(params)
    return successResponse({
      list: orderList,
      total: orderList.length
    })
  } catch (err) {
    return errorResponse('获取订单列表失败')
  }
}

/**
 * 获取订单详情
 * @param {string} orderId - 订单ID
 * @returns {Promise<Object>} 订单详情响应
 */
async function getOrderDetail(orderId) {
  await mockDelay()

  try {
    if (!orderId) {
      return errorResponse('订单ID不能为空', 400)
    }

    const detail = mock.getOrderById(orderId)
    if (!detail) {
      return errorResponse('订单不存在', 404)
    }

    return successResponse(detail)
  } catch (err) {
    return errorResponse('获取订单详情失败')
  }
}

// ==================== 优惠券相关接口 ====================

/**
 * 获取优惠券列表
 * @param {Object} params - 查询参数
 * @param {boolean} params.available - 仅获取可用
 * @param {boolean} params.used - 仅获取已使用
 * @param {boolean} params.expired - 仅获取已过期
 * @returns {Promise<Object>} 优惠券列表响应
 */
async function getCoupons(params = {}) {
  await mockDelay()

  try {
    const couponList = mock.getCoupons(params)
    return successResponse({
      list: couponList,
      total: couponList.length
    })
  } catch (err) {
    return errorResponse('获取优惠券列表失败')
  }
}

/**
 * 使用优惠券
 * @param {string} couponId - 优惠券ID
 * @returns {Promise<Object>} 使用结果响应
 */
async function useCoupon(couponId) {
  await mockDelay()

  try {
    if (!couponId) {
      return errorResponse('优惠券ID不能为空', 400)
    }

    const success = mock.useCoupon(couponId)
    if (!success) {
      return errorResponse('优惠券不可用', 400)
    }

    return successResponse(null, '优惠券使用成功')
  } catch (err) {
    return errorResponse('使用优惠券失败')
  }
}

// ==================== 用户相关接口 ====================

/**
 * 获取用户信息
 * @returns {Promise<Object>} 用户信息响应
 */
async function getUserInfo() {
  await mockDelay()

  try {
    const info = mock.getUserInfo()
    return successResponse(info)
  } catch (err) {
    return errorResponse('获取用户信息失败')
  }
}

/**
 * 获取会员信息
 * @returns {Promise<Object>} 会员信息响应
 */
async function getMemberInfo() {
  await mockDelay()

  try {
    const info = mock.getMemberInfo()
    return successResponse(info)
  } catch (err) {
    return errorResponse('获取会员信息失败')
  }
}

/**
 * 更新会员信息（模拟）
 * @param {Object} data - 更新数据
 * @returns {Promise<Object>} 更新结果响应
 */
async function updateMember(data) {
  await mockDelay()

  try {
    // 模拟更新操作
    return successResponse(null, '会员信息更新成功')
  } catch (err) {
    return errorResponse('更新会员信息失败')
  }
}

/**
 * 获取积分信息
 * @returns {Promise<Object>} 积分信息响应
 */
async function getPoints() {
  await mockDelay()

  try {
    const points = mock.getPoints()
    const history = mock.getPointsHistory()

    return successResponse({
      points: points,
      history: history
    })
  } catch (err) {
    return errorResponse('获取积分信息失败')
  }
}

// ==================== Banner 相关接口 ====================

/**
 * 获取首页 Banner 列表
 * @returns {Promise<Object>} Banner 列表响应
 */
async function getBanners() {
  await mockDelay()

  try {
    const bannerList = mock.getBanners()
    return successResponse({
      list: bannerList,
      total: bannerList.length
    })
  } catch (err) {
    return errorResponse('获取Banner列表失败')
  }
}

module.exports = {
  // 商品接口
  getProducts,
  getProductDetail,
  getRecommendedProducts,
  getCategories,

  // 门店接口
  getStores,
  getStoreDetail,
  getNearestStore,

  // 订单接口
  createOrder,
  payOrder,
  getOrders,
  getOrderDetail,

  // 优惠券接口
  getCoupons,
  useCoupon,

  // 用户接口
  getUserInfo,
  getMemberInfo,
  updateMember,
  getPoints,

  // Banner 接口
  getBanners
}
