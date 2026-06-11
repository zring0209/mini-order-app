/**
 * 价格展示组件
 * 将价格格式化为 ¥XX.XX 格式，分为符号/整数/小数三部分
 * 支持三种尺寸和删除线样式（用于原价展示）
 */
const util = require('../../utils/util')

Component({
  options: {
    styleIsolation: 'apply-shared',
    virtualHost: true
  },

  properties: {
    // 价格数值（单位：元，如 16.5 表示 16.50 元）
    price: {
      type: Number,
      value: 0
    },
    // 尺寸：sm / md / lg
    size: {
      type: String,
      value: 'md'
    },
    // 自定义颜色（默认使用品牌色）
    color: {
      type: String,
      value: ''
    },
    // 是否显示删除线（用于原价划线）
    strike: {
      type: Boolean,
      value: false
    }
  },

  data: {
    // 人民币符号
    symbol: '¥',
    // 整数部分
    integerPart: '0',
    // 小数部分
    decimalPart: '00'
  },

  observers: {
    'price': function (price) {
      this._formatPrice(price)
    }
  },

  lifetimes: {
    attached: function () {
      this._formatPrice(this.data.price)
    }
  },

  methods: {
    /**
     * 格式化价格，拆分为符号、整数、小数三部分
     * @param {number} price - 价格数值
     */
    _formatPrice: function (price) {
      if (typeof price !== 'number' || isNaN(price)) {
        this.setData({
          integerPart: '0',
          decimalPart: '00'
        })
        return
      }

      // 保留两位小数
      const formatted = Math.abs(price).toFixed(2)
      const parts = formatted.split('.')

      this.setData({
        symbol: price < 0 ? '-¥' : '¥',
        integerPart: parts[0],
        decimalPart: parts[1]
      })
    }
  }
})
