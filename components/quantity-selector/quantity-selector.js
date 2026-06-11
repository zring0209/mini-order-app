/**
 * 数量选择器组件
 * 用于商品详情、购物车等场景的数量增减操作
 * 支持三种尺寸：sm（小）、md（中）、lg（大）
 */
Component({
  options: {
    // 允许样式隔离
    styleIsolation: 'apply-shared',
    // 虚拟化节点，减少节点数量
    virtualHost: true
  },

  properties: {
    // 当前数量
    value: {
      type: Number,
      value: 1
    },
    // 最小值
    min: {
      type: Number,
      value: 1
    },
    // 最大值
    max: {
      type: Number,
      value: 99
    },
    // 尺寸：sm / md / lg
    size: {
      type: String,
      value: 'md'
    }
  },

  data: {
    // 当前显示的数量（内部维护）
    currentValue: 1,
    // 减号按钮是否禁用
    minusDisabled: false,
    // 加号按钮是否禁用
    plusDisabled: false
  },

  observers: {
    'value, min, max': function (value, min, max) {
      const currentValue = Math.max(min, Math.min(max, value || min))
      this.setData({
        currentValue: currentValue,
        minusDisabled: currentValue <= min,
        plusDisabled: currentValue >= max
      })
    }
  },

  lifetimes: {
    attached: function () {
      const { value, min, max } = this.data
      const currentValue = Math.max(min, Math.min(max, value || min))
      this.setData({
        currentValue: currentValue,
        minusDisabled: currentValue <= min,
        plusDisabled: currentValue >= max
      })
    }
  },

  methods: {
    /**
     * 减少数量
     */
    onMinus: function () {
      const { currentValue, min } = this.data
      if (currentValue <= min) return

      const newValue = currentValue - 1
      this._updateValue(newValue)
    },

    /**
     * 增加数量
     */
    onPlus: function () {
      const { currentValue, max } = this.data
      if (currentValue >= max) return

      const newValue = currentValue + 1
      this._updateValue(newValue)
    },

    /**
     * 更新数量值并触发事件
     * @param {number} newValue - 新的数量值
     */
    _updateValue: function (newValue) {
      const { min, max } = this.data
      const clampedValue = Math.max(min, Math.min(max, newValue))

      this.setData({
        currentValue: clampedValue,
        minusDisabled: clampedValue <= min,
        plusDisabled: clampedValue >= max
      })

      // 触发 change 事件，返回新数量
      this.triggerEvent('change', { value: clampedValue })
    }
  }
})
