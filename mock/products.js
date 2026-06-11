/**
 * 商品数据模块
 * 对标喜茶/霸王茶姬风格的奶茶点单小程序
 * 包含5大分类、20+款真实感商品
 */

const products = [
  // ==================== 经典奶茶 ====================
  {
    id: 'P001',
    name: '招牌黑糖珍珠奶茶',
    categoryId: 'C001',
    categoryName: '经典奶茶',
    description: '精选锡兰红茶底，搭配手工熬制的黑糖珍珠，Q弹软糯，茶香与奶香完美融合',
    image: '/images/products/classic-pearl-milk-tea.png',
    price: 16,
    specs: [
      { name: '规格', options: ['中杯', '大杯', '超大杯'], prices: [0, 3, 6] }
    ],
    extras: [
      { name: '加料', options: ['珍珠', '椰果', '布丁', '仙草', '红豆', '芝士奶盖'], prices: [2, 2, 2, 2, 3, 5] }
    ],
    sweetness: ['无糖', '三分糖', '五分糖', '七分糖', '全糖'],
    temperature: ['去冰', '少冰', '正常冰', '常温', '热'],
    tags: ['人气推荐', '招牌'],
    salesCount: 8562,
    isAvailable: true
  },
  {
    id: 'P002',
    name: '鲜奶芋泥啵啵',
    categoryId: 'C001',
    categoryName: '经典奶茶',
    description: '精选荔浦芋头手工捣制芋泥，搭配鲜牛奶与Q弹啵啵，绵密顺滑，芋香浓郁',
    image: '/images/products/taro-bubble-milk.png',
    price: 18,
    specs: [
      { name: '规格', options: ['中杯', '大杯', '超大杯'], prices: [0, 3, 6] }
    ],
    extras: [
      { name: '加料', options: ['珍珠', '椰果', '布丁', '仙草', '红豆', '芝士奶盖'], prices: [2, 2, 2, 2, 3, 5] }
    ],
    sweetness: ['无糖', '三分糖', '五分糖', '七分糖', '全糖'],
    temperature: ['去冰', '少冰', '正常冰', '常温', '热'],
    tags: ['人气推荐'],
    salesCount: 6234,
    isAvailable: true
  },
  {
    id: 'P003',
    name: '茉莉奶绿',
    categoryId: 'C001',
    categoryName: '经典奶茶',
    description: '以福州茉莉花茶为底，融入优质鲜奶，花香清幽，口感清爽不腻',
    image: '/images/products/jasmine-milk-green.png',
    price: 15,
    specs: [
      { name: '规格', options: ['中杯', '大杯', '超大杯'], prices: [0, 3, 6] }
    ],
    extras: [
      { name: '加料', options: ['珍珠', '椰果', '布丁', '仙草', '红豆', '芝士奶盖'], prices: [2, 2, 2, 2, 3, 5] }
    ],
    sweetness: ['无糖', '三分糖', '五分糖', '七分糖', '全糖'],
    temperature: ['去冰', '少冰', '正常冰', '常温', '热'],
    tags: ['清爽推荐'],
    salesCount: 5120,
    isAvailable: true
  },
  {
    id: 'P004',
    name: '烤奶乌龙奶茶',
    categoryId: 'C001',
    categoryName: '经典奶茶',
    description: '采用台湾高山乌龙茶，经特殊烘焙工艺，焦香醇厚，搭配鲜奶回味悠长',
    image: '/images/products/roasted-oolong-milk-tea.png',
    price: 17,
    specs: [
      { name: '规格', options: ['中杯', '大杯', '超大杯'], prices: [0, 3, 6] }
    ],
    extras: [
      { name: '加料', options: ['珍珠', '椰果', '布丁', '仙草', '红豆', '芝士奶盖'], prices: [2, 2, 2, 2, 3, 5] }
    ],
    sweetness: ['无糖', '三分糖', '五分糖', '七分糖', '全糖'],
    temperature: ['去冰', '少冰', '正常冰', '常温', '热'],
    tags: [],
    salesCount: 3890,
    isAvailable: true
  },

  // ==================== 鲜果茶 ====================
  {
    id: 'P005',
    name: '多肉葡萄',
    categoryId: 'C002',
    categoryName: '鲜果茶',
    description: '当季新鲜巨峰葡萄手工捣碎，搭配茉莉茶底，果肉饱满，酸甜可口',
    image: '/images/products/grape-fruit-tea.png',
    price: 22,
    specs: [
      { name: '规格', options: ['中杯', '大杯', '超大杯'], prices: [0, 3, 6] }
    ],
    extras: [
      { name: '加料', options: ['珍珠', '椰果', '布丁', '仙草', '红豆', '芝士奶盖'], prices: [2, 2, 2, 2, 3, 5] }
    ],
    sweetness: ['无糖', '三分糖', '五分糖', '七分糖', '全糖'],
    temperature: ['去冰', '少冰', '正常冰'],
    tags: ['人气推荐', '季节限定'],
    salesCount: 9876,
    isAvailable: true
  },
  {
    id: 'P006',
    name: '满杯红柚',
    categoryId: 'C002',
    categoryName: '鲜果茶',
    description: '精选红心柚子果肉，搭配茉莉绿茶底，清新柚香，维C满满',
    image: '/images/products/grapefruit-fruit-tea.png',
    price: 20,
    specs: [
      { name: '规格', options: ['中杯', '大杯', '超大杯'], prices: [0, 3, 6] }
    ],
    extras: [
      { name: '加料', options: ['珍珠', '椰果', '布丁', '仙草', '红豆', '芝士奶盖'], prices: [2, 2, 2, 2, 3, 5] }
    ],
    sweetness: ['无糖', '三分糖', '五分糖', '七分糖', '全糖'],
    temperature: ['去冰', '少冰', '正常冰'],
    tags: ['新品'],
    salesCount: 4521,
    isAvailable: true
  },
  {
    id: 'P007',
    name: '杨枝甘露',
    categoryId: 'C002',
    categoryName: '鲜果茶',
    description: '芒果泥搭配西柚粒与椰浆，经典港式甜品茶饮化，浓郁香甜',
    image: '/images/products/mango-pomelo-sago.png',
    price: 23,
    specs: [
      { name: '规格', options: ['中杯', '大杯', '超大杯'], prices: [0, 3, 6] }
    ],
    extras: [
      { name: '加料', options: ['珍珠', '椰果', '布丁', '仙草', '红豆', '芝士奶盖'], prices: [2, 2, 2, 2, 3, 5] }
    ],
    sweetness: ['无糖', '三分糖', '五分糖', '七分糖', '全糖'],
    temperature: ['去冰', '少冰', '正常冰'],
    tags: ['人气推荐'],
    salesCount: 7345,
    isAvailable: true
  },
  {
    id: 'P008',
    name: '霸气芝芝草莓',
    categoryId: 'C002',
    categoryName: '鲜果茶',
    description: '新鲜草莓搭配醇厚芝士奶盖，酸甜果香与绵密奶香碰撞，颜值与口感并存',
    image: '/images/products/strawberry-cheese-foam.png',
    price: 25,
    specs: [
      { name: '规格', options: ['中杯', '大杯', '超大杯'], prices: [0, 3, 6] }
    ],
    extras: [
      { name: '加料', options: ['珍珠', '椰果', '布丁', '仙草', '红豆', '芝士奶盖'], prices: [2, 2, 2, 2, 3, 5] }
    ],
    sweetness: ['无糖', '三分糖', '五分糖', '七分糖', '全糖'],
    temperature: ['去冰', '少冰', '正常冰'],
    tags: ['人气推荐'],
    salesCount: 8123,
    isAvailable: true
  },
  {
    id: 'P009',
    name: '霸气橙子',
    categoryId: 'C002',
    categoryName: '鲜果茶',
    description: '精选赣南脐橙，手工鲜榨搭配茉莉茶底，酸甜清爽，满杯阳光味道',
    image: '/images/products/orange-fruit-tea.png',
    price: 19,
    specs: [
      { name: '规格', options: ['中杯', '大杯', '超大杯'], prices: [0, 3, 6] }
    ],
    extras: [
      { name: '加料', options: ['珍珠', '椰果', '布丁', '仙草', '红豆', '芝士奶盖'], prices: [2, 2, 2, 2, 3, 5] }
    ],
    sweetness: ['无糖', '三分糖', '五分糖', '七分糖', '全糖'],
    temperature: ['去冰', '少冰', '正常冰'],
    tags: [],
    salesCount: 3456,
    isAvailable: true
  },
  {
    id: 'P010',
    name: '生椰芒芒',
    categoryId: 'C002',
    categoryName: '鲜果茶',
    description: '新鲜芒果搭配厚椰乳，热带风味十足，椰香与果香交织，丝滑浓郁',
    image: '/images/products/coconut-mango.png',
    price: 24,
    specs: [
      { name: '规格', options: ['中杯', '大杯', '超大杯'], prices: [0, 3, 6] }
    ],
    extras: [
      { name: '加料', options: ['珍珠', '椰果', '布丁', '仙草', '红豆', '芝士奶盖'], prices: [2, 2, 2, 2, 3, 5] }
    ],
    sweetness: ['无糖', '三分糖', '五分糖', '七分糖', '全糖'],
    temperature: ['去冰', '少冰', '正常冰'],
    tags: ['新品'],
    salesCount: 5678,
    isAvailable: true
  },

  // ==================== 纯茶系列 ====================
  {
    id: 'P011',
    name: '桂花乌龙',
    categoryId: 'C003',
    categoryName: '纯茶系列',
    description: '台湾高山乌龙搭配桂林金桂花，茶汤金黄透亮，桂花香气清雅悠远',
    image: '/images/products/osmanthus-oolong.png',
    price: 12,
    specs: [
      { name: '规格', options: ['中杯', '大杯'], prices: [0, 3] }
    ],
    extras: [
      { name: '加料', options: ['珍珠', '椰果', '布丁', '仙草', '红豆', '芝士奶盖'], prices: [2, 2, 2, 2, 3, 5] }
    ],
    sweetness: ['无糖', '三分糖', '五分糖'],
    temperature: ['去冰', '少冰', '常温', '热'],
    tags: ['清爽推荐'],
    salesCount: 2345,
    isAvailable: true
  },
  {
    id: 'P012',
    name: '冰酿龙井',
    categoryId: 'C003',
    categoryName: '纯茶系列',
    description: '明前西湖龙井冷萃工艺，茶汤清冽甘甜，豆香与栗香交织，回味悠长',
    image: '/images/products/cold-brew-longjing.png',
    price: 14,
    specs: [
      { name: '规格', options: ['中杯', '大杯'], prices: [0, 3] }
    ],
    extras: [
      { name: '加料', options: ['珍珠', '椰果', '布丁', '仙草', '红豆', '芝士奶盖'], prices: [2, 2, 2, 2, 3, 5] }
    ],
    sweetness: ['无糖', '三分糖', '五分糖'],
    temperature: ['去冰', '少冰', '常温'],
    tags: [],
    salesCount: 1890,
    isAvailable: true
  },
  {
    id: 'P013',
    name: '鸭屎香柠檬茶',
    categoryId: 'C003',
    categoryName: '纯茶系列',
    description: '凤凰单丛鸭屎香搭配新鲜香水柠檬，独特花香与柠檬酸爽完美融合',
    image: '/images/products/duck-shit-lemon-tea.png',
    price: 16,
    specs: [
      { name: '规格', options: ['中杯', '大杯', '超大杯'], prices: [0, 3, 6] }
    ],
    extras: [
      { name: '加料', options: ['珍珠', '椰果', '布丁', '仙草', '红豆', '芝士奶盖'], prices: [2, 2, 2, 2, 3, 5] }
    ],
    sweetness: ['无糖', '三分糖', '五分糖', '七分糖'],
    temperature: ['去冰', '少冰', '正常冰'],
    tags: ['人气推荐'],
    salesCount: 6789,
    isAvailable: true
  },
  {
    id: 'P014',
    name: '茉莉初雪',
    categoryId: 'C003',
    categoryName: '纯茶系列',
    description: '六窨茉莉花茶，茶汤清澈如雪，花香馥郁，入口清甜回甘',
    image: '/images/products/jasmine-first-snow.png',
    price: 13,
    specs: [
      { name: '规格', options: ['中杯', '大杯'], prices: [0, 3] }
    ],
    extras: [
      { name: '加料', options: ['珍珠', '椰果', '布丁', '仙草', '红豆', '芝士奶盖'], prices: [2, 2, 2, 2, 3, 5] }
    ],
    sweetness: ['无糖', '三分糖', '五分糖'],
    temperature: ['去冰', '少冰', '常温', '热'],
    tags: ['清爽推荐'],
    salesCount: 3210,
    isAvailable: true
  },

  // ==================== 限定特饮 ====================
  {
    id: 'P015',
    name: '芝芝莓莓桃桃',
    categoryId: 'C004',
    categoryName: '限定特饮',
    description: '草莓与白桃双重果味碰撞，搭配芝士奶盖，粉嫩颜值，少女心爆棚',
    image: '/images/products/strawberry-peach-cheese.png',
    price: 28,
    specs: [
      { name: '规格', options: ['大杯', '超大杯'], prices: [0, 4] }
    ],
    extras: [
      { name: '加料', options: ['珍珠', '椰果', '布丁', '仙草', '红豆', '芝士奶盖'], prices: [2, 2, 2, 2, 3, 5] }
    ],
    sweetness: ['无糖', '三分糖', '五分糖', '七分糖', '全糖'],
    temperature: ['去冰', '少冰', '正常冰'],
    tags: ['季节限定', '新品'],
    salesCount: 4321,
    isAvailable: true
  },
  {
    id: 'P016',
    name: '生椰抹茶拿铁',
    categoryId: 'C004',
    categoryName: '限定特饮',
    description: '日本宇治抹茶搭配厚椰乳，茶味浓郁不苦涩，椰香丝滑，层次分明',
    image: '/images/products/matcha-coconut-latte.png',
    price: 26,
    specs: [
      { name: '规格', options: ['中杯', '大杯', '超大杯'], prices: [0, 3, 6] }
    ],
    extras: [
      { name: '加料', options: ['珍珠', '椰果', '布丁', '仙草', '红豆', '芝士奶盖'], prices: [2, 2, 2, 2, 3, 5] }
    ],
    sweetness: ['无糖', '三分糖', '五分糖', '七分糖'],
    temperature: ['去冰', '少冰', '正常冰', '常温', '热'],
    tags: ['季节限定'],
    salesCount: 5432,
    isAvailable: true
  },
  {
    id: 'P017',
    name: '黑松露奶茶',
    categoryId: 'C004',
    categoryName: '限定特饮',
    description: '意大利黑松露风味融入醇厚奶茶，奢华口感，层次丰富，品味非凡',
    image: '/images/products/truffle-milk-tea.png',
    price: 32,
    specs: [
      { name: '规格', options: ['大杯', '超大杯'], prices: [0, 4] }
    ],
    extras: [
      { name: '加料', options: ['珍珠', '椰果', '布丁', '仙草', '红豆', '芝士奶盖'], prices: [2, 2, 2, 2, 3, 5] }
    ],
    sweetness: ['无糖', '三分糖', '五分糖', '七分糖', '全糖'],
    temperature: ['去冰', '少冰', '正常冰', '常温', '热'],
    tags: ['限时优惠', '新品'],
    salesCount: 2100,
    isAvailable: true
  },
  {
    id: 'P018',
    name: '桂花酒酿奶茶',
    categoryId: 'C004',
    categoryName: '限定特饮',
    description: '古法酒酿搭配桂花乌龙奶茶，微醺桂花香，甜而不腻，秋日限定',
    image: '/images/products/osmanthus-rice-wine-milk-tea.png',
    price: 24,
    specs: [
      { name: '规格', options: ['中杯', '大杯', '超大杯'], prices: [0, 3, 6] }
    ],
    extras: [
      { name: '加料', options: ['珍珠', '椰果', '布丁', '仙草', '红豆', '芝士奶盖'], prices: [2, 2, 2, 2, 3, 5] }
    ],
    sweetness: ['无糖', '三分糖', '五分糖', '七分糖', '全糖'],
    temperature: ['去冰', '少冰', '正常冰', '常温', '热'],
    tags: ['季节限定'],
    salesCount: 3456,
    isAvailable: false
  },

  // ==================== 轻食小点 ====================
  {
    id: 'P019',
    name: '脏脏麻薯',
    categoryId: 'C005',
    categoryName: '轻食小点',
    description: '手工现做糯米麻薯，裹满可可粉，外酥里糯，一口咬下满满幸福感',
    image: '/images/products/dirty-mochi.png',
    price: 8,
    specs: [
      { name: '规格', options: ['1个', '2个', '3个'], prices: [0, 7, 14] }
    ],
    extras: [],
    sweetness: [],
    temperature: [],
    tags: ['人气推荐'],
    salesCount: 6543,
    isAvailable: true
  },
  {
    id: 'P020',
    name: '芝士蛋糕',
    categoryId: 'C005',
    categoryName: '轻食小点',
    description: '纽约风格重芝士蛋糕，浓郁细腻，搭配一杯清茶，午后完美搭配',
    image: '/images/products/cheesecake.png',
    price: 12,
    specs: [
      { name: '规格', options: ['1块', '2块'], prices: [0, 10] }
    ],
    extras: [],
    sweetness: [],
    temperature: [],
    tags: [],
    salesCount: 2890,
    isAvailable: true
  },
  {
    id: 'P021',
    name: '流心泡芙',
    categoryId: 'C005',
    categoryName: '轻食小点',
    description: '酥脆泡芙外壳，注入香草卡仕达酱，轻轻一咬，浓郁奶香瞬间流出',
    image: '/images/products/cream-puff.png',
    price: 10,
    specs: [
      { name: '规格', options: ['1个', '2个', '3个'], prices: [0, 9, 18] }
    ],
    extras: [],
    sweetness: [],
    temperature: [],
    tags: ['新品'],
    salesCount: 3210,
    isAvailable: true
  },
  {
    id: 'P022',
    name: '蛋挞（2个装）',
    categoryId: 'C005',
    categoryName: '轻食小点',
    description: '港式酥皮蛋挞，外层酥脆，内馅嫩滑，现烤出炉，蛋香四溢',
    image: '/images/products/egg-tart.png',
    price: 14,
    specs: [
      { name: '规格', options: ['2个', '4个'], prices: [0, 12] }
    ],
    extras: [],
    sweetness: [],
    temperature: [],
    tags: ['人气推荐'],
    salesCount: 4567,
    isAvailable: true
  }
]

/**
 * 商品分类数据
 */
const categories = [
  { id: 'C001', name: '经典奶茶', icon: '/images/icons/classic-tea.png', sort: 1 },
  { id: 'C002', name: '鲜果茶', icon: '/images/icons/fruit-tea.png', sort: 2 },
  { id: 'C003', name: '纯茶系列', icon: '/images/icons/pure-tea.png', sort: 3 },
  { id: 'C004', name: '限定特饮', icon: '/images/icons/special-drink.png', sort: 4 },
  { id: 'C005', name: '轻食小点', icon: '/images/icons/snack.png', sort: 5 }
]

/**
 * 根据分类ID获取商品列表
 * @param {string} categoryId - 分类ID，不传则返回全部
 * @returns {Array} 商品列表
 */
function getProductsByCategory(categoryId) {
  if (!categoryId) return products
  return products.filter(item => item.categoryId === categoryId)
}

/**
 * 根据商品ID获取商品详情
 * @param {string} productId - 商品ID
 * @returns {Object|null} 商品详情
 */
function getProductById(productId) {
  return products.find(item => item.id === productId) || null
}

/**
 * 获取推荐商品（根据标签筛选）
 * @param {string} tag - 标签名
 * @returns {Array} 推荐商品列表
 */
function getRecommendedProducts(tag) {
  if (!tag) return products.filter(item => item.tags.includes('人气推荐'))
  return products.filter(item => item.tags.includes(tag))
}

/**
 * 获取所有分类
 * @returns {Array} 分类列表
 */
function getCategories() {
  return categories
}

module.exports = {
  products,
  categories,
  getProductsByCategory,
  getProductById,
  getRecommendedProducts,
  getCategories
}
