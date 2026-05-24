const app = getApp()
const { request } = require('../../utils/request.js')

Page({
  data: {
    userInfo: null,
    firstChar: '?',
    statusBarHeight: 0
  },

  onShow: function () {
    const app = getApp()
    this.setData({ statusBarHeight: app.globalData.statusBarHeight })
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ currentIndex: 4 })
    }
    this.updateUserInfo()
  },

  updateUserInfo: function () {
    let userInfo = app.globalData.userInfo
    const name = userInfo ? (userInfo.nickname || userInfo.username || '?') : '?'
    // 从本地缓存恢复头像
    if (userInfo && userInfo.id) {
      const cachedAvatar = wx.getStorageSync('userAvatar_' + userInfo.id)
      if (cachedAvatar) {
        userInfo = { ...userInfo, avatar: cachedAvatar }
        app.globalData.userInfo = userInfo
      }
    }
    this.setData({
      userInfo: userInfo,
      firstChar: name.charAt(0)
    })
  },

  chooseAvatar: function () {
    if (!app.globalData.userInfo) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      return
    }
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePath = res.tempFiles[0].tempFilePath
        const userInfo = app.globalData.userInfo
        const updated = { ...userInfo, avatar: tempFilePath }
        app.globalData.userInfo = updated
        wx.setStorageSync('userAvatar_' + userInfo.id, tempFilePath)
        this.setData({ userInfo: updated })

        // 上传到后端
        wx.uploadFile({
          url: `${app.globalData.baseUrl}/upload/image`,
          filePath: tempFilePath,
          name: 'file',
          success: (uploadRes) => {
            try {
              const data = JSON.parse(uploadRes.data)
              if (data && data.code === 200) {
                const avatarUrl = data.data || data.url || ''
                // 更新用户资料
                request({
                  url: `/user/${userInfo.id}`,
                  method: 'PUT',
                  data: { avatar: avatarUrl }
                }).catch(() => {})
              }
            } catch (e) {}
          }
        })
        wx.showToast({ title: '头像更新成功', icon: 'success' })
      },
      fail: () => {
        wx.showToast({ title: '取消选择', icon: 'none' })
      }
    })
  },

  goToLogin: function () {
    wx.navigateTo({
      url: '/pages/login/login'
    })
  },

  goToOrders: function (e) {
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
    const status = e.currentTarget.dataset.status || 0
    wx.navigateTo({
      url: `/pages/order-list/order-list?status=${status}`
    })
  },

  goToCollections: function () {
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
    wx.navigateTo({
      url: '/pages/collection/collection'
    })
  },

  goToMap: function () {
    wx.navigateTo({
      url: '/pages/map/map'
    })
  },

  goToPost: function () {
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
    wx.navigateTo({
      url: '/pages/post/post'
    })
  },

  goToCart: function () {
    wx.navigateTo({
      url: '/pages/cart/cart'
    })
  },

  goToAdmin: function () {
    if (!app.globalData.userInfo || app.globalData.userInfo.role !== 'admin') {
      wx.showToast({ title: '无权限访问', icon: 'none' })
      return
    }
    wx.navigateTo({
      url: '/pages/admin/admin'
    })
  },

  goToMerchantProduct: function () {
    if (!app.globalData.userInfo || app.globalData.userInfo.role !== 'merchant') {
      wx.showToast({ title: '无权限访问', icon: 'none' })
      return
    }
    wx.navigateTo({
      url: '/pages/merchant-product/merchant-product'
    })
  },

  showAbout: function () {
    wx.showModal({
      title: '关于我们',
      content: '26度校园生活平台\n版本：1.0.0\n这是一个校园生活服务移动应用，提供商品浏览、校园动态、二手交易、失物招领等功能。\n开发者：陈钰添\n管理员：叶宇成、侍衡、钟伟洪\n',
      showCancel: false
    })
  },

  logout: function () {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          app.logout()
          this.setData({
            userInfo: null
          })
          wx.showToast({
            title: '已退出登录',
            icon: 'success'
          })
        }
      }
    })
  },

  onPullDownRefresh: function () {
    this.updateUserInfo()
    wx.stopPullDownRefresh()
  }
})
