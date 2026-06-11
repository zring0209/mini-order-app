/**
 * 订单状态标签组件
 * 根据订单状态字符串，自动匹配显示文字和颜色样式
 * 用于订单列表、订单详情等场景
 */
Component({
  options: {
    styleIsolation: 'apply-shared',
    virtualHost: true
  },

  properties: {
    // 订单状态字符串
    // 支持值：pending_payment / making / ready / completed / cancelled
    status: {
      type: String,
      value: ''
    }
  },

  data: {
    // 状态配置映射表
    statusMap: {
      // 待支付 - 橙色
      pending_payment: {
        text: '待支付',
        className: 'order-status--pending'
      },
      // 制作中 - 蓝色
      making: {
        text: '制作中',
        className: 'order-status--making'
      },
      // 待取餐 - 绿色
      ready: {
        text: '待取餐',
        className: 'order-status--ready'
      },
      // 已完成 - 灰色
      completed: {
        text: '已完成',
        className: 'order-status--completed'
      },
      // 已取消 - 红色
      cancelled: {
        text: '已取消',
        className: 'order-status--cancelled'
      }
    },
    // 当前状态显示文字
    displayText: '',
    // 当前状态样式类名
    statusClass: ''
  },

  observers: {
    'status': function (status) {
      this._updateStatus(status)
    }
  },

  lifetimes: {
    attached: function () {
      this._updateStatus(this.data.status)
    }
  },

  methods: {
    /**
     * 根据状态更新显示文字和样式
     * @param {string} status - 订单状态字符串
     */
    _updateStatus: function (status) {
      const { statusMap } = this.data
      const config = statusMap[status]

      if (config) {
        this.setData({
          displayText: config.text,
          statusClass: config.className
        })
      } else {
        // 未知状态使用默认样式
        this.setData({
          displayText: status || '未知',
          statusClass: 'order-status--default'
        })
      }
    }
  }
})
