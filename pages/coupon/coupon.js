/**
 * 优惠券页 - 逻辑层
 *
 * 功能：
 * 1. Tab 切换：可使用 / 已使用 / 已过期
 * 2. 加载对应状态的优惠券列表
 * 3. 优惠券使用（跳转到菜单页）
 * 4. 空状态展示
 */

const api = require('../../utils/api')
const util = require('../../utils/util')
const app = getApp()

Page({
  data: {
    // ---- 导航栏 ----
    statusBarHeight: 20,
    navBarHeight: 44,

    // ---- Tab 配置 ----
    tabs: [
      { key: 'available', name: '可使用', count: 0 },
      { key: 'used', name: '已使用', count: 0 },
      { key: 'expired', name: '已过期', count: 0 }
    ],
    currentTab: 'available',

    // ---- 优惠券列表 ----
    couponList: [],

    // ---- 加载状态 ----
    loading: true
  },

  onLoad(options) {
    const { statusBarHeight, navBarHeight } = app.globalData
    this.setData({ statusBarHeight, navBarHeight })

    // 支持从外部传入 tab 参数
    if (options && options.tab) {
      this.setData({ currentTab: options.tab })
    }
  },

  onShow() {
    this._loadCoupons()
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    this._loadCoupons().then(() => {
      wx.stopPullDownRefresh()
    })
  },

  // ==================== 私有方法 ====================

  /**
   * 加载优惠券列表
   * 根据 currentTab 加载对应状态的优惠券
   * @private
   * @returns {Promise<void>}
   */
  async _loadCoupons() {
    this.setData({ loading: true })

    try {
      // 并行请求三种状态的优惠券（用于更新 Tab 角标）
      const [availableRes, usedRes, expiredRes] = await Promise.all([
        api.getCoupons({ available: true }),
        api.getCoupons({ used: true }),
        api.getCoupons({ expired: true })
      ])

      // 更新 Tab 角标数量
      const tabs = this.data.tabs
      tabs[0].count = availableRes.code === 0 ? availableRes.data.total : 0
      tabs[1].count = usedRes.code === 0 ? usedRes.data.total : 0
      tabs[2].count = expiredRes.code === 0 ? expiredRes.data.total : 0

      // 根据当前 Tab 设置列表
      let couponList = []
      const currentTab = this.data.currentTab

      if (currentTab === 'available' && availableRes.code === 0) {
        couponList = availableRes.data.list
      } else if (currentTab === 'used' && usedRes.code === 0) {
        couponList = usedRes.data.list
      } else if (currentTab === 'expired' && expiredRes.code === 0) {
        couponList = expiredRes.data.list
      }

      this.setData({ tabs, couponList })
    } catch (err) {
      console.error('[Coupon] 加载优惠券失败:', err)
      util.showToast('加载失败，请重试')
    } finally {
      this.setData({ loading: false })
    }
  },

  // ==================== 事件处理 ====================

  /**
   * 切换 Tab
   * @param {Object} e - 事件对象
   */
  handleTabChange(e) {
    const { key } = e.currentTarget.dataset
    if (key === this.data.currentTab) return

    this.setData({ currentTab: key })
    this._loadCoupons()
  },

  /**
   * 使用优惠券（跳转到菜单页进行点单）
   * @param {Object} e - 事件对象
   */
  handleUseCoupon(e) {
    const { id } = e.currentTarget.dataset

    // 跳转到菜单页，携带优惠券ID
    wx.switchTab({
      url: '/pages/menu/menu',
      success: () => {
        // 通过全局事件通知菜单页选中优惠券
        app.eventBus.emit('coupon:selected', { couponId: id })
      },
      fail: () => {
        util.showToast('请通过底部导航进入点单页')
      }
    })
  },

  /**
   * 查看优惠券详情
   * @param {Object} e - 事件对象
   */
  handleCouponDetail(e) {
    const { id } = e.currentTarget.dataset
    const coupon = this.data.couponList.find(c => c.id === id)
    if (!coupon) return

    util.showModal(
      `${coupon.description}\n\n使用条件：${coupon.condition}\n适用范围：${coupon.scope}\n有效期：${coupon.validPeriod.start} 至 ${coupon.validPeriod.end}`,
      coupon.name,
      false
    )
  },

  /**
   * 返回上一页
   */
  navigateBack() {
    wx.navigateBack({ delta: 1 })
  },

  /**
   * 分享
   */
  onShareAppMessage() {
    return {
      title: '茶悦点单 - 优惠券领取',
      path: '/pages/index/index'
    }
  }
})
