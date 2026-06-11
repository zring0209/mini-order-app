/**
 * 购物车管理模块
 * 独立的 Cart 类，提供完整的购物车功能
 * 支持 Storage 持久化，页面刷新后购物车数据不丢失
 *
 * 使用方式：
 *   const Cart = require('../../utils/cart')
 *   const cart = new Cart()
 *   cart.addItem(product, { '规格': '大杯' }, ['珍珠'], 1)
 *   const totalPrice = cart.getTotalPrice()
 *   const count = cart.getCount()
 */

const { calculateItemPrice, generateId } = require('./util')

/** Storage 存储键名 */
const STORAGE_KEY = 'mini_order_cart'

/**
 * 购物车类
 * 管理购物车中的商品项，支持增删改查和持久化
 */
class Cart {
  constructor() {
    /** @type {Array<CartItem>} 购物车商品列表 */
    this.items = []
    /** @type {string} 当前选择的门店ID */
    this.storeId = ''

    // 初始化时从 Storage 恢复数据
    this._loadFromStorage()
  }

  // ==================== 核心操作 ====================

  /**
   * 添加商品到购物车
   * 如果已存在相同商品（同规格+同加料），则增加数量
   *
   * @param {Object} product - 商品对象
   * @param {Object} selectedSpecs - 已选规格 { '规格': '大杯' }
   * @param {Array<string>} selectedExtras - 已选加料 ['珍珠', '布丁']
   * @param {string} sweetness - 甜度选择
   * @param {string} temperature - 温度选择
   * @param {number} quantity - 数量，默认 1
   * @returns {Object} 添加结果 { cartItemId, isNew }
   */
  addItem(product, selectedSpecs = {}, selectedExtras = [], sweetness = '', temperature = '', quantity = 1) {
    if (!product || !product.id) {
      console.error('[Cart] addItem: 商品信息无效')
      return { cartItemId: null, isNew: false }
    }

    // 查找是否已存在相同配置的商品
    const existingItem = this._findExistingItem(product.id, selectedSpecs, selectedExtras, sweetness, temperature)

    if (existingItem) {
      // 已存在则增加数量
      existingItem.quantity += quantity
      this._saveToStorage()
      return { cartItemId: existingItem.cartItemId, isNew: false }
    }

    // 计算单价
    const unitPrice = calculateItemPrice(product, selectedSpecs, selectedExtras)

    // 创建新的购物车项
    const cartItem = {
      cartItemId: generateId('CI'),
      productId: product.id,
      name: product.name,
      image: product.image,
      categoryId: product.categoryId,
      categoryName: product.categoryName,
      price: product.price,
      specs: selectedSpecs,
      extras: selectedExtras,
      sweetness: sweetness,
      temperature: temperature,
      quantity: quantity,
      unitPrice: unitPrice,
      totalPrice: unitPrice * quantity,
      addedAt: new Date().toISOString()
    }

    this.items.push(cartItem)
    this._saveToStorage()

    return { cartItemId: cartItem.cartItemId, isNew: true }
  }

  /**
   * 从购物车移除商品
   * @param {string} cartItemId - 购物车项ID
   * @returns {boolean} 是否移除成功
   */
  removeItem(cartItemId) {
    const index = this.items.findIndex(item => item.cartItemId === cartItemId)
    if (index === -1) {
      console.warn(`[Cart] removeItem: 未找到 cartItemId=${cartItemId}`)
      return false
    }

    this.items.splice(index, 1)
    this._saveToStorage()
    return true
  }

  /**
   * 更新商品数量
   * @param {string} cartItemId - 购物车项ID
   * @param {number} quantity - 新数量（若 <= 0 则自动移除）
   * @returns {boolean} 是否更新成功
   */
  updateQuantity(cartItemId, quantity) {
    const item = this.items.find(item => item.cartItemId === cartItemId)
    if (!item) {
      console.warn(`[Cart] updateQuantity: 未找到 cartItemId=${cartItemId}`)
      return false
    }

    if (quantity <= 0) {
      return this.removeItem(cartItemId)
    }

    item.quantity = quantity
    item.totalPrice = item.unitPrice * quantity
    this._saveToStorage()
    return true
  }

  /**
   * 清空购物车
   */
  clear() {
    this.items = []
    this.storeId = ''
    this._saveToStorage()
  }

  // ==================== 查询方法 ====================

  /**
   * 获取购物车商品总数（所有商品数量之和）
   * @returns {number} 商品总数
   */
  getCount() {
    return this.items.reduce((sum, item) => sum + item.quantity, 0)
  }

  /**
   * 获取购物车商品种类数
   * @returns {number} 商品种类数
   */
  getItemCount() {
    return this.items.length
  }

  /**
   * 获取购物车总价
   * @returns {number} 总价（保留两位小数）
   */
  getTotalPrice() {
    const total = this.items.reduce((sum, item) => sum + item.totalPrice, 0)
    return Math.round(total * 100) / 100
  }

  /**
   * 获取购物车原始总价（未优惠）
   * @returns {number} 原始总价
   */
  getOriginalPrice() {
    return this.getTotalPrice()
  }

  /**
   * 获取购物车所有商品项
   * @returns {Array<CartItem>} 商品列表
   */
  getItems() {
    return [...this.items]
  }

  /**
   * 根据 cartItemId 获取单个商品项
   * @param {string} cartItemId - 购物车项ID
   * @returns {CartItem|null} 商品项
   */
  getItem(cartItemId) {
    return this.items.find(item => item.cartItemId === cartItemId) || null
  }

  /**
   * 检查购物车是否为空
   * @returns {boolean}
   */
  isEmpty() {
    return this.items.length === 0
  }

  /**
   * 检查指定商品是否在购物车中
   * @param {string} productId - 商品ID
   * @returns {boolean}
   */
  hasProduct(productId) {
    return this.items.some(item => item.productId === productId)
  }

  // ==================== 门店管理 ====================

  /**
   * 设置当前选择门店
   * @param {string} storeId - 门店ID
   */
  setStore(storeId) {
    this.storeId = storeId
    this._saveToStorage()
  }

  /**
   * 获取当前选择门店ID
   * @returns {string} 门店ID
   */
  getStore() {
    return this.storeId
  }

  // ==================== 序列化与持久化 ====================

  /**
   * 将购物车数据序列化为 JSON 字符串
   * @returns {string} JSON 字符串
   */
  toJSON() {
    return JSON.stringify({
      items: this.items,
      storeId: this.storeId
    })
  }

  /**
   * 从 JSON 字符串恢复购物车数据
   * @param {string} jsonString - JSON 字符串
   * @returns {boolean} 是否恢复成功
   */
  fromJSON(jsonString) {
    try {
      const data = JSON.parse(jsonString)
      if (data && Array.isArray(data.items)) {
        this.items = data.items
        this.storeId = data.storeId || ''
        this._saveToStorage()
        return true
      }
      return false
    } catch (err) {
      console.error('[Cart] fromJSON: JSON 解析失败', err)
      return false
    }
  }

  // ==================== 内部方法 ====================

  /**
   * 查找已存在的相同配置商品
   * @param {string} productId - 商品ID
   * @param {Object} specs - 规格
   * @param {Array} extras - 加料
   * @param {string} sweetness - 甜度
   * @param {string} temperature - 温度
   * @returns {CartItem|null}
   * @private
   */
  _findExistingItem(productId, specs, extras, sweetness, temperature) {
    return this.items.find(item => {
      if (item.productId !== productId) return false
      if (JSON.stringify(item.specs) !== JSON.stringify(specs)) return false
      if (JSON.stringify(item.extras) !== JSON.stringify(extras)) return false
      if (item.sweetness !== sweetness) return false
      if (item.temperature !== temperature) return false
      return true
    }) || null
  }

  /**
   * 保存购物车数据到 Storage
   * @private
   */
  _saveToStorage() {
    try {
      if (typeof wx !== 'undefined' && wx.setStorageSync) {
        wx.setStorageSync(STORAGE_KEY, {
          items: this.items,
          storeId: this.storeId
        })
      }
      // 非 wx 环境下静默跳过（纯内存模式）
    } catch (err) {
      console.error('[Cart] _saveToStorage: 存储失败', err)
    }
  }

  /**
   * 从 Storage 恢复购物车数据
   * @private
   */
  _loadFromStorage() {
    try {
      let data = null

      if (typeof wx !== 'undefined' && wx.getStorageSync) {
        data = wx.getStorageSync(STORAGE_KEY)
      }
      // 非 wx 环境下静默跳过（纯内存模式）

      if (data && Array.isArray(data.items)) {
        this.items = data.items
        this.storeId = data.storeId || ''
      }
    } catch (err) {
      console.error('[Cart] _loadFromStorage: 读取失败', err)
      // 读取失败时初始化空购物车
      this.items = []
      this.storeId = ''
    }
  }
}

/**
 * 获取购物车单例实例
 * 全局共享同一个购物车实例，避免多处创建导致数据不同步
 * @returns {Cart} 购物车单例
 */
let cartInstance = null

function getCartInstance() {
  if (!cartInstance) {
    cartInstance = new Cart()
  }
  return cartInstance
}

module.exports = {
  Cart,
  getCartInstance
}
