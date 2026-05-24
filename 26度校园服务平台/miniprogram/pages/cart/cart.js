const app = getApp()
const { request } = require('../../utils/request.js')

Page({
  data: {
    cartItems: [],
    selectAll: false,
    totalPrice: 0,
    selectedCount: 0,
    statusBarHeight: 0
  },

  onShow: function () {
    const app = getApp()
    this.setData({ statusBarHeight: app.globalData.statusBarHeight })
    this.loadCart()
  },

  loadCart: function () {
    // 本地购物车为唯一数据源（用户的增删改操作都在这里）
    let localCart = wx.getStorageSync('local_cart_items') || []
    // 确保每项都有必要字段
    localCart = localCart.map(item => ({
      ...item,
      id: item.id || item.productId,
      selected: item.selected !== undefined ? item.selected : true
    }))

    this.setData({ cartItems: localCart, selectAll: localCart.length > 0 && localCart.every(i => i.selected) })
    this.calculateTotal()

    // 已登录时：仅当本地为空时才从后端恢复；否则把本地同步到后端
    if (!app.globalData.userInfo) return

    if (localCart.length === 0) {
      // 本地为空 → 尝试从后端恢复
      request({ url: `/cart?userId=${app.globalData.userInfo.id}` }).then(res => {
        if (Array.isArray(res) && res.length > 0) {
          const items = res.map(item => ({
            ...item,
            id: item.id || item.productId,
            productId: item.productId || item.id,
            selected: true
          }))
          wx.setStorageSync('local_cart_items', items)
          this.setData({ cartItems: items, selectAll: true })
          this.calculateTotal()
        }
      }).catch(() => {})
    }
  },

  // 获取 item 的唯一 ID（统一使用 productId）
  _getItemId: function (item) {
    return item.productId || item.id
  },

  toggleSelect: function (e) {
    const id = e.currentTarget.dataset.id
    const cartItems = this.data.cartItems.map(item => {
      if (this._getItemId(item) === id) {
        return { ...item, selected: !item.selected }
      }
      return item
    })
    this.setData({ cartItems })
    this.calculateTotal()
    this.checkSelectAll()
  },

  toggleSelectAll: function () {
    const selectAll = !this.data.selectAll
    const cartItems = this.data.cartItems.map(item => ({
      ...item,
      selected: selectAll
    }))
    this.setData({ cartItems, selectAll })
    this.calculateTotal()
  },

  checkSelectAll: function () {
    const selectAll = this.data.cartItems.every(item => item.selected)
    this.setData({ selectAll })
  },

  increaseCount: function (e) {
    const id = e.currentTarget.dataset.id
    this.updateQuantity(id, 1)
  },

  decreaseCount: function (e) {
    const id = e.currentTarget.dataset.id
    const item = this.data.cartItems.find(i => this._getItemId(i) === id)
    if (item && item.quantity > 1) {
      this.updateQuantity(id, -1)
    }
  },

  updateQuantity: function (id, change) {
    const cartItems = this.data.cartItems.map(item => {
      if (this._getItemId(item) === id) {
        return { ...item, quantity: item.quantity + change }
      }
      return item
    })
    this.setData({ cartItems })
    this.calculateTotal()
    wx.setStorageSync('local_cart_items', cartItems)

    if (app.globalData.userInfo) {
      const newQty = cartItems.find(i => this._getItemId(i) === id).quantity
      request({
        url: `/cart/${id}?userId=${app.globalData.userInfo.id}&quantity=${newQty}`,
        method: 'PUT'
      }).catch(() => {})
    }
  },

  removeItem: function (e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '提示',
      content: '确定要删除该商品吗？',
      success: (res) => {
        if (res.confirm) {
          const cartItems = this.data.cartItems.filter(item => this._getItemId(item) !== id)
          this.setData({ cartItems })
          this.calculateTotal()
          wx.setStorageSync('local_cart_items', cartItems)

          if (app.globalData.userInfo) {
            request({
              url: `/cart/${id}?userId=${app.globalData.userInfo.id}`,
              method: 'DELETE'
            }).catch(() => {})
          }
          app.updateCartCount()
        }
      }
    })
  },

  clearCart: function () {
    wx.showModal({
      title: '提示',
      content: '确定要清空购物车吗？',
      success: (res) => {
        if (res.confirm) {
          this.setData({ cartItems: [], selectAll: false, totalPrice: 0, selectedCount: 0 })

          if (app.globalData.userInfo) {
            request({
              url: `/cart?userId=${app.globalData.userInfo.id}`,
              method: 'DELETE'
            }).catch(() => {})
          }
          wx.removeStorageSync('local_cart_items')
          app.updateCartCount()
        }
      }
    })
  },

  calculateTotal: function () {
    const selectedItems = this.data.cartItems.filter(item => item.selected)
    const totalPrice = selectedItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
    this.setData({
      totalPrice: totalPrice.toFixed(2),
      selectedCount: selectedItems.length
    })
  },

  checkout: function () {
    if (!app.globalData.userInfo) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      })
      setTimeout(() => {
        wx.navigateTo({
          url: '/pages/login/login'
        })
      }, 1000)
      return
    }

    const selectedItems = this.data.cartItems.filter(item => item.selected)
    if (selectedItems.length === 0) {
      wx.showToast({
        title: '请选择商品',
        icon: 'none'
      })
      return
    }

    wx.navigateTo({
      url: `/pages/order/order?items=${encodeURIComponent(JSON.stringify(selectedItems))}&totalPrice=${this.data.totalPrice}`
    })
  },

  goShopping: function () {
    wx.switchTab({
      url: '/pages/index/index'
    })
  },

  goBack: function () {
    wx.navigateBack({
      delta: 1
    })
  },

  onPullDownRefresh: function () {
    this.loadCart()
    wx.stopPullDownRefresh()
  }
})
