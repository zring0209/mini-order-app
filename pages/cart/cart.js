/**
 * 购物车页 - 页面逻辑
 *
 * 功能模块：
 * 1. 购物车列表展示（按商品项展示）
 * 2. 商品数量增减
 * 3. 单品删除（滑动删除 + 点击删除）
 * 4. 单品规格修改（跳转商品详情）
 * 5. 清空购物车
 * 6. 优惠券选择与展示
 * 7. 价格汇总计算
 * 8. 去结算
 * 9. 空购物车状态展示
 */

const api = require('../../utils/api')
const { getCartInstance } = require('../../utils/cart')
const { formatPrice, showModal, showToast } = require('../../utils/util')

Page({
  data: {
    // ==================== 购物车数据 ====================
    /** 购物车商品列表 */
    cartItems: [],
    /** 购物车是否为空 */
    isEmpty: true,

    // ==================== 价格汇总 ====================
    /** 商品小计 */
    subtotalPrice: 0,
    /** 包装费 */
    packingFee: 0,
    /** 优惠金额 */
    discountAmount: 0,
    /** 合计金额 */
    totalPrice: 0,

    // ==================== 优惠券 ====================
    /** 已选优惠券 */
    selectedCoupon: null,

    // ==================== UI 状态 ====================
    /** 是否全选 */
    allSelected: true,
    /** 正在删除的商品ID（用于动画） */
    removingItemId: '',
    /** 是否显示删除确认弹窗 */
    showDeleteModal: false,
    /** 待删除的商品ID */
    pendingDeleteId: '',
    /** 是否正在结算 */
    isCheckingOut: false,
    /** 当前滑动显示删除按钮的商品ID */
    swipedItemId: '',
    /** 滑动方向 */
    slideDirection: ''
  },

  /** @type {Cart} 购物车单例 */
  cart: null,

  // ==================== 生命周期 ====================

  /**
   * 页面显示 - 每次切换到购物车tab时刷新数据
   */
  onShow() {
    // 获取购物车单例
    this.cart = getCartInstance()
    this._refreshCartData()
  },

  // ==================== 数据刷新 ====================

  /**
   * 刷新购物车全部数据
   */
  _refreshCartData() {
    if (!this.cart) return

    const items = this.cart.getItems()

    // 构建规格描述字符串
    const cartItems = items.map(item => {
      return {
        ...item,
        // 构建规格描述文本
        specDesc: this._buildSpecDesc(item),
        // 构建加料描述文本
        extraDesc: this._buildExtraDesc(item)
      }
    })

    // 计算价格
    const subtotalPrice = this.cart.getTotalPrice()
    const packingFee = cartItems.length > 0 ? 1 : 0 // 每单1元包装费
    const discountAmount = this.data.selectedCoupon
      ? Math.min(this.data.selectedCoupon.discount || 0, subtotalPrice)
      : 0
    const totalPrice = Math.max(0, subtotalPrice + packingFee - discountAmount)

    this.setData({
      cartItems: cartItems,
      isEmpty: cartItems.length === 0,
      subtotalPrice: subtotalPrice,
      packingFee: packingFee,
      discountAmount: discountAmount,
      totalPrice: totalPrice,
      allSelected: true
    })
  },

  /**
   * 构建规格描述文本
   * @param {Object} item - 购物车项
   * @returns {string} 规格描述
   */
  _buildSpecDesc(item) {
    const parts = []
    if (item.specs) {
      Object.values(item.specs).forEach(val => {
        if (val) parts.push(val)
      })
    }
    if (item.sweetness) parts.push(item.sweetness)
    if (item.temperature) parts.push(item.temperature)
    return parts.join(' / ')
  },

  /**
   * 构建加料描述文本
   * @param {Object} item - 购物车项
   * @returns {string} 加料描述
   */
  _buildExtraDesc(item) {
    if (!item.extras || item.extras.length === 0) return ''
    return '加料: ' + item.extras.join(', ')
  },

  // ==================== 事件处理 ====================

  /**
   * 商品数量增加
   */
  onQuantityPlus(e) {
    const { id } = e.currentTarget.dataset
    const item = this.cart.getItem(id)
    if (!item) return

    if (item.quantity >= 99) {
      showToast('最多购买99份')
      return
    }

    this.cart.updateQuantity(id, item.quantity + 1)
    this._refreshCartData()
  },

  /**
   * 商品数量减少
   */
  onQuantityMinus(e) {
    const { id } = e.currentTarget.dataset
    const item = this.cart.getItem(id)
    if (!item) return

    if (item.quantity <= 1) {
      // 数量为1时，减少则删除
      this._confirmDeleteItem(id)
      return
    }

    this.cart.updateQuantity(id, item.quantity - 1)
    this._refreshCartData()
  },

  /**
   * 删除商品（点击删除按钮）
   */
  onDeleteItem(e) {
    const { id } = e.currentTarget.dataset
    this._confirmDeleteItem(id)
  },

  /**
   * 确认删除商品
   */
  _confirmDeleteItem(cartItemId) {
    showModal('确定要删除这个商品吗？', '提示', true).then(confirmed => {
      if (confirmed) {
        this._removeItem(cartItemId)
      }
    })
  },

  /**
   * 执行删除商品（带动画）
   */
  _removeItem(cartItemId) {
    // 播放删除动画
    this.setData({ removingItemId: cartItemId })

    setTimeout(() => {
      this.cart.removeItem(cartItemId)
      this.setData({ removingItemId: '' })
      this._refreshCartData()
      showToast('已删除', 'success', 800)
    }, 300)
  },

  /**
   * 清空购物车
   */
  onClearCart() {
    if (this.data.isEmpty) return

    showModal('确定要清空购物车吗？', '清空购物车', true).then(confirmed => {
      if (confirmed) {
        this.cart.clear()
        this.setData({ selectedCoupon: null })
        this._refreshCartData()
        showToast('购物车已清空', 'success', 1000)
      }
    })
  },

  /**
   * 点击商品项 -> 跳转商品详情（修改规格）
   */
  onItemTap(e) {
    const { productId } = e.currentTarget.dataset
    if (!productId) return

    wx.navigateTo({
      url: `/pages/product-detail/product-detail?id=${productId}`
    })
  },

  /**
   * 选用优惠券
   */
  onSelectCoupon() {
    wx.navigateTo({
      url: '/pages/coupon/coupon?from=cart'
    })
  },

  /**
   * 去结算
   */
  onGoCheckout() {
    if (this.data.isEmpty) {
      showToast('购物车是空的')
      return
    }

    if (this.data.isCheckingOut) return
    this.setData({ isCheckingOut: true })

    wx.navigateTo({
      url: '/pages/checkout/checkout',
      complete: () => {
        this.setData({ isCheckingOut: false })
      }
    })
  },

  /**
   * 去逛逛（空状态按钮）-> 跳转菜单页
   */
  onGoMenu() {
    wx.switchTab({ url: '/pages/menu/menu' })
  },

  // ==================== 滑动删除相关 ====================

  /**
   * 滑动删除 - 触摸开始
   */
  onTouchStart(e) {
    this.startX = e.touches[0].clientX
    this.startY = e.touches[0].clientY
  },

  /**
   * 滑动删除 - 触摸移动
   */
  onTouchMove(e) {
    const moveX = e.touches[0].clientX - this.startX
    const moveY = e.touches[0].clientY - this.startY

    // 判断是否为水平滑动
    if (Math.abs(moveX) > Math.abs(moveY) && Math.abs(moveX) > 20) {
      this.setData({
        slideDirection: moveX < 0 ? 'left' : 'right'
      })
    }
  },

  /**
   * 滑动删除 - 触摸结束
   */
  onTouchEnd(e) {
    // 如果是左滑，显示删除按钮
    if (this.data.slideDirection === 'left') {
      const { id } = e.currentTarget.dataset
      this.setData({ swipedItemId: id })
    } else {
      this.setData({ swipedItemId: '' })
    }
    this.setData({ slideDirection: '' })
  },

  /**
   * 滑动删除确认
   */
  onSwipeDelete(e) {
    const { id } = e.currentTarget.dataset
    this._removeItem(id)
    this.setData({ swipedItemId: '' })
  },

  /**
   * 取消滑动删除状态
   */
  onCancelSwipe() {
    this.setData({ swipedItemId: '' })
  }
})
