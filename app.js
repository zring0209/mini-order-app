/**
 * 茶悦点单 - 小程序入口文件
 *
 * 职责说明：
 * 1. 全局状态管理：用户信息、当前门店、购物车、系统信息
 * 2. 购物车操作：增删改查、数量计算、总价计算
 * 3. 门店管理：设置/获取当前门店
 * 4. 用户管理：登录、获取用户信息、会员等级
 * 5. EventBus 事件总线：跨组件/页面通信
 */

// ============================================================================
// EventBus 事件总线 - 用于跨组件、跨页面通信
// ============================================================================
class EventBus {
  constructor() {
    /** @type {Map<string, Set<Function>>} 事件名称 -> 回调函数集合 */
    this._events = new Map();
  }

  /**
   * 注册事件监听
   * @param {string} event - 事件名称
   * @param {Function} callback - 回调函数
   * @returns {Function} 取消监听的函数（便于在 onUnload 中调用）
   */
  on(event, callback) {
    if (!this._events.has(event)) {
      this._events.set(event, new Set());
    }
    this._events.get(event).add(callback);

    // 返回取消监听函数，防止内存泄漏
    return () => this.off(event, callback);
  }

  /**
   * 注册一次性事件监听（触发一次后自动移除）
   * @param {string} event - 事件名称
   * @param {Function} callback - 回调函数
   */
  once(event, callback) {
    const wrapper = (...args) => {
      callback(...args);
      this.off(event, wrapper);
    };
    this.on(event, wrapper);
  }

  /**
   * 移除事件监听
   * @param {string} event - 事件名称
   * @param {Function} callback - 要移除的回调函数
   */
  off(event, callback) {
    if (!this._events.has(event)) return;
    this._events.get(event).delete(callback);

    // 事件无监听器时清理
    if (this._events.get(event).size === 0) {
      this._events.delete(event);
    }
  }

  /**
   * 触发事件
   * @param {string} event - 事件名称
   * @param {...any} args - 传递给回调的参数
   */
  emit(event, ...args) {
    if (!this._events.has(event)) return;
    this._events.get(event).forEach((callback) => {
      try {
        callback(...args);
      } catch (err) {
        console.error(`[EventBus] 事件 "${event}" 回调执行出错:`, err);
      }
    });
  }

  /**
   * 清除所有事件监听（小程序场景下一般不需要调用）
   */
  clear() {
    this._events.clear();
  }
}

// ============================================================================
// 预定义事件常量 - 避免硬编码字符串，减少拼写错误
// ============================================================================
const EVENTS = {
  /** 购物车商品数量变化 */
  CART_UPDATED: 'cart:updated',
  /** 购物车被清空 */
  CART_CLEARED: 'cart:cleared',
  /** 用户登录成功 */
  USER_LOGIN: 'user:login',
  /** 用户登出 */
  USER_LOGOUT: 'user:logout',
  /** 当前门店切换 */
  STORE_CHANGED: 'store:changed',
  /** 优惠券被领取 */
  COUPON_RECEIVED: 'coupon:received',
  /** 优惠券被使用 */
  COUPON_USED: 'coupon:used',
  /** 新订单创建 */
  ORDER_CREATED: 'order:created',
  /** 订单状态更新 */
  ORDER_STATUS_CHANGED: 'order:statusChanged',
};

// ============================================================================
// 会员等级配置
// ============================================================================
const MEMBER_LEVELS = [
  { level: 0, name: '普通会员', minPoints: 0, discount: 1.0, icon: '' },
  { level: 1, name: '银卡会员', minPoints: 500, discount: 0.95, icon: '🥈' },
  { level: 2, name: '金卡会员', minPoints: 2000, discount: 0.9, icon: '🥇' },
  { level: 3, name: '钻石会员', minPoints: 5000, discount: 0.85, icon: '💎' },
];

// ============================================================================
// App 实例
// ============================================================================
App({
  /**
   * 全局数据
   */
  globalData: {
    /** 用户信息 */
    userInfo: null,
    /** 用户登录凭证（后端 session） */
    token: '',
    /** 当前选中门店 */
    currentStore: null,
    /** 购物车列表 */
    cart: [],
    /** 系统信息（屏幕尺寸、状态栏高度等） */
    systemInfo: null,
    /** 状态栏高度（用于自定义导航栏） */
    statusBarHeight: 20,
    /** 胶囊按钮位置信息（用于自定义导航栏） */
    capsuleRect: null,
    /** 导航栏总高度 = 状态栏高度 + 胶囊高度 + 间距 */
    navBarHeight: 44,
    /** 会员等级信息 */
    memberLevel: MEMBER_LEVELS[0],
    /** 可用优惠券列表 */
    coupons: [],
  },

  /**
   * 事件总线实例
   */
  eventBus: new EventBus(),

  /** 事件常量，方便外部引用 */
  EVENTS,

  /** 会员等级配置，方便外部引用 */
  MEMBER_LEVELS,

  // ---- 生命周期 ----

  /**
   * 小程序初始化完成时触发（全局只触发一次）
   */
  onLaunch() {
    this._initSystemInfo();
    this._initLogin();
    this._initDefaultStore();
    this._loadCachedCart();
  },

  /**
   * 小程序启动，或从后台进入前台显示
   */
  onShow(options) {
    console.log('[App] onShow, options:', options);
  },

  /**
   * 小程序从前台进入后台
   */
  onHide() {
    // 持久化购物车到本地缓存
    this._saveCartToCache();
  },

  // ---- 初始化方法（内部使用） ----

  /**
   * 获取系统信息并缓存到 globalData
   * @private
   */
  _initSystemInfo() {
    try {
      const systemInfo = wx.getSystemInfoSync();
      const capsuleRect = wx.getMenuButtonBoundingClientRect();

      this.globalData.systemInfo = systemInfo;
      this.globalData.statusBarHeight = systemInfo.statusBarHeight || 20;
      this.globalData.capsuleRect = capsuleRect;

      // 计算自定义导航栏总高度
      // 导航栏高度 = (胶囊底部 - 状态栏高度) + (胶囊顶部 - 状态栏高度)
      const navBarHeight =
        (capsuleRect.bottom - this.globalData.statusBarHeight) +
        (capsuleRect.top - this.globalData.statusBarHeight);
      this.globalData.navBarHeight = navBarHeight;

      console.log('[App] 系统信息初始化完成', {
        statusBarHeight: this.globalData.statusBarHeight,
        navBarHeight,
        screenWidth: systemInfo.screenWidth,
        screenHeight: systemInfo.screenHeight,
      });
    } catch (err) {
      console.error('[App] 获取系统信息失败:', err);
    }
  },

  /**
   * 静默登录（检查本地缓存的 token）
   * @private
   */
  _initLogin() {
    const token = wx.getStorageSync('token');
    const cachedUserInfo = wx.getStorageSync('userInfo');

    if (token && cachedUserInfo) {
      this.globalData.token = token;
      this.globalData.userInfo = cachedUserInfo;
      this._updateMemberLevel(cachedUserInfo.points || 0);
    }
  },

  /**
   * 初始化默认门店（优先使用缓存，否则使用第一个门店）
   * @private
   */
  _initDefaultStore() {
    const cachedStore = wx.getStorageSync('currentStore');
    if (cachedStore) {
      this.globalData.currentStore = cachedStore;
    }
  },

  /**
   * 从本地缓存加载购物车
   * @private
   */
  _loadCachedCart() {
    try {
      const cachedCart = wx.getStorageSync('cart');
      if (cachedCart && Array.isArray(cachedCart)) {
        this.globalData.cart = cachedCart;
      }
    } catch (err) {
      console.error('[App] 加载缓存购物车失败:', err);
    }
  },

  /**
   * 将购物车持久化到本地缓存
   * @private
   */
  _saveCartToCache() {
    try {
      wx.setStorageSync('cart', this.globalData.cart);
    } catch (err) {
      console.error('[App] 保存购物车缓存失败:', err);
    }
  },

  /**
   * 根据积分更新会员等级
   * @private
   * @param {number} points - 用户积分
   */
  _updateMemberLevel(points) {
    let level = MEMBER_LEVELS[0];
    for (let i = MEMBER_LEVELS.length - 1; i >= 0; i--) {
      if (points >= MEMBER_LEVELS[i].minPoints) {
        level = MEMBER_LEVELS[i];
        break;
      }
    }
    this.globalData.memberLevel = level;
  },

  // ---- 购物车方法 ----

  /**
   * 添加商品到购物车
   *
   * 如果购物车中已存在相同商品（相同 productId + 相同规格选项），
   * 则累加数量；否则新增一条记录。
   *
   * @param {Object} product - 商品信息
   * @param {string|number} product.productId - 商品ID
   * @param {string} product.name - 商品名称
   * @param {number} product.price - 商品单价（单位：元）
   * @param {string} [product.image] - 商品图片URL
   * @param {Object} [product.specs] - 规格选项（如：冰度、甜度、加料等）
   * @param {number} [product.quantity=1] - 添加数量，默认1
   * @param {string} [product.remark] - 备注
   * @returns {Object} 更新后的购物车项
   */
  addToCart(product) {
    const {
      productId,
      name,
      price,
      image = '',
      specs = {},
      quantity = 1,
      remark = '',
    } = product;

    if (!productId) {
      console.error('[App] addToCart: productId 不能为空');
      return null;
    }

    const cart = this.globalData.cart;

    // 生成规格唯一标识，用于判断是否为"同一杯"
    const specsKey = JSON.stringify(specs);

    // 查找是否已有相同商品+相同规格
    const existingIndex = cart.findIndex(
      (item) => item.productId === productId && item.specsKey === specsKey
    );

    if (existingIndex > -1) {
      // 已存在，累加数量
      cart[existingIndex].quantity += quantity;
    } else {
      // 不存在，新增记录
      cart.push({
        cartItemId: Date.now() + '_' + Math.random().toString(36).slice(2, 8),
        productId,
        name,
        price,
        image,
        specs,
        specsKey,
        quantity,
        remark,
        addedAt: Date.now(),
      });
    }

    this._saveCartToCache();
    this.eventBus.emit(EVENTS.CART_UPDATED, {
      cart: [...cart],
      count: this.getCartCount(),
      total: this.getCartTotal(),
    });

    return existingIndex > -1 ? cart[existingIndex] : cart[cart.length - 1];
  },

  /**
   * 从购物车移除商品
   * @param {string} cartItemId - 购物车项ID
   */
  removeFromCart(cartItemId) {
    const cart = this.globalData.cart;
    const index = cart.findIndex((item) => item.cartItemId === cartItemId);

    if (index === -1) {
      console.warn('[App] removeFromCart: 未找到 cartItemId:', cartItemId);
      return;
    }

    cart.splice(index, 1);
    this._saveCartToCache();
    this.eventBus.emit(EVENTS.CART_UPDATED, {
      cart: [...cart],
      count: this.getCartCount(),
      total: this.getCartTotal(),
    });
  },

  /**
   * 更新购物车中商品的数量
   * @param {string} cartItemId - 购物车项ID
   * @param {number} quantity - 新的数量（必须 >= 0，为0时自动移除）
   */
  updateQuantity(cartItemId, quantity) {
    const cart = this.globalData.cart;
    const item = cart.find((item) => item.cartItemId === cartItemId);

    if (!item) {
      console.warn('[App] updateQuantity: 未找到 cartItemId:', cartItemId);
      return;
    }

    if (quantity <= 0) {
      this.removeFromCart(cartItemId);
      return;
    }

    item.quantity = quantity;
    this._saveCartToCache();
    this.eventBus.emit(EVENTS.CART_UPDATED, {
      cart: [...cart],
      count: this.getCartCount(),
      total: this.getCartTotal(),
    });
  },

  /**
   * 清空购物车
   */
  clearCart() {
    this.globalData.cart = [];
    this._saveCartToCache();
    this.eventBus.emit(EVENTS.CART_CLEARED);
    this.eventBus.emit(EVENTS.CART_UPDATED, {
      cart: [],
      count: 0,
      total: 0,
    });
  },

  /**
   * 获取购物车商品总数量
   * @returns {number} 商品总数量
   */
  getCartCount() {
    return this.globalData.cart.reduce((sum, item) => sum + item.quantity, 0);
  },

  /**
   * 获取购物车商品总价（单位：元，保留两位小数）
   * @returns {number} 商品总价
   */
  getCartTotal() {
    const total = this.globalData.cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    return Math.round(total * 100) / 100;
  },

  /**
   * 获取购物车商品列表（返回副本，防止外部直接修改）
   * @returns {Array} 购物车商品列表
   */
  getCartList() {
    return [...this.globalData.cart];
  },

  // ---- 门店方法 ----

  /**
   * 设置当前门店
   * @param {Object} store - 门店信息
   * @param {string|number} store.id - 门店ID
   * @param {string} store.name - 门店名称
   * @param {string} [store.address] - 门店地址
   * @param {string} [store.phone] - 门店电话
   * @param {number} [store.latitude] - 纬度
   * @param {number} [store.longitude] - 经度
   * @param {string} [store.businessHours] - 营业时间
   * @param {number} [store.distance] - 距离（米）
   */
  setCurrentStore(store) {
    this.globalData.currentStore = store;
    wx.setStorageSync('currentStore', store);
    this.eventBus.emit(EVENTS.STORE_CHANGED, store);
  },

  /**
   * 获取当前门店信息
   * @returns {Object|null} 当前门店信息，未设置时返回 null
   */
  getCurrentStore() {
    return this.globalData.currentStore;
  },

  // ---- 用户方法 ----

  /**
   * 用户登录
   *
   * 流程：
   * 1. 调用 wx.login 获取 code
   * 2. 将 code 发送到后端换取 openid + session_key
   * 3. 后端返回 token 和用户信息
   * 4. 缓存到本地并更新全局状态
   *
   * @returns {Promise<Object>} 登录结果 { success, userInfo, message }
   */
  login() {
    return new Promise((resolve) => {
      wx.login({
        success: (loginRes) => {
          if (!loginRes.code) {
            resolve({ success: false, message: '获取登录凭证失败' });
            return;
          }

          // TODO: 将 loginRes.code 发送到后端接口
          // wx.request({
          //   url: 'https://api.example.com/auth/login',
          //   method: 'POST',
          //   data: { code: loginRes.code },
          //   success: (res) => { ... }
          // });

          // 开发阶段使用模拟数据
          const mockUserInfo = {
            openId: 'mock_openid_' + Date.now(),
            nickName: '茶悦用户',
            avatarUrl: '',
            phone: '',
            points: 0,
            gender: 0,
          };

          const mockToken = 'mock_token_' + Date.now();

          this.globalData.token = mockToken;
          this.globalData.userInfo = mockUserInfo;
          this._updateMemberLevel(mockUserInfo.points || 0);

          wx.setStorageSync('token', mockToken);
          wx.setStorageSync('userInfo', mockUserInfo);

          this.eventBus.emit(EVENTS.USER_LOGIN, mockUserInfo);

          resolve({ success: true, userInfo: mockUserInfo });
        },
        fail: (err) => {
          console.error('[App] wx.login 失败:', err);
          resolve({ success: false, message: '登录失败，请重试' });
        },
      });
    });
  },

  /**
   * 获取用户信息
   * @returns {Object|null} 用户信息，未登录时返回 null
   */
  getUserInfo() {
    return this.globalData.userInfo;
  },

  /**
   * 获取当前会员等级
   * @returns {Object} 会员等级信息 { level, name, minPoints, discount, icon }
   */
  getMemberLevel() {
    return this.globalData.memberLevel;
  },

  /**
   * 检查用户是否已登录
   * @returns {boolean}
   */
  isLoggedIn() {
    return !!(this.globalData.token && this.globalData.userInfo);
  },

  /**
   * 用户登出
   */
  logout() {
    this.globalData.token = '';
    this.globalData.userInfo = null;
    this.globalData.memberLevel = MEMBER_LEVELS[0];

    wx.removeStorageSync('token');
    wx.removeStorageSync('userInfo');

    this.eventBus.emit(EVENTS.USER_LOGOUT);
  },
});
