/**
 * 空状态组件
 * 用于购物车、订单、优惠券、网络异常、搜索无结果等空状态展示
 * 根据 type 自动匹配图标和默认文案，支持自定义覆盖
 */
Component({
  options: {
    styleIsolation: 'apply-shared',
    virtualHost: true
  },

  properties: {
    // 空状态类型：cart / order / coupon / network / search
    type: {
      type: String,
      value: 'cart'
    },
    // 自定义提示文字（优先级高于默认文案）
    text: {
      type: String,
      value: ''
    },
    // 操作按钮文字
    buttonText: {
      type: String,
      value: ''
    },
    // 是否显示操作按钮
    showButton: {
      type: Boolean,
      value: false
    }
  },

  data: {
    // 默认文案映射
    defaultTexts: {
      cart: '购物车空空如也',
      order: '暂无订单记录',
      coupon: '暂无可用优惠券',
      network: '网络连接失败',
      search: '未找到相关内容'
    },
    // 默认按钮文字映射
    defaultButtonTexts: {
      cart: '去点单',
      order: '查看订单',
      coupon: '领取优惠券',
      network: '重新加载',
      search: '清空搜索'
    },
    // 最终显示的文案
    displayText: '',
    // 最终显示的按钮文字
    displayButtonText: ''
  },

  observers: {
    'type, text, buttonText': function (type, text, buttonText) {
      const { defaultTexts, defaultButtonTexts } = this.data
      this.setData({
        displayText: text || defaultTexts[type] || '暂无数据',
        displayButtonText: buttonText || defaultButtonTexts[type] || '去看看'
      })
    }
  },

  lifetimes: {
    attached: function () {
      const { type, text, buttonText, defaultTexts, defaultButtonTexts } = this.data
      this.setData({
        displayText: text || defaultTexts[type] || '暂无数据',
        displayButtonText: buttonText || defaultButtonTexts[type] || '去看看'
      })
    }
  },

  methods: {
    /**
     * 操作按钮点击事件
     */
    onAction: function () {
      this.triggerEvent('action', { type: this.data.type })
    }
  }
})
