/**
 * 加载组件
 * 提供三种加载动画样式：spinner（旋转）、skeleton（骨架屏）、dots（跳动圆点）
 * 支持居中覆盖层模式，用于页面和局部加载状态
 */
Component({
  options: {
    styleIsolation: 'apply-shared',
    virtualHost: true
  },

  properties: {
    // 是否显示加载状态
    visible: {
      type: Boolean,
      value: true
    },
    // 加载动画类型：spinner / skeleton / dots
    type: {
      type: String,
      value: 'spinner'
    },
    // 加载提示文字
    text: {
      type: String,
      value: '加载中...'
    }
  },

  data: {
    // 骨架屏行数（用于 skeleton 类型）
    skeletonLines: [1, 2, 3, 4, 5]
  },

  methods: {
    /**
     * 阻止事件冒泡和穿透
     */
    noop: function () {}
  }
})
