/**
 * 会员中心页 - 逻辑层
 *
 * 功能：
 * 1. 会员卡片展示（等级名称 + 头像 + 积分 + 消费金额）
 * 2. 等级进度条（当前等级 → 下一等级所需积分）
 * 3. 等级权益列表（不同等级不同权益）
 * 4. 今日签到功能
 * 5. 积分明细列表
 * 6. 积分兑换入口
 */

const api = require('../../utils/api')
const util = require('../../utils/util')
const app = getApp()

Page({
  data: {
    // ---- 导航栏 ----
    statusBarHeight: 20,
    navBarHeight: 44,

    // ---- 会员信息 ----
    memberInfo: {
      levelName: '',
      level: 0,
      points: 0,
      totalPoints: 0,
      totalAmount: 0,
      monthAmount: 0,
      orderCount: 0
    },

    // ---- 等级进度 ----
    levelProgress: {
      currentLevelName: '',
      nextLevelName: '',
      progress: 0,
      currentMin: 0,
      nextMin: 0
    },

    // ---- 当前等级权益 ----
    currentBenefits: [],

    // ---- 全部等级权益（用于展示等级对比） ----
    allLevelBenefits: [],

    // ---- 签到状态 ----
    hasSignedToday: false,

    // ---- 积分明细 ----
    pointsHistory: [],
    pointsHistoryPage: 1,
    pointsHistoryHasMore: false,

    // ---- 加载状态 ----
    loading: true
  },

  onLoad() {
    const { statusBarHeight, navBarHeight } = app.globalData
    this.setData({ statusBarHeight, navBarHeight })
  },

  onShow() {
    this._loadMemberData()
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    this._loadMemberData().then(() => {
      wx.stopPullDownRefresh()
    })
  },

  /**
   * 触底加载更多积分明细
   */
  onReachBottom() {
    if (this.data.pointsHistoryHasMore) {
      this._loadPointsHistory()
    }
  },

  // ==================== 私有方法 ====================

  /**
   * 加载会员数据
   * @private
   * @returns {Promise<void>}
   */
  async _loadMemberData() {
    this.setData({ loading: true })

    try {
      // 并行请求会员信息和积分信息
      const [memberRes, pointsRes] = await Promise.all([
        api.getMemberInfo(),
        api.getPoints()
      ])

      if (memberRes.code === 0) {
        const data = memberRes.data
        this.setData({
          memberInfo: {
            levelName: data.levelName,
            level: data.level,
            points: data.points,
            totalPoints: data.totalPoints,
            totalAmount: data.totalAmount,
            monthAmount: data.monthAmount,
            orderCount: data.orderCount
          },
          levelProgress: {
            currentLevelName: data.levelProgress.currentLevelName,
            nextLevelName: data.levelProgress.nextLevelName,
            progress: Math.min(data.levelProgress.progress * 100, 100),
            currentMin: data.levelProgress.currentLevelMinPoints,
            nextMin: data.levelProgress.nextLevelMinPoints
          },
          currentBenefits: data.levelBenefits.find(b => b.level === data.level)?.benefits || [],
          allLevelBenefits: data.levelBenefits
        })
      }

      if (pointsRes.code === 0) {
        this.setData({
          pointsHistory: pointsRes.data.history || []
        })
      }

      // 检查今日是否已签到
      this._checkSignInStatus()
    } catch (err) {
      console.error('[Member] 加载会员数据失败:', err)
      util.showToast('加载失败，请重试')
    } finally {
      this.setData({ loading: false })
    }
  },

  /**
   * 加载积分明细（分页）
   * @private
   */
  _loadPointsHistory() {
    // Mock 数据量有限，暂不实现真实分页
  },

  /**
   * 检查今日签到状态
   * @private
   */
  _checkSignInStatus() {
    const lastSignInDate = wx.getStorageSync('lastSignInDate')
    const today = util.formatTime(new Date(), 'date')
    this.setData({
      hasSignedToday: lastSignInDate === today
    })
  },

  // ==================== 事件处理 ====================

  /**
   * 今日签到
   */
  handleSignIn() {
    if (this.data.hasSignedToday) {
      util.showToast('今日已签到')
      return
    }

    const today = util.formatTime(new Date(), 'date')
    wx.setStorageSync('lastSignInDate', today)

    // 模拟签到获得积分
    const signPoints = 10
    const currentPoints = this.data.memberInfo.points + signPoints
    const currentTotalPoints = this.data.memberInfo.totalPoints + signPoints

    // 添加积分记录到列表顶部
    const newRecord = {
      id: 'PH' + Date.now(),
      type: 'sign',
      amount: signPoints,
      desc: '每日签到',
      time: util.formatTime(new Date(), 'full')
    }
    const pointsHistory = [newRecord, ...this.data.pointsHistory]

    this.setData({
      hasSignedToday: true,
      'memberInfo.points': currentPoints,
      'memberInfo.totalPoints': currentTotalPoints,
      pointsHistory
    })

    util.showToast(`签到成功，+${signPoints}积分`, 'success')
  },

  /**
   * 跳转到积分兑换页
   */
  handleExchange() {
    util.showToast('积分兑换功能开发中')
  },

  /**
   * 跳转到积分规则说明
   */
  handlePointsRule() {
    util.showModal(
      '积分规则：\n\n' +
      '1. 消费1元 = 1积分\n' +
      '2. 每日签到 +10积分\n' +
      '3. 评价订单 +5积分\n' +
      '4. 积分可兑换优惠券/免费加料\n' +
      '5. 积分不可提现，过期不清零',
      '积分规则',
      false
    )
  },

  /**
   * 分享
   */
  onShareAppMessage() {
    return {
      title: '茶悦点单 - 会员专享优惠',
      path: '/pages/index/index'
    }
  }
})
