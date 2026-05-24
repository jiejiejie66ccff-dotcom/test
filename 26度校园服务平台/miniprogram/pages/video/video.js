const app = getApp()
const { getImageUrl, request } = require('../../utils/request.js')

/**
 * 视频专用 URL 处理（视频文件走本地 /static/ 路径）
 */
function getVideoUrl(path) {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  if (path.startsWith('/static/')) return path
  if (path.startsWith('/uploads/')) return '/static' + path
  return '/static' + path
}

// 12个本地视频数据（全部使用本地 static 路径，无需依赖后端）
const LOCAL_VIDEOS = [
  { id: 1, title: '经典纽约芝士蛋糕', subtitle: 'New York Cheese Cake', description: '浓郁芝士，入口即化', shopName: '美食探店', shopTag: '芝士蛋糕品鉴',
    videoUrl: '/static/uploads/video/1.mp4', coverUrl: '/static/uploads/video/cover_1.jpg', likes: 9999, comments: 955, shares: 498, favorites: 2340, liked: false, favorited: false,
    product: { id: 107, name: '巧克力芝士', price: '62.00', image: '/static/images/products/甜屿蛋糕/巧克力芝士.jpg' } },
  { id: 2, title: '巴斯克焦香蛋糕', subtitle: 'Basque Burnt Cheesecake', description: '外焦里嫩，醇厚香甜', shopName: '甜品研究所', shopTag: '网红爆款',
    videoUrl: '/static/uploads/video/2.mp4', coverUrl: '/static/uploads/video/cover_2.jpg', likes: 5678, comments: 432, shares: 321, favorites: 1890, liked: false, favorited: false,
    product: { id: 101, name: '巴斯克蛋糕', price: '48.00', image: '/static/images/products/甜屿蛋糕/巴斯克蛋糕.jpg' } },
  { id: 3, title: '重庆小面探店', subtitle: 'Authentic Chongqing Noodles', description: '麻辣鲜香，正宗重庆味', shopName: '百味面铺', shopTag: '十年老店',
    videoUrl: '/static/uploads/video/3.mp4', coverUrl: '/static/uploads/video/cover_3.jpg', likes: 3456, comments: 278, shares: 189, favorites: 1200, liked: false, favorited: false,
    product: { id: 301, name: '重庆小面', price: '15.00', image: '/static/images/products/百味面铺/重庆小面.jpg' } },
  { id: 4, title: '港式杨枝甘露', subtitle: 'Mango Sago Dessert', description: '芒果西柚椰奶，经典港式', shopName: '元气甜水铺', shopTag: '招牌推荐',
    videoUrl: '/static/uploads/video/4.mp4', coverUrl: '/static/uploads/video/cover_4.jpg', likes: 4321, comments: 389, shares: 256, favorites: 1567, liked: false, favorited: false,
    product: { id: 207, name: '杨枝甘露', price: '22.00', image: '/static/images/products/元气甜水铺/杨枝甘露.jpg' } },
  { id: 5, title: '湘味剁椒鱼头', subtitle: 'Chopped Chili Fish Head', description: '鲜辣剁椒，鱼肉鲜嫩', shopName: '湘味阁', shopTag: '湘菜正宗',
    videoUrl: '/static/uploads/video/5.mp4', coverUrl: '/static/uploads/video/cover_5.jpg', likes: 2890, comments: 198, shares: 145, favorites: 980, liked: false, favorited: false,
    product: { id: 601, name: '剁椒鱼头', price: '32.00', image: '/static/images/products/湘味阁/剁椒鱼头.jpg' } },
  { id: 6, title: '日式抹茶千层', subtitle: 'Matcha Mille Crepe', description: '层层绵密，茶香悠长', shopName: '甜屿蛋糕', shopTag: '手工制作',
    videoUrl: '/static/uploads/video/6.mp4', coverUrl: '/static/uploads/video/cover_6.jpg', likes: 6234, comments: 512, shares: 389, favorites: 2780, liked: false, favorited: false,
    product: { id: 105, name: '抹茶蛋糕', price: '42.00', image: '/static/images/products/甜屿蛋糕/抹茶蛋糕.jpg' } },
  { id: 7, title: '草莓奶油蛋糕', subtitle: 'Strawberry Cream Cake', description: '新鲜草莓，甜美治愈', shopName: '甜屿蛋糕', shopTag: '季节限定',
    videoUrl: '/static/uploads/video/7.mp4', coverUrl: '/static/uploads/video/cover_7.jpg', likes: 7890, comments: 623, shares: 456, favorites: 3450, liked: false, favorited: false,
    product: { id: 102, name: '草莓蛋糕', price: '52.00', image: '/static/images/products/甜屿蛋糕/草莓蛋糕.jpg' } },
  { id: 8, title: '芒果流心蛋糕', subtitle: 'Mango Lava Cake', description: '热带芒果，流心爆浆', shopName: '甜屿蛋糕', shopTag: '人气爆款',
    videoUrl: '/static/uploads/video/8.mp4', coverUrl: '/static/uploads/video/cover_8.jpg', likes: 5432, comments: 445, shares: 334, favorites: 2100, liked: false, favorited: false,
    product: { id: 104, name: '芒果蛋糕', price: '55.00', image: '/static/images/products/甜屿蛋糕/芒果蛋糕.jpg' } },
  { id: 9, title: '蓝莓芝士慕斯', subtitle: 'Blueberry Cheesecake Mousse', description: '蓝莓果香，丝滑慕斯', shopName: '甜品研究所', shopTag: '精致甜品',
    videoUrl: '/static/uploads/video/9.mp4', coverUrl: '/static/uploads/video/cover_9.jpg', likes: 4567, comments: 367, shares: 278, favorites: 1680, liked: false, favorited: false,
    product: { id: 103, name: '蓝莓蛋糕', price: '45.00', image: '/static/images/products/甜屿蛋糕/蓝莓蛋糕.jpg' } },
  { id: 10, title: '秘制红烧肉饭', subtitle: 'Braised Pork Rice', description: '肥瘦相间，酱香浓郁', shopName: '大众饭点', shopTag: '家常美味',
    videoUrl: '/static/uploads/video/10.mp4', coverUrl: '/static/uploads/video/cover_10.jpg', likes: 3210, comments: 256, shares: 178, favorites: 1120, liked: false, favorited: false,
    product: { id: 403, name: '红烧肉盖饭', price: '18.00', image: '/static/images/products/大众饭点/红烧肉盖饭.jpg' } },
  { id: 11, title: '招牌烧仙草奶茶', subtitle: 'Herbal Jelly Milk Tea', description: 'Q弹仙草，香浓奶茶', shopName: '元气甜水铺', shopTag: '必点饮品',
    videoUrl: '/static/uploads/video/11.mp4', coverUrl: '/static/uploads/video/cover_11.jpg', likes: 6543, comments: 534, shares: 412, favorites: 2890, liked: false, favorited: false,
    product: { id: 204, name: '烧仙草奶茶', price: '15.00', image: '/static/images/products/元气甜水铺/烧仙草奶茶.jpg' } },
  { id: 12, title: '泰绿咸奶酪', subtitle: 'Thai Green Tea Cheese', description: '清新泰绿，咸香奶盖', shopName: '元气甜水铺', shopTag: '创新特调',
    videoUrl: '/static/uploads/video/12.mp4', coverUrl: '/static/uploads/video/cover_12.jpg', likes: 5123, comments: 423, shares: 301, favorites: 1980, liked: false, favorited: false,
    product: { id: 206, name: '泰奶咸法酪', price: '20.00', image: '/static/images/products/元气甜水铺/泰奶咸法酪.jpg' } }
]

Page({
  data: {
    videos: [],
    currentIndex: 0,
    playingIndex: -1
  },

  targetId: null,

  onLoad: function (options) {
    this.targetId = options.id ? parseInt(options.id) : null
    this.loadVideos()
  },

  loadVideos: function () {
    // 先显示12个本地视频
    this.setData({ videos: LOCAL_VIDEOS })
    this._checkTargetId()

    // 尝试后端同步
    request({ url: '/video' }).then(res => {
      if (Array.isArray(res) && res.length > 0) {
        const videos = res.map(v => {
          const local = LOCAL_VIDEOS.find(lv => lv.id === v.id)
          const keepProduct = local ? local.product : null
          const keepVideoUrl = local ? local.videoUrl : getVideoUrl(v.videoUrl)
          const keepCoverUrl = local ? local.coverUrl : getImageUrl(v.coverUrl)
          return {
            ...v,
            coverUrl: keepCoverUrl,
            videoUrl: keepVideoUrl,
            subtitle: v.subtitle || (local ? local.subtitle : ''),
            shopName: v.shopName || (local ? local.shopName : '美食探店'),
            shopTag: v.shopTag || (local ? local.shopTag : ''),
            description: v.description || (local ? local.description : ''),
            favorites: v.favorites || (local ? local.favorites : 0),
            liked: false, favorited: false,
            product: keepProduct
          }
        })
        this.setData({ videos })
      }
    }).catch(() => {})
  },

  _checkTargetId: function () {
    if (this.targetId) {
      const index = this.data.videos.findIndex(v => v.id === this.targetId)
      if (index !== -1) {
        this.setData({ currentIndex: index })
        setTimeout(() => {
          const ctx = wx.createVideoContext('video-' + index)
          if (ctx) ctx.play()
          this.setData({ playingIndex: index })
        }, 300)
        this.targetId = null
        return
      }
    }
    if (this.data.videos.length > 0) {
      setTimeout(() => {
        const ctx = wx.createVideoContext('video-0')
        if (ctx) ctx.play()
        this.setData({ playingIndex: 0 })
      }, 300)
    }
  },

  onSwiperChange: function (e) {
    const prevIndex = this.data.currentIndex
    const currIndex = e.detail.current
    const prevCtx = wx.createVideoContext('video-' + prevIndex)
    if (prevCtx) prevCtx.pause()
    this.setData({ currentIndex: currIndex, playingIndex: currIndex })
    setTimeout(() => {
      const currCtx = wx.createVideoContext('video-' + currIndex)
      if (currCtx) currCtx.play()
    }, 150)
  },

  playVideo: function (e) {
    const index = e.currentTarget.dataset.index
    const ctx = wx.createVideoContext('video-' + index)
    ctx.play()
    this.setData({ playingIndex: index })
  },

  onVideoEnded: function (e) {
    const index = e.currentTarget.dataset.index
    if (index < this.data.videos.length - 1) {
      this.setData({ currentIndex: index + 1, playingIndex: index + 1 })
      setTimeout(() => {
        const nextCtx = wx.createVideoContext('video-' + (index + 1))
        if (nextCtx) nextCtx.play()
      }, 150)
    }
  },

  togglePlay: function (e) {
    const index = e.currentTarget.dataset.index
    const isPlaying = this.data.playingIndex === index
    const ctx = wx.createVideoContext('video-' + index)
    if (isPlaying) {
      ctx.pause()
      this.setData({ playingIndex: -1 })
    } else {
      ctx.play()
      this.setData({ playingIndex: index })
    }
  },

  toggleLike: function (e) {
    const id = e.currentTarget.dataset.id
    const index = e.currentTarget.dataset.index
    const videos = this.data.videos
    const video = videos[index]
    if (!app.globalData.userInfo) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      return
    }
    const userId = app.globalData.userInfo.id
    const wasLiked = video.liked

    // 乐观更新UI
    video.liked = !wasLiked
    video.likes = wasLiked ? video.likes - 1 : video.likes + 1
    this.setData({ videos })

    // 后端同步
    request({
      url: `/video/${id}/${wasLiked ? 'unlike' : 'like'}?userId=${userId}`,
      method: 'POST'
    }).catch(() => {})
  },

  toggleFavorite: function (e) {
    const id = e.currentTarget.dataset.id
    const index = e.currentTarget.dataset.index
    const videos = this.data.videos
    const video = videos[index]
    if (!app.globalData.userInfo) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      return
    }
    const userId = app.globalData.userInfo.id
    const wasFav = video.favorited

    // 乐观更新UI
    video.favorited = !wasFav
    video.favorites = wasFav ? video.favorites - 1 : video.favorites + 1
    this.setData({ videos })

    // 同步更新 localStorage（无论后端成功与否都保持一致）
    const localKey = `video_collections_${userId}`
    let collected = wx.getStorageSync(localKey) || []
    if (wasFav) {
      collected = collected.filter(vid => vid !== id)
    } else {
      if (!collected.includes(id)) collected.push(id)
    }
    wx.setStorageSync(localKey, collected)

    // 调后端（静默同步）
    request({
      url: `/video/${id}/${wasFav ? 'uncollect' : 'collect'}?userId=${userId}`,
      method: 'POST'
    })
      .then(() => {
        wx.showToast({ title: wasFav ? '已取消收藏' : '已收藏', icon: 'none' })
      })
      .catch(() => {})
  },

  showComments: function (e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/detail/detail?id=${id}&type=video` })
  },

  shareVideo: function (e) {
    wx.showToast({ title: '分享功能开发中', icon: 'none' })
  },

  goToProduct: function (e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/product/product?id=${id}` })
  },

  goBack: function () {
    wx.navigateBack()
  },

  onProductImgError: function (e) {
    const index = e.currentTarget.dataset.index
    const key = `videos[${index}].product.image`
    this.setData({ [key]: '' })
  }
})
