const app = getApp()
const { request } = require('../../utils/request.js')
const { PRODUCTS } = require('../../utils/productData.js')

Page({
  data: {
    orderItems: [],
    totalPrice: 0,
    statusBarHeight: 0,
    address: {
      name: '',
      phone: '',
      detail: ''
    },
    showAddressEdit: false,
    editAddressData: {
      name: '',
      phone: '',
      detail: ''
    }
  },

  onLoad: function (options) {
    const app = getApp()
    this.setData({ statusBarHeight: app.globalData.statusBarHeight })
    if (options.items) {
      const items = JSON.parse(decodeURIComponent(options.items))
      // 补全缺失的图片、名称、价格字段
      items.forEach(item => {
        if (!item.image) {
          const pid = item.productId || item.id
          const prod = PRODUCTS.find(p => p.id === pid)
          if (prod) {
            item.image = prod.image
            if (!item.name) item.name = prod.name
            if (!item.price) item.price = prod.price
          }
        }
      })
      this.setData({
        orderItems: items,
        totalPrice: options.totalPrice || 0
      })
    }
    const savedAddress = wx.getStorageSync('orderAddress')
    if (savedAddress) {
      this.setData({ address: savedAddress })
    }
  },

  editAddress: function () {
    const addr = this.data.address
    this.setData({
      showAddressEdit: true,
      editAddressData: {
        name: addr.name,
        phone: addr.phone,
        detail: addr.detail
      }
    })
  },

  closeAddressEdit: function () {
    this.setData({ showAddressEdit: false })
  },

  onAddressNameChange: function (e) {
    this.setData({ 'editAddressData.name': e.detail.value })
  },

  onAddressPhoneChange: function (e) {
    this.setData({ 'editAddressData.phone': e.detail.value })
  },

  onAddressDetailChange: function (e) {
    this.setData({ 'editAddressData.detail': e.detail.value })
  },

  saveAddress: function () {
    const { name, phone, detail } = this.data.editAddressData
    if (!name.trim() || !phone.trim() || !detail.trim()) {
      wx.showToast({ title: '请填写完整信息', icon: 'none' })
      return
    }
    const newAddress = { name: name.trim(), phone: phone.trim(), detail: detail.trim() }
    wx.setStorageSync('orderAddress', newAddress)
    this.setData({
      address: newAddress,
      showAddressEdit: false
    })
    wx.showToast({ title: '保存成功', icon: 'success' })
  },

  goBack: function () {
    wx.navigateBack()
  },

  submitOrder: function () {
    var that = this
    if (!app.globalData.userInfo) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      return
    }

    if (this.data.orderItems.length === 0) {
      wx.showToast({ title: '订单不能为空', icon: 'none' })
      return
    }

    wx.showLoading({ title: '提交中...' })

    var userId = app.globalData.userInfo.id
    var address = this.data.address

    var orderData = {
      items: this.data.orderItems.map(function (item) {
        return {
          productId: item.productId || item.id,
          quantity: item.quantity
        }
      }),
      receiverName: address.name || '',
      receiverPhone: address.phone || '',
      address: address.detail || ''
    }

    // 调后端创建订单
    request({
      url: '/order?userId=' + userId,
      method: 'POST',
      data: orderData
    })
      .then(function () {
        wx.hideLoading()
        // 清除购物车中已购买的商品
        that.clearOrderedItems()
        wx.showToast({ title: '订单提交成功', icon: 'success' })
        setTimeout(function () {
          wx.redirectTo({ url: '/pages/order-list/order-list?status=0' })
        }, 1500)
      })
      .catch(function (err) {
        // 降级：本地保存订单
        var newOrder = {
          id: Date.now().toString(),
          userId: userId,
          userName: app.globalData.userInfo.nickname || app.globalData.userInfo.username,
          items: that.data.orderItems.map(function (item) {
            return {
              productId: item.productId || item.id,
              name: item.name,
              image: item.image,
              price: item.price,
              quantity: item.quantity
            }
          }),
          totalAmount: parseFloat(that.data.totalPrice),
          status: 0,
          address: address.detail || '',
          createTime: new Date().toISOString(),
          review: null
        }
        var orders = wx.getStorageSync('orders') || []
        orders.unshift(newOrder)
        wx.setStorageSync('orders', orders)

        // 清除购物车中已购买的商品
        that.clearOrderedItems()

        wx.hideLoading()
        wx.showToast({ title: '订单提交成功（本地）', icon: 'success' })
        setTimeout(function () {
          wx.redirectTo({ url: '/pages/order-list/order-list?status=0' })
        }, 1500)
      })
  },

  // 清除购物车中已购买的商品
  clearOrderedItems: function () {
    var orderedProductIds = this.data.orderItems.map(function (item) {
      return item.productId || item.id
    })

    // 清除本地购物车中的已购商品
    var localCart = wx.getStorageSync('local_cart_items') || []
    localCart = localCart.filter(function (item) {
      return !orderedProductIds.includes(item.id || item.productId)
    })
    if (localCart.length === 0) {
      wx.removeStorageSync('local_cart_items')
    } else {
      wx.setStorageSync('local_cart_items', localCart)
    }

    // 清除后端购物车中的已购商品
    if (app.globalData.userInfo) {
      orderedProductIds.forEach(function (pid) {
        request({
          url: '/cart/' + pid + '?userId=' + app.globalData.userInfo.id,
          method: 'DELETE'
        }).catch(function () {})
      })
    }

    app.updateCartCount()
  },

  onPullDownRefresh: function () {
    wx.stopPullDownRefresh()
  }
})
