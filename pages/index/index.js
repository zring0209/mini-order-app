/**
 * 首页 - 页面逻辑
 * 加载门店信息、Banner、推荐商品、热门商品
 * 支持下拉刷新、分享、门店切换、购物车交互
 */

const api = require('../../utils/api')
const { getCartInstance } = require('../../utils/cart')

Page({
  data: {
    // 门店信息
    currentStore: null,
    // Banner 列表
    banners: [],
    // 推荐商品
    recommendProducts: [],
    // 热门商品（按销量排序）
    hotProducts: [],
    // 购物车信息
    cartCount: 0,
    cartTotal: 0,
    // 轮播当前索引
    swiperCurrent: 0,
    // 页面加载状态
    loading: true,
    // 功能入口列表
    functionEntries: [
      {
        id: 'pickup',
        name: '到店自提',
        icon: '📦',
        desc: '下单到店取'
      },
      {
        id: 'delivery',
        name: '外卖配送',
        icon: '🛵',
        desc: '送到您身边'
      },
      {
        id: 'group',
        name: '拼单请客',
        icon: '👥',
        desc: '和朋友一起'
      }
    ]
  },

  /** @type {Cart} 购物车实例 */
  cart: null,

  onLoad() {
    // 获取购物车单例
    this.cart = getCartInstance()
    this._updateCartInfo()

    // 加载页面数据
    this._loadPageData()
  },

  onShow() {
    // 每次显示页面时更新购物车信息（从其他页面返回时）
    if (this.cart) {
      this._updateCartInfo()
    }
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    this._loadPageData().then(() => {
      wx.stopPullDownRefresh()
    })
  },

  /**
   * 分享功能
   */
  onShareAppMessage() {
    const storeName = this.data.currentStore ? this.data.currentStore.name : '茶悦点单'
    return {
      title: `${storeName} - 一杯好茶，从这开始`,
      path: '/pages/index/index',
      imageUrl: '/images/share-cover.png'
    }
  },

  // ============ 私有方法 ============

  /**
   * 加载页面全部数据
   */
  _loadPageData() {
    this.setData({ loading: true })

    return Promise.all([
      this._loadCurrentStore(),
      this._loadBanners(),
      this._loadRecommendProducts(),
      this._loadHotProducts()
    ]).then(() => {
      this.setData({ loading: false })
    }).catch(() => {
      this.setData({ loading: false })
      wx.showToast({ title: '加载失败，请重试', icon: 'none' })
    })
  },

  /**
   * 加载当前门店信息（使用最近门店）
   */
  _loadCurrentStore() {
    return api.getNearestStore().then(res => {
      if (res.code === 0 && res.data) {
        this.setData({ currentStore: res.data })
        this.cart.setStore(res.data.id)
      }
    })
  },

  /**
   * 加载 Banner 列表
   */
  _loadBanners() {
    return api.getBanners().then(res => {
      if (res.code === 0 && res.data) {
        this.setData({ banners: res.data.list || [] })
      }
    })
  },

  /**
   * 加载推荐商品（人气推荐标签）
   */
  _loadRecommendProducts() {
    return api.getRecommendedProducts('人气推荐').then(res => {
      if (res.code === 0 && res.data) {
        // 取前 6 个作为推荐
        const list = res.data.list || []
        this.setData({ recommendProducts: list.slice(0, 6) })
      }
    })
  },

  /**
   * 加载热门商品（按销量排序取前 5）
   */
  _loadHotProducts() {
    return api.getProducts({}).then(res => {
      if (res.code === 0 && res.data) {
        const list = (res.data.list || []).slice()
        // 按销量降序排列，取前 5
        list.sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0))
        this.setData({ hotProducts: list.slice(0, 5) })
      }
    })
  },

  /**
   * 更新购物车信息到页面数据
   */
  _updateCartInfo() {
    this.setData({
      cartCount: this.cart.getCount(),
      cartTotal: this.cart.getTotalPrice()
    })
  },

  // ============ 事件处理 ============

  /**
   * 轮播图切换事件
   */
  onSwiperChange(e) {
    this.setData({
      swiperCurrent: e.detail.current
    })
  },

  /**
   * 点击 Banner 跳转
   */
  onBannerTap(e) {
    const index = e.currentTarget.dataset.index
    const banner = this.data.banners[index]
    if (!banner) return

    const linkType = banner.linkType
    const linkValue = banner.linkValue

    if (linkType === 'page') {
      wx.navigateTo({ url: linkValue })
    } else if (linkType === 'category') {
      wx.switchTab({ url: '/pages/menu/menu' })
    } else if (linkType === 'product') {
      wx.navigateTo({ url: `/pages/product-detail/product-detail?id=${linkValue}` })
    } else if (linkType === 'coupon') {
      wx.navigateTo({ url: '/pages/coupon/coupon' })
    }
  },

  /**
   * 点击门店选择器 -> 跳转门店列表
   */
  onStoreTap() {
    wx.navigateTo({
      url: '/pages/store-list/store-list'
    })
  },

  /**
   * 点击功能入口
   */
  onFunctionEntryTap(e) {
    const id = e.currentTarget.dataset.id
    if (id === 'pickup' || id === 'delivery') {
      wx.switchTab({ url: '/pages/menu/menu' })
    } else if (id === 'group') {
      wx.showToast({ title: '拼单功能即将上线', icon: 'none' })
    }
  },

  /**
   * 点击推荐商品 -> 跳转商品详情
   */
  onRecommendProductTap(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/product-detail/product-detail?id=${id}`
    })
  },

  /**
   * 点击热门商品 -> 跳转商品详情
   */
  onHotProductTap(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/product-detail/product-detail?id=${id}`
    })
  },

  /**
   * 推荐商品快速加购
   */
  onRecommendAddCart(e) {
    const id = e.currentTarget.dataset.id
    const product = this.data.recommendProducts.find(p => p.id === id)
    if (product) {
      this.cart.addItem(product)
      this._updateCartInfo()
      wx.showToast({ title: '已加入购物车', icon: 'success', duration: 1000 })
    }
  },

  /**
   * 热门商品快速加购
   */
  onHotAddCart(e) {
    const id = e.currentTarget.dataset.id
    const product = this.data.hotProducts.find(p => p.id === id)
    if (product) {
      this.cart.addItem(product)
      this._updateCartInfo()
      wx.showToast({ title: '已加入购物车', icon: 'success', duration: 1000 })
    }
  },

  /**
   * 点击底部购物车栏 -> 跳转购物车页面
   */
  onCartTap() {
    if (this.data.cartCount === 0) {
      wx.switchTab({ url: '/pages/menu/menu' })
    } else {
      wx.switchTab({ url: '/pages/cart/cart' })
    }
  },

  /**
   * 查看全部热门商品
   */
  onViewAllHot() {
    wx.switchTab({ url: '/pages/menu/menu' })
  }
})
