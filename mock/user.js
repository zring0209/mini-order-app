/**
 * 模拟用户数据模块
 * 包含用户基本信息和会员体系
 */

const userInfo = {
  id: 'U001',
  nickName: '茶饮爱好者',
  avatarUrl: '/images/avatar/default-avatar.png',
  gender: 1, // 0-未知 1-男 2-女
  phone: '138****8888',
  city: '深圳市',
  province: '广东省'
}

const memberInfo = {
  level: 3,               // 会员等级：1-普通 2-银卡 3-金卡 4-铂金 5-钻石
  levelName: '金卡会员',
  points: 2680,            // 当前可用积分
  totalPoints: 12350,      // 累计获得积分
  totalAmount: 3580.50,    // 累计消费金额（元）
  monthAmount: 286.00,     // 本月消费金额（元）
  orderCount: 89,          // 累计订单数
  couponCount: 5,          // 当前可用优惠券数

  // 等级进度信息
  levelProgress: {
    currentLevel: 3,
    nextLevel: 4,
    currentLevelName: '金卡会员',
    nextLevelName: '铂金会员',
    currentLevelMinPoints: 1000,  // 当前等级最低所需累计积分
    nextLevelMinPoints: 5000,     // 下一等级所需累计积分
    progress: 0.44               // 进度百分比 (12350 - 1000) / (5000 - 1000)
  },

  // 等级权益说明
  levelBenefits: [
    { level: 1, name: '普通会员', benefits: ['积分兑换', '生日礼券'] },
    { level: 2, name: '银卡会员', benefits: ['积分兑换', '生日礼券', '9.8折优惠', '专属客服'] },
    { level: 3, name: '金卡会员', benefits: ['积分兑换', '生日礼券', '9折优惠', '专属客服', '新品试饮', '免费升杯'] },
    { level: 4, name: '铂金会员', benefits: ['积分兑换', '生日礼券', '8.8折优惠', '专属客服', '新品试饮', '免费升杯', '优先制作'] },
    { level: 5, name: '钻石会员', benefits: ['积分兑换', '生日礼券', '8.5折优惠', '专属客服', '新品试饮', '免费升杯', '优先制作', '年度礼盒'] }
  ],

  // 积分记录
  pointsHistory: [
    { id: 'PH001', type: 'earn', amount: 42, desc: '消费获得积分', time: '2026-06-11 10:05:00', orderId: 'ORD002' },
    { id: 'PH002', type: 'earn', amount: 17, desc: '消费获得积分', time: '2026-06-10 08:55:00', orderId: 'ORD004' },
    { id: 'PH003', type: 'exchange', amount: -500, desc: '兑换免费加料券', time: '2026-06-09 12:30:00' },
    { id: 'PH004', type: 'earn', amount: 53, desc: '消费获得积分', time: '2026-06-08 18:35:00', orderId: 'ORD006' },
    { id: 'PH005', type: 'sign', amount: 10, desc: '每日签到', time: '2026-06-08 09:00:00' }
  ]
}

/**
 * 获取用户基本信息
 * @returns {Object} 用户信息
 */
function getUserInfo() {
  return { ...userInfo }
}

/**
 * 获取会员信息
 * @returns {Object} 会员信息
 */
function getMemberInfo() {
  return { ...memberInfo }
}

/**
 * 获取积分余额
 * @returns {number} 可用积分
 */
function getPoints() {
  return memberInfo.points
}

/**
 * 获取积分记录
 * @param {Object} options - 筛选选项
 * @param {string} options.type - 记录类型：earn-获得 exchange-兑换 sign-签到
 * @returns {Array} 积分记录列表
 */
function getPointsHistory(options = {}) {
  let result = [...memberInfo.pointsHistory]

  if (options.type) {
    result = result.filter(item => item.type === options.type)
  }

  return result.sort((a, b) => new Date(b.time) - new Date(a.time))
}

/**
 * 消费积分
 * @param {number} amount - 消费积分数
 * @param {string} desc - 消费描述
 * @returns {boolean} 是否成功
 */
function consumePoints(amount, desc) {
  if (memberInfo.points >= amount) {
    memberInfo.points -= amount
    memberInfo.pointsHistory.push({
      id: 'PH' + Date.now(),
      type: 'exchange',
      amount: -amount,
      desc: desc,
      time: new Date().toISOString().replace('T', ' ').substring(0, 19)
    })
    return true
  }
  return false
}

/**
 * 增加积分
 * @param {number} amount - 增加积分数
 * @param {string} desc - 增加描述
 * @param {string} orderId - 关联订单ID（可选）
 */
function addPoints(amount, desc, orderId) {
  memberInfo.points += amount
  memberInfo.totalPoints += amount
  memberInfo.pointsHistory.push({
    id: 'PH' + Date.now(),
    type: 'earn',
    amount: amount,
    desc: desc,
    time: new Date().toISOString().replace('T', ' ').substring(0, 19),
    orderId: orderId || ''
  })
}

module.exports = {
  userInfo,
  memberInfo,
  getUserInfo,
  getMemberInfo,
  getPoints,
  getPointsHistory,
  consumePoints,
  addPoints
}
