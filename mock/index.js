/**
 * Mock 数据统一入口
 * 集中导出所有模拟数据模块，方便统一引用
 *
 * 使用方式：
 *   const mock = require('../../mock/index')
 *   const products = mock.products
 *   const stores = mock.stores
 */

// 商品相关
const products = require('./products')
const { getProductsByCategory, getProductById, getRecommendedProducts, getCategories } = products

// 门店相关
const stores = require('./stores')
const { getAllStores, getStoreById, getNearestStore, getOpenStores } = stores

// 优惠券相关
const coupons = require('./coupons')
const { getCoupons, getCouponById, useCoupon } = coupons

// 订单相关
const orders = require('./orders')
const { getOrders, getOrderById, getOrderByNo } = orders

// Banner 相关
const banners = require('./banners')
const { getBanners, getBannerById } = banners

// 用户相关
const user = require('./user')
const { getUserInfo, getMemberInfo, getPoints, getPointsHistory, consumePoints, addPoints } = user

module.exports = {
  // 商品模块
  products: products.products,
  categories: products.categories,
  getProductsByCategory,
  getProductById,
  getRecommendedProducts,
  getCategories,

  // 门店模块
  stores: stores.stores,
  getAllStores,
  getStoreById,
  getNearestStore,
  getOpenStores,

  // 优惠券模块
  coupons: coupons.coupons,
  getCoupons,
  getCouponById,
  useCoupon,

  // 订单模块
  orders: orders.orders,
  getOrders,
  getOrderById,
  getOrderByNo,

  // Banner 模块
  banners: banners.banners,
  getBanners,
  getBannerById,

  // 用户模块
  userInfo: user.userInfo,
  memberInfo: user.memberInfo,
  getUserInfo,
  getMemberInfo,
  getPoints,
  getPointsHistory,
  consumePoints,
  addPoints
}
