const { getImageUrl, request } = require('../../utils/request.js')
const { PRODUCTS } = require('../../utils/productData.js')

// 默认帖子数据（使用 uploads/post 目录下的帖子配图素材）
const DEFAULT_POSTS = [
  { id: 1, title: '图书馆暑期开放通知', content: '各位同学：图书馆暑期开放时间调整为8:00-20:00，请合理安排借阅时间。', userName: '图书馆', viewCount: 1256, likeCount: 89, commentCount: 23, categoryName: '校园公告', createdAt: '2024-01-15 10:30', imageUrl: '/static/uploads/post/1.jpg' },
  { id: 2, title: '期末考试安排', content: '期末考试将于6月20日-6月30日进行，请携带学生证，提前30分钟入场。', userName: '教务处', viewCount: 2345, likeCount: 156, commentCount: 45, categoryName: '校园公告', createdAt: '2024-01-14 15:20', imageUrl: '/static/uploads/post/2.jpg' },
  { id: 3, title: '出闲置笔记本电脑', content: '本人因毕业，出一台MacBook Pro 2020，配置i5/8G/512G，9成新，价格5000元。', userName: '毕业生小王', viewCount: 890, likeCount: 45, commentCount: 12, categoryName: '二手交易', createdAt: '2024-01-13 09:00', imageUrl: '/static/uploads/post/3.jpg' }
]

Page({
  data: {
    hotProducts: [],
    newProducts: [],
    posts: [],
    keyword: '',
    isSearching: false,
    searchProducts: [],
    searchPosts: [],
    videoList: [],
    statusBarHeight: 0
  },

  onLoad: function () {
    const app = getApp()
    this.setData({
      statusBarHeight: app.globalData.statusBarHeight,
      // 与 pages/scanner/scanner 的 getMockVideos 数据完全对齐
      // cover_N.jpg 对应 N.mp4
      videoList: [
        { id: 1, title: '🍰 榴莲千层现场制作', description: '精选泰国金枕榴莲，层层手工打造', likes: 9999, comments: 955, coverUrl: '/static/uploads/video/cover_1.jpg' },
        { id: 2, title: '🧀 芝士蛋糕品鉴', description: '浓郁芝士配新鲜水果，入口即化', likes: 5678, comments: 432, coverUrl: '/static/uploads/video/cover_2.jpg' },
        { id: 3, title: '🍜 百味面铺招牌面', description: '一碗好面，十分用心', likes: 8765, comments: 723, coverUrl: '/static/uploads/video/cover_3.jpg' },
        { id: 4, title: '🧋 元气甜水铺新品', description: '夏日特调，清爽解渴', likes: 12345, comments: 1123, coverUrl: '/static/uploads/video/cover_4.jpg' },
        { id: 5, title: '🥘 湘味阁热辣来袭', description: '正宗湘菜，够辣够过瘾', likes: 7654, comments: 667, coverUrl: '/static/uploads/video/cover_5.jpg' }
      ]
    })
    this.loadProducts()
    this.loadPosts()
  },

  onShow: function () {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ currentIndex: 0 })
    }
  },

  loadProducts: function () {
    // 优先显示本地数据
    const hot = PRODUCTS.slice(0, 8)
    const newP = PRODUCTS.slice(8, 16)
    this.setData({ hotProducts: hot, newProducts: newP })

    // 尝试后端同步
    request({ url: '/product' }).then(res => {
      if (Array.isArray(res) && res.length > 0) {
        const merged = res.map(bp => {
          const local = PRODUCTS.find(lp => lp.id === bp.id || lp.name === bp.name)
          return { ...bp, image: local ? local.image : getImageUrl(bp.image) }
        })
        if (merged.length >= 8) {
          this.setData({ hotProducts: merged.slice(0, 8), newProducts: merged.slice(8, 16) })
        } else {
          this.setData({ hotProducts: merged })
        }
      }
    }).catch(() => {})
  },

  loadPosts: function () {
    // 优先显示本地数据
    const approvedPosts = wx.getStorageSync('approvedPosts') || []
    const allLocal = [...DEFAULT_POSTS, ...approvedPosts]
    this.setData({ posts: allLocal.slice(0, 5) })

    // 尝试后端同步
    request({ url: '/post', data: { page: 0, size: 3 } }).then(res => {
      const raw = Array.isArray(res) ? res : (res && (res.content || []))
      const backendPosts = (Array.isArray(raw) ? raw : []).map(p => ({
        ...p, imageUrl: getImageUrl(p.imageUrl)
      }))
      const allPosts = [...backendPosts, ...approvedPosts]
      if (allPosts.length > 0) {
        this.setData({ posts: allPosts.slice(0, 5) })
      }
    }).catch(() => {})
  },

  goToVideo: function (e) {
    // "刷视频"tab 对应的是 pages/scanner/scanner（不是 video）
    wx.switchTab({ url: '/pages/scanner/scanner' })
  },

  goToCategory: function () {
    wx.switchTab({ url: '/pages/category/category' })
  },

  goToProduct: function (e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/product/product?id=${id}` })
  },

  goToDetail: function (e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/detail/detail?id=${id}` })
  },

  goToList: function () {
    wx.switchTab({ url: '/pages/market/market' })
  },

  onInputChange: function (e) {
    this.setData({ keyword: e.detail.value })
  },

  onSearch: function () {
    const keyword = this.data.keyword.trim()
    if (!keyword) {
      wx.showToast({ title: '请输入搜索内容', icon: 'none' })
      return
    }
    wx.showLoading({ title: '搜索中...' })

    // 本地快速展示
    const allProducts = [...this.data.hotProducts, ...this.data.newProducts]
    const matchedProducts = allProducts.filter(p =>
      p.name.includes(keyword) || (p.description && p.description.includes(keyword))
    )
    const matchedPosts = this.data.posts.filter(p =>
      p.title.includes(keyword) || p.content.includes(keyword)
    )
    this.setData({ isSearching: true, searchProducts: matchedProducts, searchPosts: matchedPosts })

    // 后端精确搜索商品
    request({ url: `/product/search?keyword=${encodeURIComponent(keyword)}` }).then(res => {
      if (Array.isArray(res) && res.length > 0) {
        const backendProducts = res.map(p => ({
          ...p,
          image: getImageUrl(p.image)
        }))
        // 合并去重：后端结果 + 本地未匹配部分
        const backendIds = new Set(backendProducts.map(p => p.id))
        const localOnly = matchedProducts.filter(p => !backendIds.has(p.id))
        this.setData({ searchProducts: [...backendProducts, ...localOnly] })
      }
    }).catch(() => {})

    // 后端精确搜索帖子
    request({ url: '/post', data: { page: 0, size: 20, keyword } }).then(res => {
      const raw = Array.isArray(res) ? res : (res && (res.content || []))
      const backendPosts = (Array.isArray(raw) ? raw : []).map(p => ({
        ...p, imageUrl: getImageUrl(p.imageUrl)
      }))
      if (backendPosts.length > 0) {
        this.setData({ searchPosts: backendPosts })
      }
    }).catch(() => {})

    wx.hideLoading()
  },

  clearSearch: function () {
    this.setData({ isSearching: false, keyword: '', searchProducts: [], searchPosts: [] })
  },

  onPullDownRefresh: function () {
    this.loadProducts()
    this.loadPosts()
    wx.stopPullDownRefresh()
  },

  formatTime: function (dateStr) {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    const now = new Date()
    const diff = now - date
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)
    if (minutes < 1) return '刚刚'
    if (minutes < 60) return `${minutes}分钟前`
    if (hours < 24) return `${hours}小时前`
    if (days < 30) return `${days}天前`
    return `${date.getMonth() + 1}/${date.getDate()}`
  }
})
