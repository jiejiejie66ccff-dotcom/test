const app = getApp()
const { request } = require('../../utils/request.js')
const { PRODUCTS } = require('../../utils/productData.js')

/**
 * 补全订单中商品缺失的图片
 */
function patchOrderImages(order) {
  if (order.items) {
    order.items.forEach(item => {
      if (item.productId) {
        const prod = PRODUCTS.find(p => p.id === item.productId)
        if (prod) {
          if (!item.image) item.image = prod.image
          if (!item.name) item.name = prod.name
        }
      }
    })
  }
  return order
}

Page({
  data: {
    tabs: [
      { id: 0, name: '待付款' },
      { id: 1, name: '待发货' },
      { id: 2, name: '待收货' },
      { id: 3, name: '已完成' }
    ],
    currentTab: 0,
    orders: [],
    filteredOrders: [],
    isMerchant: false,
    statusBarHeight: 0,
    showReview: false,
    reviewOrderId: '',
    reviewText: '',
    reviewRating: 5
  },

  onLoad: function (options) {
    const app = getApp()
    this.setData({ statusBarHeight: app.globalData.statusBarHeight })
    const status = parseInt(options.status) || 0
    this.setData({ currentTab: status })
    const userInfo = app.globalData.userInfo
    if (userInfo && userInfo.role === 'merchant') {
      this.setData({
        isMerchant: true,
        tabs: [
          { id: 1, name: '待发货' },
          { id: 2, name: '待收货' },
          { id: 3, name: '已完成' }
        ]
      })
      if (status === 0) this.setData({ currentTab: 1 })
    }
    this.loadOrders()
  },

  goBack: function () {
    wx.navigateBack({ delta: 1 })
  },

  onShow: function () {
    this.loadOrders()
  },

  loadOrders: function () {
    const userInfo = app.globalData.userInfo
    if (!userInfo) {
      this._loadLocalAndFilter()
      return
    }

    // 商家模式：按 merchantId 查询；用户模式：按 userId 查询
    let url
    if (this.data.isMerchant) {
      url = `/order?merchantId=${userInfo.id}`
    } else {
      url = `/order?userId=${userInfo.id}`
    }

    request({ url })
      .then(res => {
        let orders = Array.isArray(res) ? res : []
        orders = orders.map(patchOrderImages)
        this.setData({ orders }, () => this.filterOrders())
        // 同步到本地缓存（仅用户模式下同步，商家不缓存）
        if (!this.data.isMerchant) {
          wx.setStorageSync('orders', orders)
        }
      })
      .catch(() => this._loadLocalAndFilter())
  },

  _loadLocalAndFilter: function () {
    const orders = wx.getStorageSync('orders') || []
    orders.forEach(patchOrderImages)
    this.setData({ orders }, () => this.filterOrders())
  },

  filterOrders: function () {
    const { orders, currentTab, isMerchant } = this.data
    let filteredOrders = orders.filter(item => item.status === currentTab)
    this.setData({ filteredOrders })
  },

  switchTab: function (e) {
    const id = e.currentTarget.dataset.id
    this.setData({ currentTab: id }, () => this.filterOrders())
  },

  // —— 通用请求辅助 ——
  _postOrderAction: function (orderId, action, successCb) {
    const userId = app.globalData.userInfo ? app.globalData.userInfo.id : 0
    request({
      url: `/order/${orderId}/${action}?userId=${userId}`,
      method: 'POST'
    })
      .then(() => {
        wx.showToast({ title: '操作成功', icon: 'success' })
        if (successCb) successCb()
        this.loadOrders()
      })
      .catch(() => {
        // 后端不可用时，回退本地操作（直接读本地，不再重试后端）
        if (successCb) successCb()
        this._loadLocalAndFilter()
      })
  },

  // 用户：付款
  payOrder: function (e) {
    const orderId = e.currentTarget.dataset.id
    wx.showModal({
      title: '确认付款',
      content: '确定要支付该订单吗？',
      success: (res) => {
        if (!res.confirm) return
        this._postOrderAction(orderId, 'pay', () => {
          // 本地回退
          const orders = this.data.orders.map(order => {
            if (order.id === orderId) order.status = 1
            return order
          })
          wx.setStorageSync('orders', orders)
        })
      }
    })
  },

  // 用户：取消订单
  cancelOrder: function (e) {
    const orderId = e.currentTarget.dataset.id
    wx.showModal({
      title: '取消订单',
      content: '确定要取消该订单吗？',
      success: (res) => {
        if (!res.confirm) return
        this._postOrderAction(orderId, 'cancel', () => {
          let orders = this.data.orders.filter(order => order.id !== orderId)
          wx.setStorageSync('orders', orders)
        })
      }
    })
  },

  // 商家：确认发货
  shipOrder: function (e) {
    const orderId = e.currentTarget.dataset.id
    wx.showModal({
      title: '确认发货',
      content: '确定该订单已发货吗？',
      success: (res) => {
        if (!res.confirm) return
        this._postOrderAction(orderId, 'ship', () => {
          const orders = this.data.orders.map(order => {
            if (order.id === orderId) {
              order.status = 2
              order.shipTime = new Date().toISOString()
            }
            return order
          })
          wx.setStorageSync('orders', orders)
        })
      }
    })
  },

  // 用户：确认收货
  confirmReceive: function (e) {
    const orderId = e.currentTarget.dataset.id
    wx.showModal({
      title: '确认收货',
      content: '确定已收到商品吗？',
      success: (res) => {
        if (!res.confirm) return
        this._postOrderAction(orderId, 'receive', () => {
          const orders = this.data.orders.map(order => {
            if (order.id === orderId) {
              order.status = 3
              order.receiveTime = new Date().toISOString()
            }
            return order
          })
          wx.setStorageSync('orders', orders)
        })
      }
    })
  },

  // 用户：去评价
  goReview: function (e) {
    const orderId = e.currentTarget.dataset.id
    const order = this.data.orders.find(o => o.id === orderId)
    const review = order ? order.review : null
    this.setData({
      showReview: true,
      reviewOrderId: orderId,
      reviewText: review ? review.text : '',
      reviewRating: review ? review.rating : 5
    })
  },

  closeReview: function () {
    this.setData({ showReview: false, reviewOrderId: '', reviewText: '', reviewRating: 5 })
  },

  onReviewTextInput: function (e) {
    this.setData({ reviewText: e.detail.value })
  },

  setRating: function (e) {
    this.setData({ reviewRating: parseInt(e.currentTarget.dataset.rating) })
  },

  submitReview: function () {
    if (!this.data.reviewText.trim()) {
      wx.showToast({ title: '请输入评价内容', icon: 'none' })
      return
    }
    const orderId = this.data.reviewOrderId
    const rating = this.data.reviewRating
    const text = this.data.reviewText.trim()
    const userId = app.globalData.userInfo ? app.globalData.userInfo.id : 0

    // 调后端评价端点（rating 和 content 用 query params，匹配后端 @RequestParam）
    request({
      url: '/order/' + orderId + '/review?userId=' + userId + '&rating=' + rating + '&content=' + encodeURIComponent(text),
      method: 'POST'
    })
      .then(() => {
        wx.showToast({ title: '评价成功', icon: 'success' })
        this.closeReview()
        this.loadOrders()
      })
      .catch(() => {
        // 后端不可用时本地保存
        const orders = this.data.orders.map(order => {
          if (order.id === orderId) {
            order.review = { text, rating, time: new Date().toISOString() }
          }
          return order
        })
        wx.setStorageSync('orders', orders)
        wx.showToast({ title: '评价成功', icon: 'success' })
        this.closeReview()
        this.loadOrders()
      })
  },

  // 删除订单
  deleteOrder: function (e) {
    const orderId = e.currentTarget.dataset.id
    wx.showModal({
      title: '删除订单',
      content: '确定要删除该订单吗？',
      success: (res) => {
        if (!res.confirm) return
        const userId = app.globalData.userInfo ? app.globalData.userInfo.id : 0
        request({
          url: `/order/${orderId}?userId=${userId}`,
          method: 'DELETE'
        })
          .then(() => {
            wx.showToast({ title: '已删除', icon: 'success' })
            this.loadOrders()
          })
          .catch(() => {
            let orders = this.data.orders.filter(order => order.id !== orderId)
            wx.setStorageSync('orders', orders)
            wx.showToast({ title: '已删除', icon: 'success' })
            this.loadOrders()
          })
      }
    })
  }
})
