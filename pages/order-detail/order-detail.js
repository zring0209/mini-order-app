/**
 * 订单详情页 - 页面逻辑
 * 展示订单完整信息、取餐码、制作进度、操作按钮
 * 支持状态追踪：待支付 → 制作中 → 待取餐 → 已完成
 */

const api = require('../../utils/api')
const { getCartInstance } = require('../../utils/cart')
const { formatPrice, formatTime, showToast, showLoading, hideLoading, showModal } = require('../../utils/util')

Page({
  data: {
    // 订单ID
    orderId: '',
    // 订单详情
    order: null,
    // 订单状态
    status: '',
    // 进度步骤
    progressSteps: [],
    // 当前进度步骤索引
    currentStep: 0,
    // 制作进度信息
    queueCount: 0,          // 前面排队杯数
    estimatedWaitTime: 0,  // 预计等待时间（分钟）
    // 页面加载状态
    loading: true,
    // 操作中状态
    actionLoading: false,
    // 是否显示取餐码区域（制作中/待取餐时显示）
    showPickupCode: false,
    // 倒计时相关
    countdownText: ''
  },

  /** @type {Cart} 购物车实例 */
  cart: null,

  /** @type {number} 倒计时定时器 */
  _countdownTimer: null,

  onLoad(options) {
    // 获取购物车单例（再来一单功能需要）
    this.cart = getCartInstance()

    // 接收订单ID
    if (options.orderId) {
      this.setData({ orderId: options.orderId })
      this._loadOrderDetail()
    } else {
      this.setData({ loading: false })
      showToast('订单不存在')
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    }
  },

  onShow() {
    // 每次显示时刷新（从支付页返回等场景）
    if (this.data.orderId && !this.data.loading) {
      this._loadOrderDetail()
    }
  },

  onUnload() {
    // 页面卸载时清除定时器
    if (this._countdownTimer) {
      clearInterval(this._countdownTimer)
      this._countdownTimer = null
    }
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    this._loadOrderDetail().then(() => {
      wx.stopPullDownRefresh()
    })
  },

  // ==================== 私有方法 ====================

  /**
   * 加载订单详情
   */
  _loadOrderDetail() {
    this.setData({ loading: true })

    return api.getOrderDetail(this.data.orderId).then(res => {
      if (res.code === 0 && res.data) {
        const order = res.data
        const progressSteps = this._buildProgressSteps(order.status)
        const currentStep = this._getCurrentStepIndex(order.status)

        this.setData({
          order,
          status: order.status,
          progressSteps,
          currentStep,
          showPickupCode: ['制作中', '待取餐'].includes(order.status),
          loading: false
        })

        // 模拟制作进度数据
        this._setupProgressInfo(order)

        // 启动倒计时（待取餐状态）
        if (order.status === '待取餐') {
          this._startCountdown(order.estimatedTime)
        }
      } else {
        this.setData({ loading: false })
        showToast('订单不存在')
      }
    }).catch(() => {
      this.setData({ loading: false })
      showToast('加载失败')
    })
  },

  /**
   * 构建进度步骤数据
   * @param {string} status - 订单状态
   * @returns {Array} 进度步骤列表
   */
  _buildProgressSteps(status) {
    const steps = [
      { key: 'ordered', name: '已下单', icon: 'order' },
      { key: 'making', name: '制作中', icon: 'making' },
      { key: 'ready', name: '待取餐', icon: 'ready' },
      { key: 'done', name: '已完成', icon: 'done' }
    ]

    // 根据状态标记已完成步骤
    const statusStepMap = {
      '待支付': -1,
      '制作中': 1,
      '待取餐': 2,
      '已完成': 3,
      '已取消': -1
    }
    const completedIndex = statusStepMap[status] !== undefined ? statusStepMap[status] : -1

    return steps.map((step, index) => ({
      ...step,
      completed: index <= completedIndex,
      active: index === completedIndex
    }))
  },

  /**
   * 获取当前步骤索引
   * @param {string} status - 订单状态
   * @returns {number} 步骤索引
   */
  _getCurrentStepIndex(status) {
    const map = {
      '待支付': 0,
      '制作中': 1,
      '待取餐': 2,
      '已完成': 3,
      '已取消': 0
    }
    return map[status] || 0
  },

  /**
   * 设置制作进度信息（模拟数据）
   * @param {Object} order - 订单详情
   */
  _setupProgressInfo(order) {
    if (order.status === '制作中') {
      // 模拟排队信息
      const queueCount = Math.floor(Math.random() * 8) + 2
      const estimatedWaitTime = queueCount * 3 + Math.floor(Math.random() * 5)
      this.setData({ queueCount, estimatedWaitTime })
    } else if (order.status === '待取餐') {
      this.setData({ queueCount: 0, estimatedWaitTime: 0 })
    }
  },

  /**
   * 启动倒计时（距离预计取餐时间）
   * @param {string} estimatedTime - 预计取餐时间
   */
  _startCountdown(estimatedTime) {
    if (this._countdownTimer) {
      clearInterval(this._countdownTimer)
    }

    const updateCountdown = () => {
      const now = new Date()
      const target = new Date(estimatedTime)
      const diff = target.getTime() - now.getTime()

      if (diff <= 0) {
        this.setData({ countdownText: '已超时' })
        if (this._countdownTimer) {
          clearInterval(this._countdownTimer)
          this._countdownTimer = null
        }
        return
      }

      const minutes = Math.floor(diff / 60000)
      const seconds = Math.floor((diff % 60000) / 1000)
      this.setData({
        countdownText: `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
      })
    }

    updateCountdown()
    this._countdownTimer = setInterval(updateCountdown, 1000)
  },

  // ==================== 事件处理 ====================

  /**
   * 继续支付（待支付订单）
   */
  async onPayOrder() {
    if (this.data.actionLoading) return

    this.setData({ actionLoading: true })
    showLoading('正在支付...')

    try {
      const res = await api.payOrder(this.data.orderId)
      hideLoading()

      if (res.code === 0) {
        showToast('支付成功', 'success')
        // 刷新订单详情
        this._loadOrderDetail()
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
  async onConfirmPickup() {
    if (this.data.actionLoading) return

    const confirmed = await showModal('确认已取餐？', '取餐确认')
    if (!confirmed) return

    this.setData({ actionLoading: true })

    try {
      const mock = require('../../mock/index')
      const order = mock.getOrderById(this.data.orderId)
      if (order) {
        order.status = '已完成'
        showToast('已确认取餐', 'success')
        this._loadOrderDetail()
      }
    } catch (err) {
      showToast('操作失败')
    }

    this.setData({ actionLoading: false })
  },

  /**
   * 再来一单
   */
  onReorder() {
    const order = this.data.order
    if (!order || !order.items) return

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
    setTimeout(() => {
      wx.switchTab({ url: '/pages/menu/menu' })
    }, 1000)
  },

  /**
   * 取消订单（待支付订单）
   */
  async onCancelOrder() {
    if (this.data.actionLoading) return

    const confirmed = await showModal('确定要取消该订单吗？', '取消订单')
    if (!confirmed) return

    this.setData({ actionLoading: true })

    try {
      const mock = require('../../mock/index')
      const order = mock.getOrderById(this.data.orderId)
      if (order) {
        order.status = '已取消'
        order.cancelReason = '用户主动取消'
        showToast('订单已取消')
        this._loadOrderDetail()
      }
    } catch (err) {
      showToast('操作失败')
    }

    this.setData({ actionLoading: false })
  },

  /**
   * 联系门店
   */
  onContactStore() {
    const order = this.data.order
    if (order && order.storeInfo) {
      wx.makePhoneCall({
        phoneNumber: '0755-88886601',
        fail: () => {
          showToast('拨打电话失败')
        }
      })
    }
  },

  /**
   * 复制取餐码
   */
  onCopyPickupCode() {
    const code = this.data.order ? this.data.order.pickupCode : ''
    if (!code) return

    wx.setClipboardData({
      data: code,
      success: () => {
        showToast('取餐码已复制')
      }
    })
  },

  /**
   * 返回订单列表
   */
  onBackToOrders() {
    wx.navigateBack()
  }
})
