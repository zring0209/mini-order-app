/**
 * 门店数据模块
 * 模拟5家门店信息，包含地理位置、营业状态等
 */

const stores = [
  {
    id: 'S001',
    name: '万象城旗舰店',
    address: '深圳市福田区福华三路万象城B1层 B1-018',
    phone: '0755-88886601',
    latitude: 22.533919,
    longitude: 114.054615,
    businessHours: '10:00 - 22:00',
    status: '营业中',
    distance: 1.2,
    estimatedWaitTime: 15,
    todaySales: 326,
    features: ['堂食', '外卖', '自提', '停车方便'],
    image: '/images/stores/mixc-flagship.png'
  },
  {
    id: 'S002',
    name: '海岸城中心店',
    address: '深圳市南山区文心五路海岸城购物中心 2楼 L2-032',
    phone: '0755-88886602',
    latitude: 22.519328,
    longitude: 113.934676,
    businessHours: '10:00 - 22:00',
    status: '营业中',
    distance: 3.5,
    estimatedWaitTime: 20,
    todaySales: 258,
    features: ['堂食', '外卖', '自提'],
    image: '/images/stores/coastal-city.png'
  },
  {
    id: 'S003',
    name: '壹方城店',
    address: '深圳市宝安区新湖路壹方城购物中心 L1层 L1-056',
    phone: '0755-88886603',
    latitude: 22.555128,
    longitude: 113.883026,
    businessHours: '10:00 - 22:00',
    status: '营业中',
    distance: 8.7,
    estimatedWaitTime: 10,
    todaySales: 189,
    features: ['堂食', '外卖', '自提', '地铁直达'],
    image: '/images/stores/uniwalk.png'
  },
  {
    id: 'S004',
    name: '卓悦中心店',
    address: '深圳市福田区福华路卓悦中心 One Avenue B2层 B2-028',
    phone: '0755-88886604',
    latitude: 22.536919,
    longitude: 114.061615,
    businessHours: '10:00 - 21:30',
    status: '休息中',
    distance: 2.1,
    estimatedWaitTime: 0,
    todaySales: 0,
    features: ['堂食', '自提'],
    image: '/images/stores/one-avenue.png'
  },
  {
    id: 'S005',
    name: '龙华壹方天地店',
    address: '深圳市龙华区景龙建设路与民治大道交汇处壹方天地 A区 L1-015',
    phone: '0755-88886605',
    latitude: 22.638919,
    longitude: 114.031615,
    businessHours: '09:30 - 22:00',
    status: '营业中',
    distance: 15.3,
    estimatedWaitTime: 8,
    todaySales: 412,
    features: ['堂食', '外卖', '自提', '免费停车'],
    image: '/images/stores/longhua-yifang.png'
  },
  {
    id: 'S006',
    name: '科技园腾讯店',
    address: '深圳市南山区科技中一路腾讯大厦 1楼 101',
    phone: '0755-88886606',
    latitude: 22.540919,
    longitude: 113.934615,
    businessHours: '08:30 - 20:00',
    status: '营业中',
    distance: 5.8,
    estimatedWaitTime: 25,
    todaySales: 567,
    features: ['自提', '外卖'],
    image: '/images/stores/tencent-building.png'
  }
]

/**
 * 获取所有门店列表
 * @returns {Array} 门店列表
 */
function getAllStores() {
  return stores
}

/**
 * 根据门店ID获取门店详情
 * @param {string} storeId - 门店ID
 * @returns {Object|null} 门店详情
 */
function getStoreById(storeId) {
  return stores.find(item => item.id === storeId) || null
}

/**
 * 获取距离最近的门店
 * @returns {Object} 最近门店信息
 */
function getNearestStore() {
  return stores.reduce((nearest, store) => {
    return store.distance < nearest.distance ? store : nearest
  })
}

/**
 * 获取营业中的门店
 * @returns {Array} 营业中的门店列表
 */
function getOpenStores() {
  return stores.filter(store => store.status === '营业中')
}

module.exports = {
  stores,
  getAllStores,
  getStoreById,
  getNearestStore,
  getOpenStores
}
