/**
 * 门店列表页 - 逻辑层
 *
 * 功能：
 * 1. 加载门店列表
 * 2. 按距离排序
 * 3. 搜索门店（按名称/地址模糊搜索）
 * 4. 点击选择门店（返回上一页并更新全局门店）
 * 5. 查看门店详情（地址、电话、营业时间）
 * 6. 拨打电话
 * 7. 导航到门店（打开微信地图）
 */

const api = require('../../utils/api')
const util = require('../../utils/util')
const app = getApp()

Page({
  data: {
    // ---- 导航栏 ----
    statusBarHeight: 20,
    navBarHeight: 44,

    // ---- 搜索 ----
    searchKeyword: '',

    // ---- 门店列表 ----
    storeList: [],
    filteredList: [],

    // ---- 当前选中门店ID ----
    currentStoreId: '',

    // ---- 加载状态 ----
    loading: true
  },

  onLoad(options) {
    const { statusBarHeight, navBarHeight } = app.globalData
    this.setData({ statusBarHeight, navBarHeight })

    // 获取当前选中门店ID
    const currentStore = app.getCurrentStore()
    if (currentStore) {
      this.setData({ currentStoreId: currentStore.id })
    }
  },

  onShow() {
    this._loadStores()
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    this._loadStores().then(() => {
      wx.stopPullDownRefresh()
    })
  },

  // ==================== 私有方法 ====================

  /**
   * 加载门店列表并按距离排序
   * @private
   * @returns {Promise<void>}
   */
  async _loadStores() {
    this.setData({ loading: true })

    try {
      const res = await api.getStores()

      if (res.code === 0) {
        // 按距离升序排序
        const storeList = res.data.list.sort((a, b) => a.distance - b.distance)
        this.setData({
          storeList,
          filteredList: storeList
        })
      }
    } catch (err) {
      console.error('[StoreList] 加载门店列表失败:', err)
      util.showToast('加载失败，请重试')
    } finally {
      this.setData({ loading: false })
    }
  },

  /**
   * 搜索过滤门店
   * @private
   */
  _filterStores() {
    const keyword = this.data.searchKeyword.trim().toLowerCase()
    const storeList = this.data.storeList

    if (!keyword) {
      this.setData({ filteredList: storeList })
      return
    }

    const filtered = storeList.filter(store =>
      store.name.toLowerCase().includes(keyword) ||
      store.address.toLowerCase().includes(keyword)
    )

    this.setData({ filteredList: filtered })
  },

  // ==================== 事件处理 ====================

  /**
   * 搜索输入
   * @param {Object} e - 事件对象
   */
  handleSearchInput(e) {
    this.setData({
      searchKeyword: e.detail.value
    })
    // 防抖搜索
    this._filterStores()
  },

  /**
   * 清空搜索
   */
  handleSearchClear() {
    this.setData({
      searchKeyword: '',
      filteredList: this.data.storeList
    })
  },

  /**
   * 选择门店
   * 更新全局门店并返回上一页
   * @param {Object} e - 事件对象
   */
  handleSelectStore(e) {
    const { id } = e.currentTarget.dataset
    const store = this.data.storeList.find(s => s.id === id)
    if (!store) return

    // 检查门店是否营业中
    if (store.status !== '营业中') {
      util.showToast('该门店暂未营业')
      return
    }

    // 更新全局门店
    app.setCurrentStore(store)

    util.showToast(`已选择 ${store.name}`, 'success')

    // 延迟返回上一页
    setTimeout(() => {
      wx.navigateBack({ delta: 1 })
    }, 800)
  },

  /**
   * 拨打门店电话
   * @param {Object} e - 事件对象
   */
  handleCallStore(e) {
    const { phone } = e.currentTarget.dataset
    if (!phone) return

    wx.makePhoneCall({
      phoneNumber: phone,
      fail: (err) => {
        if (err.errMsg && err.errMsg.indexOf('cancel') === -1) {
          util.showToast('拨打失败')
        }
      }
    })
  },

  /**
   * 导航到门店（打开地图）
   * @param {Object} e - 事件对象
   */
  handleNavigateToStore(e) {
    const { id } = e.currentTarget.dataset
    const store = this.data.storeList.find(s => s.id === id)
    if (!store) return

    wx.openLocation({
      latitude: store.latitude,
      longitude: store.longitude,
      name: store.name,
      address: store.address,
      scale: 18
    })
  },

  /**
   * 展示门店详情弹窗
   * @param {Object} e - 事件对象
   */
  handleStoreDetail(e) {
    const { id } = e.currentTarget.dataset
    const store = this.data.storeList.find(s => s.id === id)
    if (!store) return

    const features = store.features ? store.features.join(' | ') : ''
    util.showModal(
      `地址：${store.address}\n电话：${store.phone}\n营业时间：${store.businessHours}\n特色服务：${features}\n今日已制作：${store.todaySales} 杯`,
      store.name,
      false
    )
  },

  /**
   * 返回上一页
   */
  navigateBack() {
    wx.navigateBack({ delta: 1 })
  },

  /**
   * 分享
   */
  onShareAppMessage() {
    return {
      title: '茶悦点单 - 查找附近门店',
      path: '/pages/index/index'
    }
  }
})
