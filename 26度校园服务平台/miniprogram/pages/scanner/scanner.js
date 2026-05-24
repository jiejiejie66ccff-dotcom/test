const app = getApp()
const { request } = require('../../utils/request.js')

/**
 * 视频路径处理（<video> 组件不支持 /static/ 直接播放，需要转临时文件）
 *
 * 微信小程序 wx.getFileSystemManager().readFile() 读取包内文件时，
 * filePath 需要以 / 开头的绝对路径（相对于小程序包根目录）。
 * 例如 static/uploads/video/1.mp4 → filePath 应为 /static/uploads/video/1.mp4
 */
function resolveVideoSrc(rawUrl, callback) {
  if (!rawUrl) return callback('')

  // 网络地址直接返回
  if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) {
    return callback(rawUrl)
  }

  var fs = wx.getFileSystemManager()

  // 统一规范化为 /static/xxx 格式的包内绝对路径
  var pkgPath = rawUrl
  if (!pkgPath.startsWith('/static/')) {
    if (pkgPath.startsWith('/uploads/')) {
      pkgPath = '/static' + pkgPath
    } else if (pkgPath.startsWith('static/')) {
      pkgPath = '/' + pkgPath
    } else {
      if (pkgPath.charAt(0) === '/') pkgPath = pkgPath.substring(1)
      pkgPath = '/static/' + pkgPath
    }
  }

  // 临时文件名（基于路径生成唯一标识）
  var tempName = 'vid_' + pkgPath.replace(/[/\\]/g, '_').replace(/^_/, '')
  var destPath = wx.env.USER_DATA_PATH + '/' + tempName

  // 检查缓存（异步）
  fs.access({
    path: destPath,
    success: function () {
      callback(destPath)
    },
    fail: function () {
      // 缓存不存在，从包内读取并写入临时目录
      fs.readFile({
        filePath: pkgPath,
        success: function (res) {
          fs.writeFile({
            filePath: destPath,
            data: res.data,
            encoding: 'binary',
            success: function () {
              callback(destPath)
            },
            fail: function () {
              callback('')
            }
          })
        },
        fail: function () {
          callback('')
        }
      })
    }
  })
}

/** 批量转换视频路径 */
function resolveAllVideos(videos, callback) {
  if (!videos || !videos.length) return callback([])
  var results = []
  var done = 0

  videos.forEach(function (v, idx) {
    resolveVideoSrc(v.videoUrl, function (resolvedUrl) {
      results[idx] = Object.assign({}, v, { videoUrl: resolvedUrl })
      done++
      if (done === videos.length) {
        callback(results)
      }
    })
  })
}

Page({
  data: {
    videoList: [],
    currentIndex: 0,
    activeVideoIndex: -1
  },

  onLoad: function () {
    const systemInfo = wx.getSystemInfoSync()
    this.setData({ statusBarHeight: systemInfo.statusBarHeight })
    this.loadVideos()
  },

  onShow: function () {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ currentIndex: 2 })
    }
  },

  /** 加载视频数据 */
  loadVideos: function () {
    var that = this

    // 1. 先显示封面数据（12个，确保不黑屏）
    var mockVideos = this.getMockVideos()
    this.setData({ videoList: mockVideos }, function () {
      that.applyVideoCollectStatus()
    })

    // 2. 异步转换所有视频为可播放的临时路径 → 自动激活第一个
    resolveAllVideos(mockVideos, function (resolvedVideos) {
      that.setData({ videoList: resolvedVideos, activeVideoIndex: 0 }, function () {
        that.applyVideoCollectStatus()
      })
    })

    // 3. 尝试后端同步（静默增强）
    request({ url: '/video' })
      .then(function (videos) {
        if (!Array.isArray(videos) || videos.length === 0) return
        resolveAllVideos(videos, function (resolvedBackend) {
          var current = that.data.videoList
          // 以本地数据为基准，用后端数据补充
          var localIds = current.map(function (v) { return v.id })
          resolvedBackend.forEach(function (bv) {
            if (localIds.indexOf(bv.id) === -1) current.push(bv)
          })
          that.setData({ videoList: current }, function () {
            that.applyVideoCollectStatus()
          })
        })
      })
      .catch(function () {})
  },

  applyVideoCollectStatus: function () {
    const userInfo = app.globalData.userInfo
    if (!userInfo) return
    const key = 'video_collections_' + userInfo.id
    const collectedIds = wx.getStorageSync(key) || []
    const videoList = this.data.videoList
    if (!videoList.length) return
    videoList.forEach(function (v) {
      v.collected = collectedIds.includes(v.id)
    })
    this.setData({ videoList: videoList })
  },

  // ==================== 视频播放控制 ====================

  /** 用户点击播放按钮 → 激活 <video> 组件 */
  onPlayClick: function (e) {
    var index = e.currentTarget.dataset.index
    var videoList = this.data.videoList
    var video = videoList[index]

    if (!video || !video.videoUrl) {
      wx.showToast({ title: '视频暂不可用', icon: 'none' })
      return
    }

    this.setData({
      activeVideoIndex: index,
      currentIndex: index
    })
  },

  /** 滑动切换 swiper → 自动激活新视频播放 */
  onSwiperChange: function (e) {
    var prevIndex = this.data.currentIndex
    var currIndex = e.detail.current

    // 暂停上一个视频
    if (this.data.activeVideoIndex === prevIndex) {
      var prevCtx = wx.createVideoContext('video-' + prevIndex)
      if (prevCtx) prevCtx.pause()
    }

    // 自动激活新视频（video 组件有 autoplay，渲染后自动播放）
    this.setData({
      currentIndex: currIndex,
      activeVideoIndex: currIndex
    })
  },

  /** 点击正在播放的视频区域 → 暂停/恢复 */
  togglePlay: function (e) {
    var index = e.currentTarget.dataset.index
    var isActive = (this.data.activeVideoIndex === index)
    if (isActive) {
      var ctx = wx.createVideoContext('video-' + index)
      if (ctx) ctx.pause()
      this.setData({ activeVideoIndex: -1 })
    } else {
      this.onPlayClick(e)
    }
  },

  /** 视频播放出错 */
  onVideoError: function (e) {
    var index = e.currentTarget.dataset.index
    this.setData({ activeVideoIndex: -1 })
    wx.showToast({ title: '视频加载失败', icon: 'none', duration: 1500 })
  },

  /** 视频开始播放确认 */
  onVideoTimeUpdate: function () {
    // 视频正常播放中，无需额外操作
  },

  // ==================== 12 个视频 Mock 数据 ====================

  getMockVideos: function () {
    return [
      { id: 1, title: '🍰 榴莲千层现场制作', description: '精选泰国金枕榴莲，层层手工打造',
        videoUrl: '/static/uploads/video/1.mp4', coverUrl: '/static/uploads/video/cover_1.jpg',
        liked: false, likes: 9999, comments: 955, shares: 498,
        products: [{ id: 107, name: '巧克力芝士', price: '62.00', image: '/static/images/products/甜屿蛋糕/巧克力芝士.jpg' }] },
      { id: 2, title: '🧀 芝士蛋糕品鉴', description: '浓郁芝士配新鲜水果，入口即化',
        videoUrl: '/static/uploads/video/2.mp4', coverUrl: '/static/uploads/video/cover_2.jpg',
        liked: false, likes: 5678, comments: 432, shares: 321,
        products: [{ id: 101, name: '巴斯克蛋糕', price: '48.00', image: '/static/images/products/甜屿蛋糕/巴斯克蛋糕.jpg' }] },
      { id: 3, title: '🍜 百味面铺招牌面', description: '一碗好面，十分用心',
        videoUrl: '/static/uploads/video/3.mp4', coverUrl: '/static/uploads/video/cover_3.jpg',
        liked: false, likes: 8765, comments: 723, shares: 512,
        products: [{ id: 301, name: '重庆小面', price: '15.00', image: '/static/images/products/百味面铺/重庆小面.jpg' }] },
      { id: 4, title: '🧋 元气甜水铺新品', description: '夏日特调，清爽解渴。Q弹珍珠，茶香浓郁',
        videoUrl: '/static/uploads/video/4.mp4', coverUrl: '/static/uploads/video/cover_4.jpg',
        liked: false, likes: 12345, comments: 1123, shares: 789,
        products: [
          { id: 208, name: '杨枝甘露', price: '22.00', image: '/static/images/products/元气甜水铺/杨枝甘露.jpg' },
          { id: 201, name: '蜜桃乌龙', price: '16.00', image: '/static/images/products/元气甜水铺/蜜桃乌龙.jpg' }
        ] },
      { id: 5, title: '🥘 湘味阁热辣来袭', description: '正宗湘菜，够辣够过瘾。下饭神器，一碗不够',
        videoUrl: '/static/uploads/video/5.mp4', coverUrl: '/static/uploads/video/cover_5.jpg',
        liked: false, likes: 7654, comments: 667, shares: 412,
        products: [
          { id: 601, name: '剁椒鱼头', price: '32.00', image: '/static/images/products/湘味阁/剁椒鱼头.jpg' },
          { id: 607, name: '小炒牛肉', price: '25.00', image: '/static/images/products/湘味阁/小炒牛肉.jpg' }
        ] },
      { id: 6, title: '🍰 甜屿蛋糕新品', description: '每日现做新鲜蛋糕，甜蜜你的每一天',
        videoUrl: '/static/uploads/video/6.mp4', coverUrl: '/static/uploads/video/cover_6.jpg',
        liked: false, likes: 4532, comments: 389, shares: 276,
        products: [
          { id: 102, name: '草莓蛋糕', price: '55.00', image: '/static/images/products/甜屿蛋糕/草莓蛋糕.jpg' },
          { id: 103, name: '芒果蛋糕', price: '52.00', image: '/static/images/products/甜屿蛋糕/芒果蛋糕.jpg' }
        ] },
      { id: 7, title: '🍜 百味面铺手工拉面', description: '师傅手工拉制，劲道弹牙有嚼劲',
        videoUrl: '/static/uploads/video/7.mp4', coverUrl: '/static/uploads/video/cover_7.jpg',
        liked: false, likes: 6543, comments: 521, shares: 398,
        products: [
          { id: 303, name: '牛肉拉面', price: '18.00', image: '/static/images/products/百味面铺/牛肉拉面.jpg' },
          { id: 304, name: '杂酱面', price: '14.00', image: '/static/images/products/百味面铺/杂酱面.jpg' }
        ] },
      { id: 8, title: '🧋 元气甜水铺奶茶特辑', description: '手作茶底，真材实料。每一杯都是用心之作',
        videoUrl: '/static/uploads/video/8.mp4', coverUrl: '/static/uploads/video/cover_8.jpg',
        liked: false, likes: 9876, comments: 876, shares: 654,
        products: [
          { id: 205, name: '烧仙草奶茶', price: '18.00', image: '/static/images/products/元气甜水铺/烧仙草奶茶.jpg' },
          { id: 206, name: '泰绿奶茶', price: '15.00', image: '/static/images/products/元气甜水铺/泰绿奶茶.jpg' }
        ] },
      { id: 9, title: '🍚 大众饭点招牌盖饭', description: '大份量实在料，学生党的福音',
        videoUrl: '/static/uploads/video/9.mp4', coverUrl: '/static/uploads/video/cover_9.jpg',
        liked: false, likes: 5432, comments: 445, shares: 332,
        products: [
          { id: 501, name: '红烧肉盖饭', price: '16.00', image: '/static/images/products/大众饭点/红烧肉盖饭.jpg' },
          { id: 502, name: '卤肉饭', price: '15.00', image: '/static/images/products/大众饭点/卤肉饭.jpg' }
        ] },
      { id: 10, title: '🥣 汤成一品养生汤', description: '慢火细炖，滋补养生。一碗好汤暖身心',
        videoUrl: '/static/uploads/video/10.mp4', coverUrl: '/static/uploads/video/cover_10.jpg',
        liked: false, likes: 4321, comments: 367, shares: 256,
        products: [
          { id: 701, name: '玉米胡萝卜排骨汤', price: '22.00', image: '/static/images/products/汤成一品/玉米胡萝卜排骨汤.jpg' },
          { id: 702, name: '花生猪蹄汤', price: '25.00', image: '/static/images/products/汤成一品/花生猪蹄汤.jpg' }
        ] },
      { id: 11, title: '🌶️ 湘味阁下饭菜', description: '香辣开胃，米饭杀手。每道菜都是下饭神器',
        videoUrl: '/static/uploads/video/11.mp4', coverUrl: '/static/uploads/video/cover_11.jpg',
        liked: false, likes: 8765, comments: 698, shares: 523,
        products: [
          { id: 603, name: '农家一碗香', price: '22.00', image: '/static/images/products/湘味阁/农家一碗香.jpg' },
          { id: 604, name: '金钱蛋', price: '18.00', image: '/static/images/products/湘味阁/金钱蛋.jpg' }
        ] },
      { id: 12, title: '🍰 甜屿蛋糕经典款', description: '经典口味永不过时，每一口都是回忆',
        videoUrl: '/static/uploads/video/12.mp4', coverUrl: '/static/uploads/video/cover_12.jpg',
        liked: false, likes: 6789, comments: 567, shares: 421,
        products: [
          { id: 104, name: '抹茶蛋糕', price: '45.00', image: '/static/images/products/甜屿蛋糕/抹茶蛋糕.jpg' },
          { id: 105, name: '蓝莓蛋糕', price: '50.00', image: '/static/images/products/甜屿蛋糕/蓝莓蛋糕.jpg' }
        ] }
    ]
  },

  // ==================== 互动功能 ====================

  toggleLike: function (e) {
    const index = e.currentTarget.dataset.index
    const videoList = this.data.videoList
    const video = videoList[index]
    if (!video) return

    if (!app.globalData.userInfo) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      return
    }

    const userId = app.globalData.userInfo.id
    const liked = video.liked

    request({
      url: '/video/' + video.id + '/' + (liked ? 'unlike' : 'like') + '?userId=' + userId,
      method: 'POST'
    }).then(function () {
      video.liked = !liked
      video.likes = liked ? Math.max(0, video.likes - 1) : video.likes + 1
      this.setData({ videoList: videoList })
    }.bind(this)).catch(function () {
      video.liked = !liked
      video.likes = liked ? Math.max(0, video.likes - 1) : video.likes + 1
      this.setData({ videoList: videoList })
    }.bind(this))
  },

  toggleVideoCollect: function (e) {
    const index = e.currentTarget.dataset.index
    const videoList = this.data.videoList
    const video = videoList[index]
    if (!video) return

    if (!app.globalData.userInfo) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      return
    }

    const userId = app.globalData.userInfo.id
    const wasCollected = video.collected

    // 乐观更新 UI
    video.collected = !wasCollected
    this.setData({ videoList: videoList })

    // 同步 localStorage
    const key = 'video_collections_' + userId
    let collectedIds = wx.getStorageSync(key) || []
    if (!wasCollected) {
      if (!collectedIds.includes(video.id)) collectedIds.push(video.id)
    } else {
      collectedIds = collectedIds.filter(function (id) { return id !== video.id })
    }
    wx.setStorageSync(key, collectedIds)

    // 静默调后端
    request({
      url: '/video/' + video.id + '/' + (wasCollected ? 'uncollect' : 'collect') + '?userId=' + userId,
      method: 'POST'
    }).then(function () {
      wx.showToast({ title: wasCollected ? '已取消收藏' : '收藏成功', icon: 'none' })
    }).catch(function () {})
  },

  onComment: function (e) {
    const index = e.currentTarget.dataset.index
    const video = this.data.videoList[index]
    if (video) {
      wx.navigateTo({ url: '/pages/detail/detail?id=' + video.id + '&type=video' })
    }
  },

  onShare: function () {
    wx.showToast({ title: '分享功能开发中', icon: 'none' })
  },

  goToProduct: function (e) {
    const id = e.currentTarget.dataset.id
    if (!id) {
      wx.showToast({ title: '商品信息错误', icon: 'none' })
      return
    }
    wx.navigateTo({ url: '/pages/product/product?id=' + id })
  }
})
