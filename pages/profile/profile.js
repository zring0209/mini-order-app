/**
 * 个人中心页 - 逻辑层
 *
 * 功能：
 * 1. 用户信息展示（头像、昵称、会员等级）
 * 2. 积分、余额、优惠券数量展示
 * 3. 订单快捷入口（待支付/制作中/待取餐/全部订单）
 * 4. 功能菜单列表（会员中心、优惠券、收货地址、联系客服、设置、关于我们）
 * 5. 登录/未登录状态切换
 * 6. 拨打电话功能
 */

const api = require('../../utils/api')
const util = require('../../utils/util')
const app = getApp()

Page({
  data: {
    // ---- 导航栏 ----
    statusBarHeight: 20,
    navBarHeight: 44,

    // ---- 登录状态 ----
    isLoggedIn: false,

    // ---- 用户信息 ----
    userInfo: {
      nickName: '',
      avatarUrl: '',
      phone: ''
    },

    // ---- 会员信息 ----
    memberInfo: {
      levelName: '',
      points: 0,
      couponCount: 0,
      orderCount: 0,
      totalAmount: 0
    },

    // ---- 订单统计 ----
    orderStats: {
      pending: 0,    // 待支付
      making: 0,     // 制作中
      ready: 0,      // 待取餐
      total: 0       // 全部
    },

    // ---- 功能菜单 ----
    menuList: [
      {
        id: 'member',
        name: '会员中心',
        icon: 'crown',
        iconColor: '#ff9f1c',
        showBadge: false
      },
      {
        id: 'coupon',
        name: '优惠券',
        icon: 'ticket',
        iconColor: '#ff6b35',
        showBadge: true,
        badgeText: ''
      },
      {
        id: 'address',
        name: '收货地址',
        icon: 'location',
        iconColor: '#10aeff'
      },
      {
        id: 'service',
        name: '联系客服',
        icon: 'service',
        iconColor: '#07c160'
      },
      {
        id: 'settings',
        name: '设置',
        icon: 'settings',
        iconColor: '#666666'
      },
      {
        id: 'about',
        name: '关于我们',
        icon: 'info',
        iconColor: '#999999'
      }
    ],

    // ---- 加载状态 ----
    loading: true
  },

  onLoad() {
    // 获取导航栏高度
    const { statusBarHeight, navBarHeight } = app.globalData
    this.setData({
      statusBarHeight,
      navBarHeight
    })
  },

  onShow() {
    // 每次显示页面时刷新数据（从其他页面返回时数据可能已更新）
    this._checkLoginStatus()
    if (this.data.isLoggedIn) {
      this._loadUserData()
    }
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    if (this.data.isLoggedIn) {
      this._loadUserData().then(() => {
        wx.stopPullDownRefresh()
      })
    } else {
      wx.stopPullDownRefresh()
    }
  },

  // ==================== 私有方法 ====================

  /**
   * 检查登录状态
   * @private
   */
  _checkLoginStatus() {
    const isLoggedIn = app.isLoggedIn()
    this.setData({ isLoggedIn })

    if (isLoggedIn) {
      // 同步全局用户信息到页面
      const globalUserInfo = app.getUserInfo()
      if (globalUserInfo) {
        this.setData({
          'userInfo.nickName': globalUserInfo.nickName || '茶悦用户',
          'userInfo.avatarUrl': globalUserInfo.avatarUrl || '',
          'userInfo.phone': globalUserInfo.phone || ''
        })
      }
    }
  },

  /**
   * 加载用户数据（用户信息 + 会员信息 + 订单统计）
   * @private
   * @returns {Promise<void>}
   */
  async _loadUserData() {
    this.setData({ loading: true })

    try {
      // 并行请求用户信息、会员信息、订单列表
      const [userRes, memberRes, ordersRes] = await Promise.all([
        api.getUserInfo(),
        api.getMemberInfo(),
        api.getOrders()
      ])

      if (userRes.code === 0) {
        const userData = userRes.data
        this.setData({
          'userInfo.nickName': userData.nickName,
          'userInfo.avatarUrl': userData.avatarUrl,
          'userInfo.phone': userData.phone,
          isLoggedIn: true
        })

        // 同步到全局
        app.globalData.userInfo = userData
      }

      if (memberRes.code === 0) {
        const memberData = memberRes.data
        this.setData({
          memberInfo: {
            levelName: memberData.levelName,
            points: memberData.points,
            couponCount: memberData.couponCount,
            orderCount: memberData.orderCount,
            totalAmount: memberData.totalAmount
          }
        })

        // 更新优惠券角标
        const menuList = this.data.menuList
        const couponMenu = menuList.find(item => item.id === 'coupon')
        if (couponMenu) {
          couponMenu.badgeText = memberData.couponCount > 0 ? String(memberData.couponCount) : ''
        }
        this.setData({ menuList })
      }

      if (ordersRes.code === 0) {
        const orders = ordersRes.data.list
        this.setData({
          orderStats: {
            pending: orders.filter(o => o.status === '待支付').length,
            making: orders.filter(o => o.status === '制作中').length,
            ready: orders.filter(o => o.status === '待取餐').length,
            total: orders.length
          }
        })
      }
    } catch (err) {
      console.error('[Profile] 加载用户数据失败:', err)
      util.showToast('加载失败，请重试')
    } finally {
      this.setData({ loading: false })
    }
  },

  // ==================== 事件处理 ====================

  /**
   * 点击登录按钮
   */
  handleLogin() {
    util.showLoading('登录中...')

    app.login().then((res) => {
      util.hideLoading()

      if (res.success) {
        util.showToast('登录成功', 'success')
        this.setData({ isLoggedIn: true })
        this._loadUserData()
      } else {
        util.showToast(res.message || '登录失败')
      }
    })
  },

  /**
   * 点击头像区域（已登录状态下可编辑资料）
   */
  handleAvatarTap() {
    if (!this.data.isLoggedIn) return
    // TODO: 跳转到个人资料编辑页
    util.showToast('个人资料编辑')
  },

  /**
   * 点击订单快捷入口
   * @param {Object} e - 事件对象
   */
  handleOrderTap(e) {
    if (!this.data.isLoggedIn) {
      this._showLoginTip()
      return
    }

    const { type } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/order/order?tab=${type || 'all'}`
    })
  },

  /**
   * 点击功能菜单项
   * @param {Object} e - 事件对象
   */
  handleMenuTap(e) {
    const { id } = e.currentTarget.dataset

    // 部分功能需要登录
    if (!this.data.isLoggedIn && ['member', 'coupon', 'address'].includes(id)) {
      this._showLoginTip()
      return
    }

    const routeMap = {
      member: '/pages/member/member',
      coupon: '/pages/coupon/coupon',
      address: '',  // TODO: 收货地址页
      service: '',  // 联系客服（拨打电话）
      settings: '', // TODO: 设置页
      about: ''      // TODO: 关于我们页
    }

    if (id === 'service') {
      this._callService()
      return
    }

    if (id === 'settings' || id === 'about') {
      util.showToast('功能开发中')
      return
    }

    const url = routeMap[id]
    if (url) {
      wx.navigateTo({ url })
    }
  },

  /**
   * 拨打客服电话
   * @private
   */
  _callService() {
    wx.makePhoneCall({
      phoneNumber: '400-888-6666',
      fail: (err) => {
        if (err.errMsg && err.errMsg.indexOf('cancel') === -1) {
          util.showToast('拨打失败，请稍后重试')
        }
      }
    })
  },

  /**
   * 显示登录提示
   * @private
   */
  _showLoginTip() {
    util.showModal('请先登录后再操作', '提示', false).then(() => {
      this.handleLogin()
    })
  },

  /**
   * 分享
   */
  onShareAppMessage() {
    return {
      title: '茶悦点单 - 好喝的茶饮',
      path: '/pages/index/index'
    }
  }
})
