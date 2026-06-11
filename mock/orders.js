/**
 * 订单数据模块
 * 包含5种不同状态的订单，覆盖完整订单生命周期
 */

const orders = [
  // 待支付订单
  {
    id: 'ORD001',
    orderNo: 'MT20260611100001',
    storeInfo: {
      id: 'S001',
      name: '万象城旗舰店',
      address: '深圳市福田区福华三路万象城B1层 B1-018'
    },
    items: [
      {
        productId: 'P005',
        name: '多肉葡萄',
        image: '/images/products/grape-fruit-tea.png',
        price: 22,
        specs: { '规格': '大杯' },
        extras: ['珍珠'],
        sweetness: '五分糖',
        temperature: '少冰',
        quantity: 1,
        totalPrice: 27 // 22 + 3(大杯) + 2(珍珠)
      },
      {
        productId: 'P019',
        name: '脏脏麻薯',
        image: '/images/products/dirty-mochi.png',
        price: 8,
        specs: { '规格': '2个' },
        extras: [],
        sweetness: '',
        temperature: '',
        quantity: 1,
        totalPrice: 15 // 8 + 7(2个)
      }
    ],
    totalPrice: 42,
    originalPrice: 42,
    couponDiscount: 0,
    status: '待支付',
    pickupCode: '',
    createdAt: '2026-06-11 10:00:15',
    estimatedTime: '2026-06-11 10:20:00',
    remark: '麻烦多给点葡萄肉，谢谢'
  },
  // 制作中订单
  {
    id: 'ORD002',
    orderNo: 'MT20260611095002',
    storeInfo: {
      id: 'S001',
      name: '万象城旗舰店',
      address: '深圳市福田区福华三路万象城B1层 B1-018'
    },
    items: [
      {
        productId: 'P001',
        name: '招牌黑糖珍珠奶茶',
        image: '/images/products/classic-pearl-milk-tea.png',
        price: 16,
        specs: { '规格': '超大杯' },
        extras: ['珍珠', '芝士奶盖'],
        sweetness: '七分糖',
        temperature: '常温',
        quantity: 2,
        totalPrice: 56 // (16 + 6(超大杯) + 2(珍珠) + 5(奶盖)) * 2
      }
    ],
    totalPrice: 46,
    originalPrice: 56,
    couponDiscount: 10,
    status: '制作中',
    pickupCode: 'A037',
    createdAt: '2026-06-11 09:50:30',
    estimatedTime: '2026-06-11 10:10:00',
    remark: ''
  },
  // 待取餐订单
  {
    id: 'ORD003',
    orderNo: 'MT20260611093003',
    storeInfo: {
      id: 'S002',
      name: '海岸城中心店',
      address: '深圳市南山区文心五路海岸城购物中心 2楼 L2-032'
    },
    items: [
      {
        productId: 'P008',
        name: '霸气芝芝草莓',
        image: '/images/products/strawberry-cheese-foam.png',
        price: 25,
        specs: { '规格': '大杯' },
        extras: [],
        sweetness: '三分糖',
        temperature: '去冰',
        quantity: 1,
        totalPrice: 28 // 25 + 3(大杯)
      },
      {
        productId: 'P013',
        name: '鸭屎香柠檬茶',
        image: '/images/products/duck-shit-lemon-tea.png',
        price: 16,
        specs: { '规格': '大杯' },
        extras: ['仙草'],
        sweetness: '五分糖',
        temperature: '正常冰',
        quantity: 1,
        totalPrice: 21 // 16 + 3(大杯) + 2(仙草)
      },
      {
        productId: 'P022',
        name: '蛋挞（2个装）',
        image: '/images/products/egg-tart.png',
        price: 14,
        specs: { '规格': '2个' },
        extras: [],
        sweetness: '',
        temperature: '',
        quantity: 1,
        totalPrice: 14
      }
    ],
    totalPrice: 63,
    originalPrice: 63,
    couponDiscount: 0,
    status: '待取餐',
    pickupCode: 'B012',
    createdAt: '2026-06-11 09:30:45',
    estimatedTime: '2026-06-11 09:50:00',
    remark: '少冰尽量多一点冰块'
  },
  // 已完成订单
  {
    id: 'ORD004',
    orderNo: 'MT20260610085004',
    storeInfo: {
      id: 'S006',
      name: '科技园腾讯店',
      address: '深圳市南山区科技中一路腾讯大厦 1楼 101'
    },
    items: [
      {
        productId: 'P003',
        name: '茉莉奶绿',
        image: '/images/products/jasmine-milk-green.png',
        price: 15,
        specs: { '规格': '中杯' },
        extras: ['椰果'],
        sweetness: '无糖',
        temperature: '去冰',
        quantity: 1,
        totalPrice: 17 // 15 + 2(椰果)
      }
    ],
    totalPrice: 17,
    originalPrice: 17,
    couponDiscount: 0,
    status: '已完成',
    pickupCode: 'C089',
    createdAt: '2026-06-10 08:50:20',
    estimatedTime: '2026-06-10 09:05:00',
    remark: ''
  },
  // 已取消订单
  {
    id: 'ORD005',
    orderNo: 'MT20260609152005',
    storeInfo: {
      id: 'S003',
      name: '壹方城店',
      address: '深圳市宝安区新湖路壹方城购物中心 L1层 L1-056'
    },
    items: [
      {
        productId: 'P016',
        name: '生椰抹茶拿铁',
        image: '/images/products/matcha-coconut-latte.png',
        price: 26,
        specs: { '规格': '大杯' },
        extras: ['布丁'],
        sweetness: '三分糖',
        temperature: '少冰',
        quantity: 1,
        totalPrice: 31 // 26 + 3(大杯) + 2(布丁)
      },
      {
        productId: 'P021',
        name: '流心泡芙',
        image: '/images/products/cream-puff.png',
        price: 10,
        specs: { '规格': '2个' },
        extras: [],
        sweetness: '',
        temperature: '',
        quantity: 1,
        totalPrice: 19 // 10 + 9(2个)
      }
    ],
    totalPrice: 50,
    originalPrice: 50,
    couponDiscount: 0,
    status: '已取消',
    pickupCode: '',
    createdAt: '2026-06-09 15:20:10',
    estimatedTime: '2026-06-09 15:40:00',
    cancelReason: '门店休息中，自动取消',
    remark: ''
  },
  // 另一个已完成订单（展示历史记录）
  {
    id: 'ORD006',
    orderNo: 'MT20260608183006',
    storeInfo: {
      id: 'S001',
      name: '万象城旗舰店',
      address: '深圳市福田区福华三路万象城B1层 B1-018'
    },
    items: [
      {
        productId: 'P007',
        name: '杨枝甘露',
        image: '/images/products/mango-pomelo-sago.png',
        price: 23,
        specs: { '规格': '超大杯' },
        extras: ['红豆'],
        sweetness: '五分糖',
        temperature: '少冰',
        quantity: 1,
        totalPrice: 32 // 23 + 6(超大杯) + 3(红豆)
      },
      {
        productId: 'P002',
        name: '鲜奶芋泥啵啵',
        image: '/images/products/taro-bubble-milk.png',
        price: 18,
        specs: { '规格': '大杯' },
        extras: [],
        sweetness: '七分糖',
        temperature: '热',
        quantity: 1,
        totalPrice: 21 // 18 + 3(大杯)
      }
    ],
    totalPrice: 53,
    originalPrice: 53,
    couponDiscount: 0,
    status: '已完成',
    pickupCode: 'A156',
    createdAt: '2026-06-08 18:30:55',
    estimatedTime: '2026-06-08 18:50:00',
    remark: '芋泥多一点'
  }
]

/**
 * 获取所有订单
 * @param {Object} options - 筛选选项
 * @param {string} options.status - 按状态筛选
 * @returns {Array} 订单列表
 */
function getOrders(options = {}) {
  let result = [...orders]

  if (options.status) {
    result = result.filter(order => order.status === options.status)
  }

  // 按创建时间倒序排列
  result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  return result
}

/**
 * 根据订单ID获取订单详情
 * @param {string} orderId - 订单ID
 * @returns {Object|null} 订单详情
 */
function getOrderById(orderId) {
  return orders.find(item => item.id === orderId) || null
}

/**
 * 根据订单号获取订单详情
 * @param {string} orderNo - 订单号
 * @returns {Object|null} 订单详情
 */
function getOrderByNo(orderNo) {
  return orders.find(item => item.orderNo === orderNo) || null
}

module.exports = {
  orders,
  getOrders,
  getOrderById,
  getOrderByNo
}
