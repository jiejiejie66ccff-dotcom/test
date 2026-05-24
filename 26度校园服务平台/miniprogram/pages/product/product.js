const { request, getImageUrl, calcCartTotal } = require('../../utils/request.js')
const { PRODUCTS } = require('../../utils/productData.js')

Page({
  data: {
    product: {},
    quantity: 1,
    cartCount: 0,
    productId: null,
    isCollected: false,
    statusBarHeight: 0
  },

  onLoad: function (options) {
    const app = getApp()
    this.setData({ statusBarHeight: app.globalData.statusBarHeight })
    const id = parseInt(options.id)
    this.setData({ productId: id })
    this.loadProduct(id)
    this.loadCartCount()
    this.checkCollectStatus(id)
  },

  checkCollectStatus: function (id) {
    const app = getApp()
    if (!app.globalData.userInfo) return
    const key = `product_collections_${app.globalData.userInfo.id}`
    const collections = wx.getStorageSync(key) || []
    this.setData({ isCollected: collections.some(p => p.id === id) })
  },

  toggleCollect: function () {
    const app = getApp()
    if (!app.globalData.userInfo) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      return
    }
    const product = this.data.product
    const key = `product_collections_${app.globalData.userInfo.id}`
    let collections = wx.getStorageSync(key) || []
    const isCollected = !this.data.isCollected
    if (isCollected) {
      const exist = collections.find(p => p.id === product.id)
      if (!exist) {
        collections.push({
          id: product.id,
          name: product.name,
          image: product.image,
          price: product.price,
          originalPrice: product.originalPrice,
          categoryName: product.categoryName
        })
      }
      wx.showToast({ title: '收藏成功', icon: 'success' })
    } else {
      collections = collections.filter(p => p.id !== product.id)
      wx.showToast({ title: '取消收藏', icon: 'none' })
    }
    wx.setStorageSync(key, collections)
    this.setData({ isCollected })
  },

  loadProduct: function (id) {
    // 优先加载本地数据
    const local = PRODUCTS.find(p => p.id === id)
    if (local) {
      this.setData({ product: { ...local } })
    }

    // 尝试后端同步（只补充字段，绝不覆盖本地图片和核心信息）
    request({ url: `/product/${id}` }).then(res => {
      if (local) {
        // 本地数据优先：保留本地图片，只用后端数据补充库存/销量等可变字段
        this.setData({
          product: {
            id: local.id,
            name: local.name,
            price: local.price,
            originalPrice: local.originalPrice,
            image: local.image,
            description: local.description || res.description,
            categoryName: local.categoryName,
            sales: res.sales || local.sales,
            stock: res.stock || local.stock
          }
        })
      } else {
        // 无本地数据时才使用后端数据
        this.setData({ product: { ...res, image: getImageUrl(res.image) } })
      }
    }).catch(() => {
      // 后端失败时本地数据已在上面设置，无需处理
      if (!local) {
        wx.showToast({ title: '商品不存在', icon: 'none' })
      }
    })
  },

  onImageError: function () {
    // 图片加载失败时尝试用默认图
    const product = this.data.product
    if (product && !product.imageError) {
      // 根据分类匹配一张一定存在的图片作为兜底
      const fallbackMap = {
        '甜屿蛋糕': '/static/images/products/甜屿蛋糕/巴斯克蛋糕.jpg',
        '元气甜水铺': '/static/images/products/元气甜水铺/杨枝甘露.jpg',
        '百味面铺': '/static/images/products/百味面铺/重庆小面.jpg',
        '大众饭点': '/static/images/products/大众饭点/红烧肉盖饭.jpg',
        '汤成一品': '/static/images/products/汤成一品/紫菜蛋花汤.jpg',
        '湘味阁': '/static/images/products/湘味阁/湖南臭豆腐.jpg'
      }
      const fallback = fallbackMap[product.categoryName] || '/static/images/products/甜屿蛋糕/巴斯克蛋糕.jpg'
      this.setData({ 'product.image': fallback, 'product.imageError': true })
    }
  },

  loadCartCount: function () {
    const app = getApp()
    // 统一从本地计算（calcCartTotal 累加 quantity）
    try {
      const localCart = wx.getStorageSync('local_cart_items') || []
      const count = calcCartTotal(localCart)
      this.setData({ cartCount: count })
    } catch (e) { /* ignore */ }

    // 已登录时同步后端（同样用 calcCartTotal 计算，保持一致）
    if (app.globalData.userInfo) {
      request({ url: `/cart?userId=${app.globalData.userInfo.id}` }).then(res => {
        const count = Array.isArray(res) ? calcCartTotal(res) : 0
        this.setData({ cartCount: count })
        app.globalData.cartCount = count
      }).catch(() => {})
    }
  },

  increaseQty: function () {
    if (this.data.quantity < (this.data.product.stock || 999)) {
      this.setData({ quantity: this.data.quantity + 1 })
    }
  },

  decreaseQty: function () {
    if (this.data.quantity > 1) {
      this.setData({ quantity: this.data.quantity - 1 })
    }
  },

  addToCart: function () {
    const app = getApp()
    const product = this.data.product
    const quantity = this.data.quantity

    // 本地优先：直接写入本地存储
    const cartKey = 'local_cart_items'
    let cart = wx.getStorageSync(cartKey) || []
    const exist = cart.find(item => (item.id || item.productId) === product.id)
    if (exist) {
      exist.quantity += quantity
    } else {
      cart.push({
        id: product.id,
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: quantity,
        selected: true
      })
    }
    wx.setStorageSync(cartKey, cart)
    wx.showToast({ title: '已加入购物车', icon: 'success' })
    this.loadCartCount()

    // 后台尝试同步到后端（静默）
    if (app.globalData.userInfo) {
      request({
        url: `/cart?userId=${app.globalData.userInfo.id}`,
        method: 'POST',
        data: { productId: product.id, quantity: quantity }
      }).catch(() => {})
    }
  },

  buyNow: function () {
    const app = getApp()
    const product = this.data.product
    const quantity = this.data.quantity

    // 本地优先：直接写入本地存储
    const cartKey = 'local_cart_items'
    let cart = wx.getStorageSync(cartKey) || []
    // 与 addToCart 一致：先检查是否已存在，存在则累加
    const exist = cart.find(item => (item.id || item.productId) === product.id)
    if (exist) {
      exist.quantity += quantity
    } else {
      cart.push({
        id: product.id,
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: quantity,
        selected: true
      })
    }
    wx.setStorageSync(cartKey, cart)
    wx.showToast({ title: '已加入购物车', icon: 'success' })
    this.loadCartCount()

    // 后台尝试同步到后端（静默）
    if (app.globalData.userInfo) {
      request({
        url: `/order?userId=${app.globalData.userInfo.id}`,
        method: 'POST',
        data: { items: [{ productId: product.id, quantity: quantity }] }
      }).then(res => {
        setTimeout(() => {
          request({ url: `/order/pay?userId=${app.globalData.userInfo.id}&orderNo=${res.orderNo}`, method: 'POST' }).catch(() => {})
        }, 1000)
      }).catch(() => {})
    }
  },

  goHome: function () {
    wx.switchTab({
      url: '/pages/index/index'
    })
  },

  goCart: function () {
    wx.navigateTo({
      url: '/pages/cart/cart'
    })
  },

  goBack: function () {
    wx.navigateBack({
      delta: 1
    })
  },

  onPullDownRefresh: function () {
    if (this.data.productId) {
      this.loadProduct(this.data.productId)
    }
    this.loadCartCount()
    wx.stopPullDownRefresh()
  }
})
