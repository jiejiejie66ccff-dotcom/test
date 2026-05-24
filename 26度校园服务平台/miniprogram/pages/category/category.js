const app = getApp()
const { getImageUrl, calcCartTotal, request } = require('../../utils/request.js')
const { PRODUCTS } = require('../../utils/productData.js')

Page({
  data: {
    merchants: [
      { id: 1, name: '甜屿蛋糕', logo: '🍰', rating: 4.8, sales: 3200, deliveryTime: '25分钟', minPrice: 20 },
      { id: 2, name: '元气甜水铺', logo: '🧋', rating: 4.9, sales: 5600, deliveryTime: '20分钟', minPrice: 12 },
      { id: 3, name: '百味面铺', logo: '🍜', rating: 4.7, sales: 4100, deliveryTime: '30分钟', minPrice: 10 },
      { id: 4, name: '大众饭点', logo: '🍱', rating: 4.6, sales: 3800, deliveryTime: '35分钟', minPrice: 15 },
      { id: 5, name: '汤成一品', logo: '🍲', rating: 4.8, sales: 2100, deliveryTime: '25分钟', minPrice: 18 },
      { id: 6, name: '湘味阁', logo: '🌶️', rating: 4.7, sales: 2900, deliveryTime: '30分钟', minPrice: 15 }
    ],
    currentMerchant: 1,
    categories: [
      { id: 1, name: '甜屿蛋糕', icon: '🍰' },
      { id: 2, name: '元气甜水铺', icon: '🧋' },
      { id: 3, name: '百味面铺', icon: '🍜' },
      { id: 4, name: '大众饭点', icon: '🍱' },
      { id: 5, name: '汤成一品', icon: '🍲' },
      { id: 6, name: '湘味阁', icon: '🌶️' }
    ],
    currentCategory: 1,
    currentCategoryName: '甜屿蛋糕',
    products: [],
    cartCount: 0,
    statusBarHeight: 0
  },

  onLoad: function () {
    const app = getApp()
    this.setData({ statusBarHeight: app.globalData.statusBarHeight })
    this.loadProducts(1, '甜屿蛋糕')
    this.loadCartCount()
  },

  onShow: function () {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ currentIndex: 1 })
    }
    this.loadCartCount()
  },

  loadCartCount: function () {
    // 统一使用 calcCartTotal 计算 quantity 总和
    const localCart = wx.getStorageSync('local_cart_items') || []
    const count = calcCartTotal(localCart)
    this.setData({ cartCount: count })

    // 已登录时尝试后端同步（同样用 calcCartTotal）
    if (app.globalData.userInfo) {
      request({ url: `/cart?userId=${app.globalData.userInfo.id}` }).then(res => {
        const count = Array.isArray(res) ? calcCartTotal(res) : 0
        this.setData({ cartCount: count })
        app.globalData.cartCount = count
      }).catch(() => {})
    }
  },

  switchCategory: function (e) {
    const id = e.currentTarget.dataset.id
    const category = this.data.categories.find(c => c.id === id)
    this.setData({
      currentCategory: id
    })
    this.loadProducts(id, category ? category.name : '')
  },

  switchMerchant: function (e) {
    const id = e.currentTarget.dataset.id
    this.setData({ currentMerchant: id })
    // 自动切换到对应分类并加载商品
    const category = this.data.categories.find(c => c.id === id)
    const categoryName = category ? category.name : ''
    this.setData({
      currentCategory: id,
      currentCategoryName: categoryName
    })
    this.loadProducts(id, categoryName)
  },

  loadProducts: function (categoryId, categoryName) {
    // 本地数据（按分类过滤）
    const localProducts = PRODUCTS
      .filter(p => p.categoryName === categoryName)
      .map(p => ({ ...p, image: getImageUrl(p.image) }))

    // 审核通过的商家上传商品
    const approvedProducts = (wx.getStorageSync('approvedProducts') || [])
      .filter(p => p.categoryName === categoryName)

    // 先显示本地+审核数据（即时响应）
    this.setData({ products: [...approvedProducts, ...localProducts], currentCategoryName: categoryName })

    // 后端同步（合并时按 id 去重，避免重复）
    request({ url: `/product/category/${categoryId}` }).then(res => {
      if (!Array.isArray(res)) return

      const backendProducts = res.map(p => ({
        ...p,
        image: getImageUrl(p.image)
      })).filter(p => p.categoryName === categoryName)

      // 按 id 去重：后端 > 审核商品 > 本地（优先级从高到低）
      const seenIds = new Set()
      const merged = []
      for (const item of [...backendProducts, ...approvedProducts, ...localProducts]) {
        if (!seenIds.has(item.id)) {
          seenIds.add(item.id)
          merged.push(item)
        }
      }

      this.setData({ products: merged, currentCategoryName: categoryName })
    }).catch(() => {})
  },

  goToProduct: function (e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/product/product?id=${id}`
    })
  },

  addToCart: function (e) {
    const id = e.currentTarget.dataset.id
    const product = this.data.products.find(p => p.id === id)
    if (!product) return

    // 本地优先：直接写入
    const cartKey = 'local_cart_items'
    let cart = wx.getStorageSync(cartKey) || []
    const exist = cart.find(item => (item.id || item.productId) === id)
    if (exist) {
      exist.quantity += 1
    } else {
      cart.push({
        id: id,
        productId: id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: 1,
        selected: true
      })
    }
    wx.setStorageSync(cartKey, cart)
    this.loadCartCount()
    wx.showToast({ title: '已加入购物车', icon: 'success' })

    // 后台静默同步
    if (app.globalData.userInfo) {
      request({
        url: `/cart?userId=${app.globalData.userInfo.id}`,
        method: 'POST',
        data: { productId: id, quantity: 1 }
      }).catch(() => {})
    }
  },

  goToCart: function () {
    wx.navigateTo({
      url: '/pages/cart/cart'
    })
  },

  onPullDownRefresh: function () {
    this.loadProducts(this.data.currentCategory, this.data.currentCategoryName)
    this.loadCartCount()
    wx.stopPullDownRefresh()
  }
})
