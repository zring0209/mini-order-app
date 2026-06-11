/**
 * 订单列表页 - 页面逻辑
 * 支持按状态筛选、下拉刷新、上拉加载更多
 * 订单操作：继续支付、确认取餐、再来一单、删除订单
 */

const api = require('../../utils/api')
const { getCartInstance } = require('../../utils/cart')
const { formatPrice, formatTime, showToast, showLoading, hideLoading, showModal } = require('../../utils/util')

Page({
  data: {
    // Tab 配置
    tabs: [
      { key: 'all', name: '全部' },
      { key: '待支付', name: '待支付' },
      { key: '制作中', name: '制作中' },
      { key: '待取餐', name: '待取餐' },
      { key: '已完成', name: '已完成' }
    ],
    // 当前选中的 Tab
    currentTab: 'all',
    // 当前 Tab 索引（用于 scroll-into-view）
    currentTabIndex: 0,
    // 订单列表
    orderList: [],
    // 是否正在加载
    loading: true,
    // 是否还有更多数据
    hasMore: true,
    // 是否正在加载更多
    loadingMore: false,
    // 页码
    page: 1,
    // 每页数量
    pageSize: 10,
    // 空状态
    isEmpty: false,
    // 操作中状态（防止重复点击）
    actionLoading: false
  },

  /** @type {Cart} 购物车实例 */
  cart: null,

  onLoad(options) {
    // 获取购物车单例（再来一单功能需要）
    this.cart = getCartInstance()

    // 接收 Tab 参数（从其他页面跳转时指定状态）
    if (options.tab) {
      this.setData({ currentTab: options.tab })
      const tabIndex = this.data.tabs.findIndex(t => t.key === options.tab)
      if (tabIndex >= 0) {
        this.setData({ currentTabIndex: tabIndex })
      }
    }

    // 加载订单列表
    this._loadOrders()
  },

  onShow() {
    // 每次显示时刷新列表（支付完成后返回）
    if (!this.data.loading) {
      this._refreshOrders()
    }
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    this.setData({ page: 1, hasMore: true })
    this._loadOrders().then(() => {
      wx.stopPullDownRefresh()
    })
  },

  /**
   * 上拉加载更多
   */
  onReachBottom() {
    if (this.data.hasMore && !this.data.loadingMore) {
      this._loadMoreOrders()
    }
  },

  // ==================== 私有方法 ====================

  /**
   * 加载订单列表（首次加载 / 刷新）
   */
  _loadOrders() {
    this.setData({ loading: true, isEmpty: false })

    const params = {}
    if (this.data.currentTab !== 'all') {
      params.status = this.data.currentTab
    }

    return api.getOrders(params).then(res => {
      if (res.code === 0 && res.data) {
        const list = res.data.list || []
        this.setData({
          orderList: list,
          loading: false,
          isEmpty: list.length === 0,
          hasMore: list.length >= this.data.pageSize,
          page: 1
        })
      } else {
        this.setData({ loading: false, isEmpty: true })
      }
    }).catch(() => {
      this.setData({ loading: false })
      showToast('加载失败')
    })
  },

  /**
   * 刷新订单列表（静默刷新，不显示 loading）
   */
  _refreshOrders() {
    const params = {}
    if (this.data.currentTab !== 'all') {
      params.status = this.data.currentTab
    }

    api.getOrders(params).then(res => {
      if (res.code === 0 && res.data) {
        const list = res.data.list || []
        this.setData({
          orderList: list,
          isEmpty: list.length === 0,
          hasMore: list.length >= this.data.pageSize
        })
      }
    })
  },

  /**
   * 加载更多订单
   */
  _loadMoreOrders() {
    this.setData({ loadingMore: true })
    const nextPage = this.data.page + 1

    const params = {}
    if (this.data.currentTab !== 'all') {
      params.status = this.data.currentTab
    }

    api.getOrders(params).then(res => {
      if (res.code === 0 && res.data) {
        const newList = res.data.list || []
        // 模拟分页：取第 page 页之后的数据
        const start = (nextPage - 1) * this.data.pageSize
        const end = start + this.data.pageSize
        const pageData = newList.slice(start, end)

        this.setData({
          orderList: [...this.data.orderList, ...pageData],
          loadingMore: false,
          hasMore: pageData.length >= this.data.pageSize,
          page: nextPage
        })
      } else {
        this.setData({ loadingMore: false, hasMore: false })
      }
    }).catch(() => {
      this.setData({ loadingMore: false })
    })
  },

  /**
   * 获取订单商品缩略信息（最多展示3个）
   * @param {Array} items - 商品列表
   * @returns {Array} 缩略列表
   */
  _getItemSummary(items) {
    if (!items || items.length === 0) return []
    // 最多展示3个商品
    const showItems = items.slice(0, 3)
    return showItems.map(item => ({
      name: item.name,
      image: item.image,
      quantity: item.quantity,
      specs: item.specs,
      extras: item.extras
    }))
  },

  /**
   * 获取状态标签样式类名
   * @param {string} status - 订单状态
   * @returns {string} 样式类名
   */
  _getStatusClass(status) {
    const classMap = {
      '待支付': 'status-pending',
      '制作中': 'status-making',
      '待取餐': 'status-ready',
      '已完成': 'status-done',
      '已取消': 'status-cancelled'
    }
    return classMap[status] || ''
  },

  // ==================== 事件处理 ====================

  /**
   * 切换 Tab
   */
  onTabChange(e) {
    const tab = e.currentTarget.dataset.tab
    const index = e.currentTarget.dataset.index

    if (tab === this.data.currentTab) return

    this.setData({
      currentTab: tab,
      currentTabIndex: index,
      orderList: [],
      page: 1,
      hasMore: true,
      isEmpty: false
    })

    this._loadOrders()
  },

  /**
   * 点击订单卡片 -> 跳转订单详情
   */
  onOrderTap(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/order-detail/order-detail?orderId=${id}`
    })
  },

  /**
   * 继续支付（待支付订单）
   */
  async onPayOrder(e) {
    const id = e.currentTarget.dataset.id
    if (this.data.actionLoading) return

    this.setData({ actionLoading: true })
    showLoading('正在支付...')

    try {
      const res = await api.payOrder(id)
      hideLoading()

      if (res.code === 0) {
        showToast('支付成功', 'success')
        // 刷新列表
        this._refreshOrders()
      } else {
        showToast(res.message || '支付失败')
      }
    } catch (err) {
      hideLoading()
      showToast('支付失败')
    }

    this.setData({ actionLoading: false })
  },

  /**
   * 确认取餐（待取餐订单）
   */
  async onConfirmPickup(e) {
    const id = e.currentTarget.dataset.id
    if (this.data.actionLoading) return

    const confirmed = await showModal('确认已取餐？', '取餐确认')
    if (!confirmed) return

    this.setData({ actionLoading: true })

    try {
      // 模拟确认取餐：通过 mock 直接更新状态
      const mock = require('../../mock/index')
      const order = mock.getOrderById(id)
      if (order) {
        order.status = '已完成'
        showToast('已确认取餐', 'success')
        this._refreshOrders()
      } else {
        showToast('订单不存在')
      }
    } catch (err) {
      showToast('操作失败')
    }

    this.setData({ actionLoading: false })
  },

  /**
   * 再来一单（已完成订单）
   */
  onReorder(e) {
    const id = e.currentTarget.dataset.id
    const order = this.data.orderList.find(o => o.id === id)
    if (!order || !order.items) return

    // 将订单商品重新加入购物车
    order.items.forEach(item => {
      this.cart.addItem(
        { id: item.productId, name: item.name, image: item.image, price: item.price },
        item.specs || {},
        item.extras || [],
        item.sweetness || '',
        item.temperature || '',
        item.quantity || 1
      )
    })

    showToast('已加入购物车', 'success')

    // 跳转到菜单页
    setTimeout(() => {
      wx.switchTab({ url: '/pages/menu/menu' })
    }, 1000)
  },

  /**
   * 删除订单（已取消/已完成）
   */
  async onDeleteOrder(e) {
    const id = e.currentTarget.dataset.id
    if (this.data.actionLoading) return

    const confirmed = await showModal('确定要删除该订单吗？', '删除订单')
    if (!confirmed) return

    this.setData({ actionLoading: true })

    try {
      // 从列表中移除（模拟删除）
      const orderList = this.data.orderList.filter(o => o.id !== id)
      this.setData({
        orderList,
        isEmpty: orderList.length === 0
      })
      showToast('订单已删除')
    } catch (err) {
      showToast('删除失败')
    }

    this.setData({ actionLoading: false })
  },

  /**
   * 取消订单（待支付订单）
   */
  async onCancelOrder(e) {
    const id = e.currentTarget.dataset.id
    if (this.data.actionLoading) return

    const confirmed = await showModal('确定要取消该订单吗？', '取消订单')
    if (!confirmed) return

    this.setData({ actionLoading: true })

    try {
      // 模拟取消订单
      const mock = require('../../mock/index')
      const order = mock.getOrderById(id)
      if (order) {
        order.status = '已取消'
        order.cancelReason = '用户主动取消'
        showToast('订单已取消')
        this._refreshOrders()
      } else {
        showToast('订单不存在')
      }
    } catch (err) {
      showToast('操作失败')
    }

    this.setData({ actionLoading: false })
  },

  /**
   * 跳转到菜单页（空状态按钮）
   */
  onGoMenu() {
    wx.switchTab({ url: '/pages/menu/menu' })
  }
})
