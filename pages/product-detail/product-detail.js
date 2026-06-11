/**
 * 商品详情页 - 页面逻辑
 *
 * 功能模块：
 * 1. 商品信息加载与展示
 * 2. 规格选择（单选组，支持价格差）
 * 3. 加料选择（多选，最多3个）
 * 4. 甜度/温度选择
 * 5. 数量选择
 * 6. 实时价格计算
 * 7. 加入购物车 / 立即购买
 * 8. 收藏功能
 * 9. 分享功能
 */

const api = require('../../utils/api')
const { getCartInstance } = require('../../utils/cart')
const { formatPrice, calculateItemPrice } = require('../../utils/util')

Page({
  data: {
    // ==================== 商品数据 ====================
    /** 商品详情 */
    product: null,
    /** 商品图片列表（swiper 用） */
    imageList: [],
    /** 当前 swiper 索引 */
    currentImageIndex: 0,
    /** 页面加载状态 */
    loading: true,

    // ==================== 规格选择 ====================
    /** 已选规格 { '规格名': '选项名' } */
    selectedSpecs: {},
    // ==================== 加料选择 ====================
    /** 已选加料索引数组 */
    selectedExtras: [],
    /** 扁平化的加料列表 [{name, price, globalIndex}] */
    flattenedExtras: [],

    // ==================== 甜度/温度 ====================
    /** 已选甜度 */
    selectedSweetness: '',
    /** 已选温度 */
    selectedTemperature: '',

    // ==================== 数量 ====================
    /** 购买数量 */
    quantity: 1,

    // ==================== 价格 ====================
    /** 当前计算单价（基础价 + 规格加价 + 加料加价） */
    currentUnitPrice: 0,
    /** 当前总价（单价 x 数量） */
    currentTotalPrice: 0,

    // ==================== 购物车 ====================
    /** 购物车商品总数 */
    cartCount: 0,

    // ==================== 收藏 ====================
    /** 是否已收藏 */
    isFavorited: false,

    // ==================== UI 状态 ====================
    /** 是否显示规格面板（底部弹出） */
    showSpecPanel: false,
    /** 加购动画 */
    addingAnimation: false
  },

  /** @type {Cart} 购物车单例 */
  cart: null,

  // ==================== 生命周期 ====================

  /**
   * 页面加载 - 接收商品ID参数
   */
  onLoad(options) {
    // 获取购物车单例
    this.cart = getCartInstance()
    this._updateCartCount()

    // 接收商品ID
    const productId = options.id || options.productId
    if (productId) {
      this._loadProductDetail(productId)
    } else {
      wx.showToast({ title: '商品不存在', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 1500)
    }
  },

  /**
   * 页面显示 - 更新购物车数量
   */
  onShow() {
    if (this.cart) {
      this._updateCartCount()
    }
  },

  /**
   * 分享功能
   */
  onShareAppMessage() {
    const product = this.data.product
    if (!product) return { title: '好喝的奶茶', path: '/pages/index/index' }

    return {
      title: `${product.name} - 茶悦点单`,
      path: `/pages/product-detail/product-detail?id=${product.id}`,
      imageUrl: product.image
    }
  },

  // ==================== 数据加载 ====================

  /**
   * 加载商品详情
   * @param {string} productId - 商品ID
   */
  _loadProductDetail(productId) {
    this.setData({ loading: true })

    api.getProductDetail(productId).then(res => {
      if (res.code === 0 && res.data) {
        const product = res.data

        // 构建图片列表（使用商品图片 + 模拟多图）
        const imageList = this._buildImageList(product)

        // 初始化默认选择
        const selectedSpecs = this._initDefaultSpecs(product)
        const selectedSweetness = (product.sweetness && product.sweetness.length > 0)
          ? product.sweetness[Math.min(2, product.sweetness.length - 1)] // 默认五分糖
          : ''
        const selectedTemperature = (product.temperature && product.temperature.length > 0)
          ? product.temperature[1] || product.temperature[0] // 默认少冰
          : ''

        this.setData({
          product: product,
          imageList: imageList,
          selectedSpecs: selectedSpecs,
          selectedSweetness: selectedSweetness,
          selectedTemperature: selectedTemperature,
          flattenedExtras: this._buildFlattenedExtras(product),
          loading: false
        })

        // 计算初始价格
        this._calculatePrice()
      } else {
        this.setData({ loading: false })
        wx.showToast({ title: res.message || '商品不存在', icon: 'none' })
      }
    }).catch(() => {
      this.setData({ loading: false })
      wx.showToast({ title: '加载失败', icon: 'none' })
    })
  },

  /**
   * 构建商品图片列表（模拟多图轮播）
   * @param {Object} product - 商品对象
   * @returns {Array} 图片URL列表
   */
  _buildImageList(product) {
    // 主图 + 模拟2张详情图
    const images = [product.image]
    if (product.image) {
      // 添加模拟详情图（实际项目中应从接口获取）
      images.push(product.image) // 模拟第二张图
      images.push(product.image) // 模拟第三张图
    }
    return images
  },

  /**
   * 初始化默认规格选择（每组选第一个选项）
   * @param {Object} product - 商品对象
   * @returns {Object} 默认规格 { '规格名': '选项名' }
   */
  _initDefaultSpecs(product) {
    const selectedSpecs = {}
    if (product.specs) {
      product.specs.forEach(spec => {
        if (spec.options && spec.options.length > 0) {
          selectedSpecs[spec.name] = spec.options[0]
        }
      })
    }
    return selectedSpecs
  },

  /**
   * 构建扁平化的加料列表
   * 将多组加料合并为一个扁平数组，每个元素带全局索引
   * @param {Object} product - 商品对象
   * @returns {Array} [{name, price, globalIndex}]
   */
  _buildFlattenedExtras(product) {
    if (!product || !product.extras || product.extras.length === 0) return []

    const flattened = []
    let globalIndex = 0
    product.extras.forEach(extraGroup => {
      if (extraGroup.options) {
        extraGroup.options.forEach((option, optIdx) => {
          flattened.push({
            name: option,
            price: extraGroup.prices ? extraGroup.prices[optIdx] || 0 : 0,
            globalIndex: globalIndex
          })
          globalIndex++
        })
      }
    })
    return flattened
  },

  // ==================== 价格计算 ====================

  /**
   * 计算当前价格
   * 单价 = 基础价 + 规格加价 + 加料加价
   * 总价 = 单价 x 数量
   */
  _calculatePrice() {
    const { product, selectedSpecs, selectedExtras, quantity } = this.data
    if (!product) return

    // 构建已选加料名称数组（从索引映射到名称）
    const selectedExtraNames = this._getSelectedExtraNames()

    // 使用工具函数计算单价
    const unitPrice = calculateItemPrice(product, selectedSpecs, selectedExtraNames)
    const totalPrice = unitPrice * quantity

    this.setData({
      currentUnitPrice: unitPrice,
      currentTotalPrice: totalPrice
    })
  },

  /**
   * 获取已选加料的名称数组
   * @returns {Array<string>} 加料名称列表
   */
  _getSelectedExtraNames() {
    const { flattenedExtras, selectedExtras } = this.data
    if (!flattenedExtras || flattenedExtras.length === 0) return []

    return flattenedExtras
      .filter(item => selectedExtras.includes(item.globalIndex))
      .map(item => item.name)
  },

  // ==================== 购物车操作 ====================

  /**
   * 更新购物车数量显示
   */
  _updateCartCount() {
    this.setData({
      cartCount: this.cart.getCount()
    })
  },

  /**
   * 加入购物车
   */
  _addToCart() {
    const { product, selectedSpecs, selectedSweetness, selectedTemperature, quantity } = this.data
    if (!product) return

    const selectedExtraNames = this._getSelectedExtraNames()

    // 调用购物车 addItem
    const result = this.cart.addItem(
      product,
      selectedSpecs,
      selectedExtraNames,
      selectedSweetness,
      selectedTemperature,
      quantity
    )

    // 更新购物车数量
    this._updateCartCount()

    // 播放加购动画
    this.setData({ addingAnimation: true })
    setTimeout(() => {
      this.setData({ addingAnimation: false })
    }, 400)

    // 提示
    if (result.isNew) {
      wx.showToast({ title: '已加入购物车', icon: 'success', duration: 1000 })
    } else {
      wx.showToast({ title: '数量已更新', icon: 'success', duration: 1000 })
    }
  },

  // ==================== 事件处理 ====================

  /**
   * Swiper 切换事件
   */
  onSwiperChange(e) {
    this.setData({
      currentImageIndex: e.detail.current
    })
  },

  /**
   * 规格选项点击（单选）
   */
  onSpecOptionTap(e) {
    const { specName, optionIndex } = e.currentTarget.dataset
    const { product } = this.data
    if (!product || !product.specs) return

    // 找到对应的规格组
    const specGroup = product.specs.find(s => s.name === specName)
    if (!specGroup) return

    // 更新选中项
    const selectedOption = specGroup.options[optionIndex]
    const key = `selectedSpecs.${specName}`
    this.setData({
      [key]: selectedOption
    })

    // 重新计算价格
    this._calculatePrice()
  },

  /**
   * 加料选项点击（多选，最多3个）
   */
  onExtraOptionTap(e) {
    const { extraIndex } = e.currentTarget.dataset
    const { selectedExtras } = this.data

    const index = selectedExtras.indexOf(extraIndex)

    if (index >= 0) {
      // 已选中 -> 取消选中
      selectedExtras.splice(index, 1)
    } else {
      // 未选中 -> 检查是否超过上限
      if (selectedExtras.length >= 3) {
        wx.showToast({ title: '最多选择3个加料', icon: 'none' })
        return
      }
      selectedExtras.push(extraIndex)
    }

    this.setData({ selectedExtras: selectedExtras })
    // 重新计算价格
    this._calculatePrice()
  },

  /**
   * 甜度选择
   */
  onSweetnessTap(e) {
    const { value } = e.currentTarget.dataset
    this.setData({ selectedSweetness: value })
  },

  /**
   * 温度选择
   */
  onTemperatureTap(e) {
    const { value } = e.currentTarget.dataset
    this.setData({ selectedTemperature: value })
  },

  /**
   * 数量减少
   */
  onQuantityMinus() {
    if (this.data.quantity <= 1) return
    this.setData({
      quantity: this.data.quantity - 1
    })
    this._calculatePrice()
  },

  /**
   * 数量增加
   */
  onQuantityPlus() {
    if (this.data.quantity >= 99) {
      wx.showToast({ title: '最多购买99份', icon: 'none' })
      return
    }
    this.setData({
      quantity: this.data.quantity + 1
    })
    this._calculatePrice()
  },

  /**
   * 手动输入数量
   */
  onQuantityInput(e) {
    let val = parseInt(e.detail.value) || 1
    if (val < 1) val = 1
    if (val > 99) val = 99
    this.setData({ quantity: val })
    this._calculatePrice()
  },

  /**
   * 加入购物车按钮
   */
  onAddToCart() {
    this._addToCart()
  },

  /**
   * 立即购买按钮
   * 先加入购物车，再跳转结算页
   */
  onBuyNow() {
    this._addToCart()
    wx.switchTab({ url: '/pages/cart/cart' })
  },

  /**
   * 收藏/取消收藏
   */
  onToggleFavorite() {
    const { isFavorited, product } = this.data
    this.setData({ isFavorited: !isFavorited })
    wx.showToast({
      title: isFavorited ? '已取消收藏' : '已收藏',
      icon: 'success',
      duration: 1000
    })
  },

  /**
   * 跳转购物车页
   */
  onGoToCart() {
    wx.switchTab({ url: '/pages/cart/cart' })
  },

  /**
   * 预览商品大图
   */
  onPreviewImage(e) {
    const { url } = e.currentTarget.dataset
    wx.previewImage({
      current: url,
      urls: this.data.imageList
    })
  }
})
