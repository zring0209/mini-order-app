/**
 * 结算页 - 页面逻辑
 * 负责确认订单信息、选择取餐方式、优惠券、提交订单和支付
 * 完整流程：购物车 → 结算页 → 创建订单 → 支付 → 订单详情
 */

const api = require('../../utils/api')
const { getCartInstance } = require('../../utils/cart')
const { formatPrice, showToast, showLoading, hideLoading, showModal } = require('../../utils/util')

Page({
  data: {
    // 门店信息
    storeInfo: null,
    // 购物车商品列表
    cartItems: [],
    // 商品总数
    totalCount: 0,
    // 取餐方式：pickup（到店自提）/ delivery（外卖配送）
    deliveryType: 'pickup',
    // 配送地址（外卖模式）
    addressInfo: null,
    // 期望取餐时间：asap（尽快）/ scheduled（预约）
    pickupTimeType: 'asap',
    // 预约时间显示文本
    scheduledTime: '',
    // 备注
    remark: '',
    // 优惠券列表
    couponList: [],
    // 当前选中的优惠券
    selectedCoupon: null,
    // 是否显示优惠券弹窗
    showCouponPopup: false,
    // 可用优惠券数量
    availableCouponCount: 0,
    // 价格明细
    subtotalPrice: 0,       // 商品小计
    packagingFee: 0,         // 包装费（每杯1元）
    couponDiscount: 0,       // 优惠金额
    totalPrice: 0,           // 合计金额
    // 原始总价（优惠前）
    originalPrice: 0,
    // 提交中状态
    submitting: false,
    // 支付中状态
    paying: false,
    // 页面加载状态
    loading: true,
    // 预约时间选项
    timeSlots: []
  },

  /** @type {Cart} 购物车实例 */
  cart: null,

  onLoad(options) {
    // 获取购物车单例
    this.cart = getCartInstance()

    // 接收取餐方式参数
    if (options.deliveryType) {
      this.setData({ deliveryType: options.deliveryType })
    }

    // 初始化页面数据
    this._initPage()
  },

  onShow() {
    // 每次显示时刷新购物车数据（防止从其他页面返回时数据不一致）
    if (!this.data.loading) {
      this._refreshCartData()
    }
  },

  // ==================== 私有方法 ====================

  /**
   * 初始化页面
   */
  _initPage() {
    this.setData({ loading: true })

    // 检查购物车是否为空
    if (this.cart.isEmpty()) {
      this.setData({ loading: false })
      showToast('购物车是空的，去逛逛吧')
      setTimeout(() => {
        wx.switchTab({ url: '/pages/menu/menu' })
      }, 1500)
      return
    }

    // 并行加载门店信息、购物车数据、优惠券
    Promise.all([
      this._loadStoreInfo(),
      this._loadCoupons(),
      this._generateTimeSlots()
    ]).then(() => {
      this._refreshCartData()
      this.setData({ loading: false })
    }).catch(() => {
      this.setData({ loading: false })
      showToast('页面加载失败')
    })
  },

  /**
   * 加载门店信息
   */
  _loadStoreInfo() {
    const storeId = this.cart.getStore()
    if (storeId) {
      return api.getStoreDetail(storeId).then(res => {
        if (res.code === 0 && res.data) {
          this.setData({ storeInfo: res.data })
        }
      })
    } else {
      // 没有设置门店，使用最近门店
      return api.getNearestStore().then(res => {
        if (res.code === 0 && res.data) {
          this.setData({ storeInfo: res.data })
          this.cart.setStore(res.data.id)
        }
      })
    }
  },

  /**
   * 加载可用优惠券列表
   */
  _loadCoupons() {
    return api.getCoupons({ available: true }).then(res => {
      if (res.code === 0 && res.data) {
        this.setData({ couponList: res.data.list || [] })
      }
    })
  },

  /**
   * 生成预约时间选项（从当前时间开始，每15分钟一个时段，生成8个）
   */
  _generateTimeSlots() {
    const now = new Date()
    const slots = []
    // 从下一个整点15分钟开始
    const startMinutes = Math.ceil((now.getMinutes() + 1) / 15) * 15
    const startDate = new Date(now)
    startDate.setMinutes(startMinutes, 0, 0)

    for (let i = 0; i < 8; i++) {
      const time = new Date(startDate.getTime() + i * 15 * 60 * 1000)
      const hours = String(time.getHours()).padStart(2, '0')
      const minutes = String(time.getMinutes()).padStart(2, '0')
      const label = i === 0 ? `${hours}:${minutes}（预计${Math.round(15 + i * 5)}分钟）` : `${hours}:${minutes}`
      slots.push({
        value: `${hours}:${minutes}`,
        label: label
      })
    }

    this.setData({ timeSlots: slots })
  },

  /**
   * 刷新购物车数据并重新计算价格
   */
  _refreshCartData() {
    const items = this.cart.getItems()
    const totalCount = this.cart.getCount()
    const subtotalPrice = this.cart.getTotalPrice()

    // 包装费：每杯1元
    const packagingFee = totalCount * 1

    // 计算优惠金额
    const couponDiscount = this.data.selectedCoupon ? this._calculateCouponDiscount(subtotalPrice) : 0

    // 合计 = 商品小计 + 包装费 - 优惠
    const totalPrice = Math.max(0, subtotalPrice + packagingFee - couponDiscount)

    // 计算可用优惠券数量
    const availableCouponCount = this._getAvailableCoupons().length

    this.setData({
      cartItems: items,
      totalCount,
      subtotalPrice,
      packagingFee,
      couponDiscount,
      totalPrice,
      originalPrice: subtotalPrice + packagingFee,
      availableCouponCount
    })
  },

  /**
   * 计算优惠券折扣金额
   * @param {number} subtotal - 商品小计
   * @returns {number} 折扣金额
   */
  _calculateCouponDiscount(subtotal) {
    const coupon = this.data.selectedCoupon
    if (!coupon) return 0

    // 检查最低消费门槛
    if (coupon.minAmount > 0 && subtotal < coupon.minAmount) {
      return 0
    }

    if (coupon.discountType === '满减') {
      return coupon.discount || 0
    } else if (coupon.discountType === '折扣') {
      // 折扣券：计算折扣金额
      const discountAmount = subtotal * (1 - coupon.discount)
      return Math.round(discountAmount * 100) / 100
    }

    return 0
  },

  /**
   * 获取可用优惠券列表（根据当前商品总价筛选）
   * @returns {Array} 可用优惠券
   */
  _getAvailableCoupons() {
    const subtotal = this.data.subtotalPrice
    return this.data.couponList.filter(coupon => {
      // 满减券检查门槛
      if (coupon.discountType === '满减' && coupon.minAmount > 0 && subtotal < coupon.minAmount) {
        return false
      }
      return true
    })
  },

  // ==================== 事件处理 ====================

  /**
   * 切换取餐方式
   */
  onDeliveryTypeChange(e) {
    const type = e.currentTarget.dataset.type
    this.setData({ deliveryType: type })
  },

  /**
   * 点击门店卡片 -> 跳转门店列表
   */
  onStoreTap() {
    wx.navigateTo({
      url: '/pages/store-list/store-list'
    })
  },

  /**
   * 选择配送地址（外卖模式）
   */
  onSelectAddress() {
    // 模拟选择地址（实际项目中使用微信地址API）
    const mockAddress = {
      name: '张三',
      phone: '138****5678',
      address: '深圳市南山区科技园南区高新南七道018号',
      detail: 'A座 12楼1205'
    }
    this.setData({ addressInfo: mockAddress })
    showToast('已选择配送地址')
  },

  /**
   * 切换取餐时间类型
   */
  onPickupTimeChange(e) {
    const type = e.currentTarget.dataset.type
    this.setData({ pickupTimeType: type })
  },

  /**
   * 选择预约时间
   */
  onTimeSlotSelect(e) {
    const value = e.currentTarget.dataset.value
    this.setData({
      scheduledTime: value,
      pickupTimeType: 'scheduled'
    })
  },

  /**
   * 备注输入
   */
  onRemarkInput(e) {
    this.setData({ remark: e.detail.value })
  },

  /**
   * 打开优惠券选择弹窗
   */
  onOpenCouponPopup() {
    this.setData({ showCouponPopup: true })
  },

  /**
   * 关闭优惠券选择弹窗
   */
  onCloseCouponPopup() {
    this.setData({ showCouponPopup: false })
  },

  /**
   * 选择优惠券
   */
  onSelectCoupon(e) {
    const index = e.currentTarget.dataset.index
    const availableCoupons = this._getAvailableCoupons()
    const coupon = availableCoupons[index]

    if (coupon) {
      this.setData({ selectedCoupon: coupon })
      this._refreshCartData()
    }

    this.setData({ showCouponPopup: false })
  },

  /**
   * 不使用优惠券
   */
  onClearCoupon() {
    this.setData({ selectedCoupon: null })
    this._refreshCartData()
    this.setData({ showCouponPopup: false })
  },

  /**
   * 提交订单
   */
  async onSubmitOrder() {
    if (this.data.submitting) return

    // 外卖模式检查配送地址
    if (this.data.deliveryType === 'delivery' && !this.data.addressInfo) {
      showToast('请选择配送地址')
      return
    }

    this.setData({ submitting: true })
    showLoading('正在创建订单...')

    try {
      // 构造订单数据
      const orderData = {
        storeId: this.cart.getStore() || (this.data.storeInfo ? this.data.storeInfo.id : ''),
        items: this.data.cartItems.map(item => ({
          productId: item.productId,
          name: item.name,
          image: item.image,
          price: item.price,
          specs: item.specs,
          extras: item.extras,
          sweetness: item.sweetness,
          temperature: item.temperature,
          quantity: item.quantity,
          totalPrice: item.totalPrice
        })),
        totalPrice: this.data.totalPrice,
        originalPrice: this.data.originalPrice,
        couponId: this.data.selectedCoupon ? this.data.selectedCoupon.id : '',
        couponDiscount: this.data.couponDiscount,
        remark: this.data.remark,
        deliveryType: this.data.deliveryType,
        pickupTimeType: this.data.pickupTimeType,
        scheduledTime: this.data.scheduledTime,
        addressInfo: this.data.addressInfo
      }

      // 调用创建订单 API
      const res = await api.createOrder(orderData)

      hideLoading()

      if (res.code === 0 && res.data) {
        // 订单创建成功，清空购物车
        this.cart.clear()

        // 标记优惠券已使用
        if (this.data.selectedCoupon) {
          api.useCoupon(this.data.selectedCoupon.id)
        }

        showToast('订单创建成功', 'success')

        // 跳转到支付流程
        this._simulatePayment(res.data.orderId)
      } else {
        showToast(res.message || '创建订单失败')
        this.setData({ submitting: false })
      }
    } catch (err) {
      hideLoading()
      showToast('创建订单失败，请重试')
      this.setData({ submitting: false })
    }
  },

  /**
   * 模拟支付流程
   * @param {string} orderId - 订单ID
   */
  async _simulatePayment(orderId) {
    this.setData({ paying: true })
    showLoading('正在支付...')

    try {
      const res = await api.payOrder(orderId)
      hideLoading()

      if (res.code === 0) {
        showToast('支付成功', 'success')
        this.setData({ paying: false, submitting: false })

        // 跳转到订单详情页
        setTimeout(() => {
          wx.redirectTo({
            url: `/pages/order-detail/order-detail?orderId=${orderId}`
          })
        }, 1000)
      } else {
        showToast(res.message || '支付失败')
        this.setData({ paying: false, submitting: false })
      }
    } catch (err) {
      hideLoading()
      showToast('支付失败，请重试')
      this.setData({ paying: false, submitting: false })
    }
  },

  /**
   * 阻止弹窗背景滚动
   */
  onPreventScroll() {
    // 空函数，用于阻止 scroll-view 穿透
  }
})
