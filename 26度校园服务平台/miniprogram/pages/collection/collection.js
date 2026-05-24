const app = getApp()
const { request } = require('../../utils/request.js')

Page({
  data: {
    activeTab: 'post',
    tabs: [
      { id: 'post', name: '帖子收藏' },
      { id: 'video', name: '视频收藏' },
      { id: 'product', name: '商品收藏' }
    ],
    postCollections: [],
    videoCollections: [],
    productCollections: []
  },

  onLoad: function () {
    this.loadCollections()
  },

  onShow: function () {
    this.loadCollections()
  },

  switchTab: function (e) {
    const tab = e.currentTarget.dataset.tab
    this.setData({ activeTab: tab })
  },

  loadCollections: function () {
    this._loadType('post')
    this._loadType('video')
    this._loadType('product')
  },

  _loadType: function (type) {
    if (!app.globalData.userInfo) {
      const key = type + 'Collections'
      this.setData({ [key]: [] })
      return
    }
    const userId = app.globalData.userInfo.id
    const key = type + 'Collections'

    // 先显示本地缓存
    const localKey = `${type}_collections_${userId}`
    const local = wx.getStorageSync(localKey) || []
    this.setData({ [key]: local })

    // 再从后端加载
    request({ url: `/${type}/collections?userId=${userId}` })
      .then(res => {
        const list = Array.isArray(res) ? res : (res.content || [])
        if (list.length > 0) {
          this.setData({ [key]: list })
          wx.setStorageSync(localKey, list)
        }
      })
      .catch(() => {})
  },

  goBack: function () {
    wx.navigateBack()
  },

  goToDetail: function (e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/detail/detail?id=${id}` })
  },

  goToVideo: function () {
    wx.switchTab({ url: '/pages/scanner/scanner' })
  },

  goToProduct: function (e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/product/product?id=${id}` })
  },

  removePostCollection: function (e) {
    const id = e.currentTarget.dataset.id
    this._removeCollection('post', id)
  },

  removeVideoCollection: function (e) {
    const id = e.currentTarget.dataset.id
    this._removeCollection('video', id)
  },

  removeProductCollection: function (e) {
    const id = e.currentTarget.dataset.id
    this._removeCollection('product', id)
  },

  _removeCollection: function (type, id) {
    wx.showModal({
      title: '提示',
      content: '确定要取消收藏吗？',
      success: (res) => {
        if (!res.confirm) return

        const userId = app.globalData.userInfo.id
        request({
          url: `/${type}/${id}/collect?userId=${userId}`,
          method: 'DELETE'
        })
          .then(() => {
            wx.showToast({ title: '已取消收藏', icon: 'success' })
            this._loadType(type)
          })
          .catch(() => {
            // 本地回退
            const localKey = `${type}_collections_${userId}`
            let collections = wx.getStorageSync(localKey) || []
            if (type === 'video') {
              collections = collections.filter(vid => vid !== id)
            } else {
              collections = collections.filter(p => p.id !== id)
            }
            wx.setStorageSync(localKey, collections)
            wx.showToast({ title: '已取消收藏', icon: 'success' })
            this._loadType(type)
          })
      }
    })
  },

  onPullDownRefresh: function () {
    this.loadCollections()
    wx.stopPullDownRefresh()
  }
})
