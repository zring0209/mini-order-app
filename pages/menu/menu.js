/**
 * 菜单页 - 页面逻辑
 * 左侧分类导航 + 右侧商品列表
 * 支持分类切换、搜索、标签筛选、购物车交互
 */

const api = require('../../utils/api')
const { getCartInstance } = require('../../utils/cart')

Page({
  data: {
    // 搜索关键词
    searchKeyword: '',
    // 当前筛选标签
    currentTag: '全部',
    // 筛选标签列表
    filterTags: ['全部', '人气推荐', '新品', '季节限定', '限时优惠'],
    // 分类列表
    categories: [],
    // 当前选中分类索引
    currentCategoryIndex: 0,
    // 当前选中分类ID
    currentCategoryId: '',
    // 商品列表（按分类分组）{ categoryId: [products] }
    categoryProducts: {},
    // 购物车信息
    cartCount: 0,
    cartTotal: 0,
    // 购物车中每个商品的数量映射 { productId: count }
    cartProductCounts: {},
    // 页面加载状态
    loading: true,
    // 搜索状态
    isSearching: false,
    // 搜索结果
    searchResults: [],
    // 右侧滚动到的分类ID（用于左侧高亮联动）
    scrollIntoCategory: '',
    // 加购动画标记
    addingProductId: ''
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
    // 每次显示时更新购物车
    if (this.cart) {
      this._updateCartInfo()
    }
  },

  // ============ 私有方法 ============

  /**
   * 加载页面全部数据
   */
  _loadPageData() {
    this.setData({ loading: true })

    return Promise.all([
      this._loadCategories()
    ]).then(() => {
      this.setData({ loading: false })
    }).catch(() => {
      this.setData({ loading: false })
      wx.showToast({ title: '加载失败', icon: 'none' })
    })
  },

  /**
   * 加载分类列表及各分类下的商品
   */
  _loadCategories() {
    return api.getCategories().then(res => {
      if (res.code === 0 && res.data) {
        const categories = res.data.list || []
        this.setData({
          categories: categories,
          currentCategoryId: categories.length > 0 ? categories[0].id : ''
        })
        // 加载每个分类下的商品
        if (categories.length > 0) {
          this._loadAllCategoryProducts(categories)
        }
      }
    })
  },

  /**
   * 加载所有分类的商品数据
   */
  _loadAllCategoryProducts(categories) {
    const promises = categories.map(cat => {
      return api.getProducts({ categoryId: cat.id }).then(res => {
        if (res.code === 0 && res.data) {
          const key = 'categoryProducts.' + cat.id
          const updateData = {}
          updateData[key] = res.data.list || []
          this.setData(updateData)
        }
      })
    })
    return Promise.all(promises)
  },

  /**
   * 更新购物车信息到页面数据
   */
  _updateCartInfo() {
    const items = this.cart.getItems()
    // 构建商品ID到数量的映射
    const cartProductCounts = {}
    items.forEach(item => {
      const count = cartProductCounts[item.productId] || 0
      cartProductCounts[item.productId] = count + item.quantity
    })

    this.setData({
      cartCount: this.cart.getCount(),
      cartTotal: this.cart.getTotalPrice(),
      cartProductCounts: cartProductCounts
    })
  },

  /**
   * 执行搜索（按名称/描述模糊匹配）
   */
  _doSearch() {
    const keyword = this.data.searchKeyword.trim()
    if (!keyword) {
      this.setData({ isSearching: false, searchResults: [] })
      return
    }

    this.setData({ isSearching: true })
    // 获取全部商品后在前端过滤
    api.getProducts({}).then(res => {
      if (res.code === 0 && res.data) {
        const allProducts = res.data.list || []
        const kw = keyword.toLowerCase()
        const filtered = allProducts.filter(p =>
          p.name.toLowerCase().includes(kw) ||
          p.description.toLowerCase().includes(kw)
        )
        this.setData({ searchResults: filtered })
      }
    })
  },

  /**
   * 按标签筛选商品
   */
  _filterByTag(tag) {
    if (tag === '全部') return

    this.setData({ isSearching: true })
    api.getProducts({}).then(res => {
      if (res.code === 0 && res.data) {
        const allProducts = res.data.list || []
        const filtered = allProducts.filter(p =>
          p.tags && p.tags.includes(tag)
        )
        this.setData({ searchResults: filtered })
      }
    })
  },

  /**
   * 获取当前显示的商品列表（搜索结果或当前分类商品）
   */
  _getCurrentProductList() {
    if (this.data.isSearching) {
      return this.data.searchResults
    }
    return this.data.categoryProducts[this.data.currentCategoryId] || []
  },

  // ============ 事件处理 ============

  /**
   * 搜索输入事件
   */
  onSearchInput(e) {
    this.setData({ searchKeyword: e.detail.value })
  },

  /**
   * 搜索确认事件
   */
  onSearchConfirm() {
    this._doSearch()
  },

  /**
   * 清空搜索
   */
  onSearchClear() {
    this.setData({
      searchKeyword: '',
      isSearching: false,
      searchResults: [],
      currentTag: '全部'
    })
  },

  /**
   * 筛选标签点击
   */
  onFilterTagTap(e) {
    const tag = e.currentTarget.dataset.tag
    this.setData({ currentTag: tag })

    if (tag === '全部') {
      this.setData({ isSearching: false, searchResults: [] })
    } else {
      this._filterByTag(tag)
    }
  },

  /**
   * 左侧分类点击
   */
  onCategoryTap(e) {
    const index = e.currentTarget.dataset.index
    const categoryId = e.currentTarget.dataset.id
    this.setData({
      currentCategoryIndex: index,
      currentCategoryId: categoryId,
      scrollIntoCategory: 'category-' + categoryId
    })
  },

  /**
   * 右侧商品列表滚动 -> 左侧分类联动
   */
  onProductScroll(e) {
    const scrollTop = e.detail.scrollTop
    const categories = this.data.categories
    const categoryProducts = this.data.categoryProducts

    // 估算每个分类区域的高度
    let accumulatedHeight = 0
    const itemHeight = 200
    const titleHeight = 80

    for (let i = 0; i < categories.length; i++) {
      const catId = categories[i].id
      const products = categoryProducts[catId] || []
      const sectionHeight = titleHeight + products.length * itemHeight

      if (scrollTop < accumulatedHeight + sectionHeight) {
        if (this.data.currentCategoryIndex !== i) {
          this.setData({
            currentCategoryIndex: i,
            currentCategoryId: catId
          })
        }
        break
      }
      accumulatedHeight += sectionHeight
    }
  },

  /**
   * 商品点击 -> 跳转详情
   */
  onProductTap(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/product-detail/product-detail?id=${id}`
    })
  },

  /**
   * 商品加购
   */
  onAddCart(e) {
    const id = e.currentTarget.dataset.id
    const products = this._getCurrentProductList()
    const product = products.find(p => p.id === id)
    if (!product) return

    // 触发加购动画
    this.setData({ addingProductId: id })
    setTimeout(() => {
      this.setData({ addingProductId: '' })
    }, 400)

    // 添加到购物车（使用默认规格）
    this.cart.addItem(product)
    this._updateCartInfo()

    wx.showToast({ title: '已加入购物车', icon: 'success', duration: 800 })
  },

  /**
   * 商品减购
   */
  onDecreaseCart(e) {
    const id = e.currentTarget.dataset.id
    const count = this.data.cartProductCounts[id] || 0
    if (count <= 0) return

    // 查找购物车中的商品并减少数量
    const items = this.cart.getItems()
    const targetItem = items.find(item => item.productId === id)
    if (targetItem) {
      if (targetItem.quantity <= 1) {
        this.cart.removeItem(targetItem.cartItemId)
      } else {
        this.cart.updateQuantity(targetItem.cartItemId, targetItem.quantity - 1)
      }
      this._updateCartInfo()
    }
  },

  /**
   * 去结算
   */
  onGoCheckout() {
    if (this.data.cartCount === 0) {
      wx.showToast({ title: '请先添加商品', icon: 'none' })
      return
    }
    wx.switchTab({ url: '/pages/cart/cart' })
  }
})
