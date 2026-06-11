/**
 * 首页 Banner 数据模块
 * 模拟运营活动推广位
 */

const banners = [
  {
    id: 'BN001',
    title: '夏日鲜果季',
    subtitle: '全场鲜果茶第二杯半价',
    image: '/images/banners/summer-fruit-season.png',
    linkType: 'category',
    linkValue: 'C002',
    bgColor: '#FF6B6B',
    sort: 1,
    startTime: '2026-06-01 00:00:00',
    endTime: '2026-06-30 23:59:59'
  },
  {
    id: 'BN002',
    title: '新人专享福利',
    subtitle: '首单立减10元，注册即领',
    image: '/images/banners/new-user-welfare.png',
    linkType: 'coupon',
    linkValue: 'CPN001',
    bgColor: '#4ECDC4',
    sort: 2,
    startTime: '2026-06-01 00:00:00',
    endTime: '2026-07-31 23:59:59'
  },
  {
    id: 'BN003',
    title: '限定特饮上新',
    subtitle: '黑松露奶茶 / 桂花酒酿奶茶 限时发售',
    image: '/images/banners/limited-edition.png',
    linkType: 'category',
    linkValue: 'C004',
    bgColor: '#2C3E50',
    sort: 3,
    startTime: '2026-06-10 00:00:00',
    endTime: '2026-06-25 23:59:59'
  },
  {
    id: 'BN004',
    title: '会员积分兑好礼',
    subtitle: '1000积分兑换免费饮品一杯',
    image: '/images/banners/member-points.png',
    linkType: 'page',
    linkValue: '/pages/member/index',
    bgColor: '#F39C12',
    sort: 4,
    startTime: '2026-06-01 00:00:00',
    endTime: '2026-06-30 23:59:59'
  }
]

/**
 * 获取所有可用 Banner
 * @returns {Array} Banner 列表（按排序字段排列）
 */
function getBanners() {
  return [...banners].sort((a, b) => a.sort - b.sort)
}

/**
 * 根据 ID 获取 Banner 详情
 * @param {string} bannerId - Banner ID
 * @returns {Object|null} Banner 详情
 */
function getBannerById(bannerId) {
  return banners.find(item => item.id === bannerId) || null
}

module.exports = {
  banners,
  getBanners,
  getBannerById
}
