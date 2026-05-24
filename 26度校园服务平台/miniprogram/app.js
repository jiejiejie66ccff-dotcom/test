const { calcCartTotal, request } = require('./utils/request.js')

App({
  globalData: {
    userInfo: null,
    baseUrl: 'http://localhost:8080/api',
    cartCount: 0
  },

  onLaunch: function () {
    const sysInfo = wx.getSystemInfoSync()
    this.globalData.statusBarHeight = sysInfo.statusBarHeight
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo) {
      this.globalData.userInfo = userInfo
    }
    this.updateCartCount()
  },

  login: function (userInfo) {
    this.globalData.userInfo = userInfo
    wx.setStorageSync('userInfo', userInfo)
  },

  logout: function () {
    this.globalData.userInfo = null
    this.globalData.cartCount = 0
    wx.removeStorageSync('userInfo')
  },

  /**
   * 统一更新购物车计数（所有页面都应调用此方法）
   * 计算逻辑统一为：累加每件商品的 quantity（总件数，而非商品种类数）
   */
  updateCartCount: function (callback) {
    // 1. 始终先从本地计算（确保即时显示正确）
    const localItems = wx.getStorageSync('local_cart_items') || []
    const localTotal = calcCartTotal(localItems)
    this.globalData.cartCount = localTotal

    // 2. 已登录时同步后端数据（后端返回后合并计算）
    if (!this.globalData.userInfo) {
      if (callback) callback(localTotal)
      return
    }

    // 使用统一封装层（自动携带 token、统一解析响应、统一错误处理）
    request({
      url: `/cart?userId=${this.globalData.userInfo.id}`
    }).then(data => {
      if (Array.isArray(data)) {
        const backendTotal = calcCartTotal(data)
        this.globalData.cartCount = backendTotal > 0 ? backendTotal : localTotal
      }
      if (callback) callback(this.globalData.cartCount)
    }).catch(() => {
      if (callback) callback(this.globalData.cartCount)
    })
  }
})
