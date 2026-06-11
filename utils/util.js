/**
 * 通用工具函数模块
 * 提供价格格式化、时间处理、订单号生成、距离计算、
 * 防抖节流、Toast 提示等常用工具方法
 */

// ==================== 价格相关 ====================

/**
 * 格式化价格
 * 将数字格式化为带人民币符号的字符串，保留两位小数
 * @param {number} price - 价格数值
 * @param {boolean} withSymbol - 是否包含人民币符号（默认 true）
 * @returns {string} 格式化后的价格字符串
 * @example
 *   formatPrice(16)      // => '¥16.00'
 *   formatPrice(16.5)    // => '¥16.50'
 *   formatPrice(0)        // => '¥0.00'
 *   formatPrice(16, false) // => '16.00'
 */
function formatPrice(price, withSymbol = true) {
  if (typeof price !== 'number' || isNaN(price)) {
    return withSymbol ? '¥0.00' : '0.00'
  }
  const formatted = price.toFixed(2)
  return withSymbol ? `¥${formatted}` : formatted
}

/**
 * 计算商品单价（含规格和加料的价格）
 * @param {Object} product - 商品对象
 * @param {Object} selectedSpecs - 已选规格 { '规格': '大杯' }
 * @param {Array} selectedExtras - 已选加料 ['珍珠', '布丁']
 * @returns {number} 计算后的单价
 */
function calculateItemPrice(product, selectedSpecs = {}, selectedExtras = []) {
  let totalPrice = product.price

  // 计算规格加价
  if (product.specs && selectedSpecs) {
    product.specs.forEach(spec => {
      const selectedOption = selectedSpecs[spec.name]
      if (selectedOption) {
        const optionIndex = spec.options.indexOf(selectedOption)
        if (optionIndex >= 0 && spec.prices[optionIndex]) {
          totalPrice += spec.prices[optionIndex]
        }
      }
    })
  }

  // 计算加料加价
  if (product.extras && selectedExtras && selectedExtras.length > 0) {
    product.extras.forEach(extra => {
      selectedExtras.forEach(selectedExtra => {
        const optionIndex = extra.options.indexOf(selectedExtra)
        if (optionIndex >= 0 && extra.prices[optionIndex]) {
          totalPrice += extra.prices[optionIndex]
        }
      })
    })
  }

  return totalPrice
}

// ==================== 时间相关 ====================

/**
 * 格式化时间
 * 将日期对象或时间字符串格式化为友好的显示格式
 * @param {Date|string|number} date - 日期对象、时间戳或日期字符串
 * @param {string} format - 格式类型：'full' | 'date' | 'time' | 'relative'
 * @returns {string} 格式化后的时间字符串
 * @example
 *   formatTime(new Date(), 'full')     // => '2026-06-11 10:30:00'
 *   formatTime(new Date(), 'date')    // => '2026-06-11'
 *   formatTime(new Date(), 'time')    // => '10:30:00'
 *   formatTime(new Date(), 'relative') // => '刚刚' / '5分钟前'
 */
function formatTime(date, format = 'full') {
  if (!date) return ''

  const d = date instanceof Date ? date : new Date(date)
  if (isNaN(d.getTime())) return ''

  const pad = (n) => String(n).padStart(2, '0')

  const year = d.getFullYear()
  const month = pad(d.getMonth() + 1)
  const day = pad(d.getDate())
  const hours = pad(d.getHours())
  const minutes = pad(d.getMinutes())
  const seconds = pad(d.getSeconds())

  switch (format) {
    case 'full':
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
    case 'date':
      return `${year}-${month}-${day}`
    case 'time':
      return `${hours}:${minutes}:${seconds}`
    case 'short':
      return `${month}-${day} ${hours}:${minutes}`
    case 'relative':
      return formatRelativeTime(d)
    default:
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
  }
}

/**
 * 格式化相对时间（几分钟前、几小时前等）
 * @param {Date} date - 日期对象
 * @returns {string} 相对时间描述
 */
function formatRelativeTime(date) {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (seconds < 60) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 7) return `${days}天前`

  // 超过7天显示日期
  return formatTime(date, 'short')
}

// ==================== 订单号与取餐码 ====================

/**
 * 生成订单号
 * 格式：MT + 年月日时分秒 + 3位随机数
 * @returns {string} 订单号
 * @example 'MT20260611103025789'
 */
function generateOrderNo() {
  const now = new Date()
  const dateStr = now.getFullYear().toString() +
    String(now.getMonth() + 1).padStart(2, '0') +
    String(now.getDate()).padStart(2, '0') +
    String(now.getHours()).padStart(2, '0') +
    String(now.getMinutes()).padStart(2, '0') +
    String(now.getSeconds()).padStart(2, '0')
  const random = String(Math.floor(Math.random() * 1000)).padStart(3, '0')
  return `MT${dateStr}${random}`
}

/**
 * 生成取餐码
 * 格式：1个字母（A-C）+ 3位数字
 * @returns {string} 取餐码
 * @example 'A037'
 */
function generatePickupCode() {
  const letters = ['A', 'B', 'C']
  const letter = letters[Math.floor(Math.random() * letters.length)]
  const number = String(Math.floor(Math.random() * 1000)).padStart(3, '0')
  return `${letter}${number}`
}

// ==================== 地理位置相关 ====================

/**
 * 计算两个经纬度坐标之间的距离（Haversine 公式）
 * @param {number} lat1 - 第一个坐标的纬度
 * @param {number} lng1 - 第一个坐标的经度
 * @param {number} lat2 - 第二个坐标的纬度
 * @param {number} lng2 - 第二个坐标的经度
 * @returns {number} 距离（单位：公里，保留1位小数）
 */
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371 // 地球半径（公里）

  const toRad = (deg) => deg * (Math.PI / 180)

  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)

  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2)

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  const distance = R * c
  return Math.round(distance * 10) / 10
}

/**
 * 格式化距离显示
 * @param {number} distance - 距离（公里）
 * @returns {string} 格式化后的距离字符串
 * @example
 *   formatDistance(1.2)   // => '1.2km'
 *   formatDistance(0.5)   // => '500m'
 *   formatDistance(0.05)  // => '50m'
 */
function formatDistance(distance) {
  if (distance >= 1) {
    return `${distance.toFixed(1)}km`
  }
  return `${Math.round(distance * 1000)}m`
}

// ==================== 防抖与节流 ====================

/**
 * 防抖函数
 * 在事件被触发后延迟执行回调，若在延迟期间再次触发则重新计时
 * @param {Function} fn - 需要防抖的函数
 * @param {number} delay - 延迟时间（毫秒），默认 300ms
 * @returns {Function} 防抖处理后的函数
 */
function debounce(fn, delay = 300) {
  let timer = null

  return function (...args) {
    if (timer) {
      clearTimeout(timer)
    }

    timer = setTimeout(() => {
      fn.apply(this, args)
      timer = null
    }, delay)
  }
}

/**
 * 节流函数
 * 在指定时间间隔内最多执行一次回调
 * @param {Function} fn - 需要节流的函数
 * @param {number} interval - 时间间隔（毫秒），默认 300ms
 * @returns {Function} 节流处理后的函数
 */
function throttle(fn, interval = 300) {
  let lastTime = 0

  return function (...args) {
    const now = Date.now()

    if (now - lastTime >= interval) {
      fn.apply(this, args)
      lastTime = now
    }
  }
}

// ==================== 微信小程序 UI 提示 ====================

/**
 * 显示 Toast 提示
 * @param {string} title - 提示内容
 * @param {string} icon - 图标类型：'success' | 'error' | 'loading' | 'none'
 * @param {number} duration - 显示时长（毫秒），默认 1500ms
 */
function showToast(title, icon = 'none', duration = 1500) {
  // 微信小程序环境
  if (typeof wx !== 'undefined' && wx.showToast) {
    wx.showToast({
      title: title,
      icon: icon,
      duration: duration
    })
  } else {
    // 开发环境 fallback
    console.log(`[Toast] ${title}`)
  }
}

/**
 * 显示 Loading 提示
 * @param {string} title - 提示内容，默认 '加载中...'
 * @param {boolean} mask - 是否显示透明蒙层，默认 true
 */
function showLoading(title = '加载中...', mask = true) {
  if (typeof wx !== 'undefined' && wx.showLoading) {
    wx.showLoading({
      title: title,
      mask: mask
    })
  } else {
    console.log(`[Loading] ${title}`)
  }
}

/**
 * 隐藏 Loading 提示
 */
function hideLoading() {
  if (typeof wx !== 'undefined' && wx.hideLoading) {
    wx.hideLoading()
  } else {
    console.log('[Loading] hidden')
  }
}

/**
 * 显示模态对话框
 * @param {string} content - 提示内容
 * @param {string} title - 标题
 * @param {boolean} showCancel - 是否显示取消按钮
 * @returns {Promise<boolean>} 用户是否确认
 */
function showModal(content, title = '提示', showCancel = true) {
  if (typeof wx !== 'undefined' && wx.showModal) {
    return new Promise((resolve) => {
      wx.showModal({
        title: title,
        content: content,
        showCancel: showCancel,
        success: (res) => resolve(res.confirm)
      })
    })
  }

  // 开发环境 fallback
  console.log(`[Modal] ${title}: ${content}`)
  return Promise.resolve(true)
}

// ==================== 数据处理工具 ====================

/**
 * 深拷贝对象
 * @param {*} obj - 需要拷贝的对象
 * @returns {*} 拷贝后的对象
 */
function deepClone(obj) {
  if (obj === null || typeof obj !== 'object') return obj
  return JSON.parse(JSON.stringify(obj))
}

/**
 * 生成唯一ID
 * @param {string} prefix - ID前缀
 * @returns {string} 唯一ID
 */
function generateId(prefix = '') {
  const timestamp = Date.now().toString(36)
  const random = Math.random().toString(36).substring(2, 8)
  return prefix ? `${prefix}_${timestamp}${random}` : `${timestamp}${random}`
}

/**
 * 手机号脱敏处理
 * @param {string} phone - 手机号
 * @returns {string} 脱敏后的手机号
 * @example maskPhone('13812345678') // => '138****5678'
 */
function maskPhone(phone) {
  if (!phone || phone.length < 11) return phone
  return phone.substring(0, 3) + '****' + phone.substring(7)
}

/**
 * 数字千分位格式化
 * @param {number} num - 数字
 * @returns {string} 格式化后的字符串
 * @example formatNumber(8562) // => '8,562'
 */
function formatNumber(num) {
  if (typeof num !== 'number' || isNaN(num)) return '0'
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

module.exports = {
  // 价格相关
  formatPrice,
  calculateItemPrice,

  // 时间相关
  formatTime,
  formatRelativeTime,

  // 订单号与取餐码
  generateOrderNo,
  generatePickupCode,

  // 地理位置
  calculateDistance,
  formatDistance,

  // 防抖节流
  debounce,
  throttle,

  // UI 提示
  showToast,
  showLoading,
  hideLoading,
  showModal,

  // 数据处理
  deepClone,
  generateId,
  maskPhone,
  formatNumber
}
