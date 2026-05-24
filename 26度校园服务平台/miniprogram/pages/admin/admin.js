const app = getApp()
const { request } = require('../../utils/request.js')

Page({
  data: {
    currentTab: 'post',
    postQueue: [],
    productQueue: [],
    users: [],
    userKeyword: '',
    userFilterRole: '',
    userLoading: false,
    statusBarHeight: 0
  },

  onLoad: function () {
    this.setData({ statusBarHeight: app.globalData.statusBarHeight })
    this.checkAdmin()
    this.loadQueues()
  },

  onShow: function () {
    this.checkAdmin()
    this.loadQueues()
    if (this.data.currentTab === 'user') {
      this.loadUsers()
    }
  },

  checkAdmin: function () {
    if (!app.globalData.userInfo || app.globalData.userInfo.role !== 'admin') {
      wx.showToast({ title: '无权限访问', icon: 'none', duration: 1500 })
      setTimeout(() => wx.navigateBack(), 1500)
    }
  },

  loadQueues: function () {
    // 优先从后端加载
    this._loadPendings('post')
    this._loadPendings('product')
  },

  _loadPendings: function (type) {
    request({ url: `/${type}/pending` })
      .then(res => {
        const list = Array.isArray(res) ? res : (res.content || [])
        if (type === 'post') this.setData({ postQueue: list })
        else this.setData({ productQueue: list })
      })
      .catch(() => {
        // 后端不可用时回退本地
        if (type === 'post') {
          this.setData({ postQueue: wx.getStorageSync('postAuditQueue') || [] })
        } else {
          this.setData({ productQueue: wx.getStorageSync('productAuditQueue') || [] })
        }
      })
  },

  switchTab: function (e) {
    const tab = e.currentTarget.dataset.tab
    this.setData({ currentTab: tab })
    if (tab === 'user') {
      this.loadUsers()
    }
  },

  approve: function (e) {
    const id = e.currentTarget.dataset.id
    const type = e.currentTarget.dataset.type

    request({
      url: `/${type}/${id}/audit?status=1`,
      method: 'PUT'
    })
      .then(() => {
        wx.showToast({ title: '审核通过', icon: 'success' })
        this._loadPendings(type)
      })
      .catch(() => {
        this._localApprove(id, type)
      })
  },

  _localApprove: function (id, type) {
    if (type === 'post') {
      const postQueue = this.data.postQueue
      const itemIndex = postQueue.findIndex(p => p.id === id)
      if (itemIndex === -1) return
      const approved = wx.getStorageSync('approvedPosts') || []
      approved.unshift(postQueue[itemIndex])
      wx.setStorageSync('approvedPosts', approved)
      postQueue.splice(itemIndex, 1)
      wx.setStorageSync('postAuditQueue', postQueue)
      this.setData({ postQueue })
    } else {
      const productQueue = this.data.productQueue
      const itemIndex = productQueue.findIndex(p => p.id === id)
      if (itemIndex === -1) return
      const approved = wx.getStorageSync('approvedProducts') || []
      approved.unshift(productQueue[itemIndex])
      wx.setStorageSync('approvedProducts', approved)
      productQueue.splice(itemIndex, 1)
      wx.setStorageSync('productAuditQueue', productQueue)
      this.setData({ productQueue })
    }
    wx.showToast({ title: '审核通过', icon: 'success' })
  },

  reject: function (e) {
    const id = e.currentTarget.dataset.id
    const type = e.currentTarget.dataset.type

    wx.showModal({
      title: '拒绝审核',
      content: '确定要拒绝该内容吗？',
      success: (res) => {
        if (!res.confirm) return

        request({
          url: `/${type}/${id}/audit?status=-1`,
          method: 'PUT'
        })
          .then(() => {
            wx.showToast({ title: '已拒绝', icon: 'none' })
            this._loadPendings(type)
          })
          .catch(() => {
            if (type === 'post') {
              const postQueue = this.data.postQueue.filter(p => p.id !== id)
              wx.setStorageSync('postAuditQueue', postQueue)
              this.setData({ postQueue })
            } else {
              const productQueue = this.data.productQueue.filter(p => p.id !== id)
              wx.setStorageSync('productAuditQueue', productQueue)
              this.setData({ productQueue })
            }
            wx.showToast({ title: '已拒绝', icon: 'none' })
          })
      }
    })
  },

  goBack: function () {
    wx.navigateBack()
  },

  // =================== 账号管理 ===================
  loadUsers: function () {
    this.setData({ userLoading: true })
    let params = ''
    if (this.data.userKeyword) params += '&keyword=' + encodeURIComponent(this.data.userKeyword)
    if (this.data.userFilterRole) params += '&role=' + this.data.userFilterRole
    if (params) params = '?' + params.substring(1)

    request({ url: '/user' + params })
      .then(res => {
        let list = Array.isArray(res) ? res : (res.content || [])
        list = list.map(u => ({
          ...u,
          createdAt: u.createdAt ? u.createdAt.substring(0, 10) : '未知'
        }))
        this.setData({ users: list, userLoading: false })
        // 缓存到本地，后端不可用时做兜底
        wx.setStorageSync('admin_users_cache', list)
      })
      .catch(() => {
        // 后端不可用时，尝试使用本地缓存
        const cached = wx.getStorageSync('admin_users_cache')
        if (cached && cached.length > 0) {
          this.setData({ users: cached, userLoading: false })
          wx.showToast({ title: '已加载本地缓存', icon: 'none' })
        } else {
          this.setData({ users: [], userLoading: false })
          wx.showToast({ title: '加载失败', icon: 'none' })
        }
      })
  },

  onUserSearchInput: function (e) {
    this.setData({ userKeyword: e.detail.value })
  },

  onUserSearch: function () {
    this.loadUsers()
  },

  onUserFilter: function (e) {
    this.setData({ userFilterRole: e.currentTarget.dataset.role }, () => {
      this.loadUsers()
    })
  },

  onChangeRole: function (e) {
    const id = e.currentTarget.dataset.id
    const currentRole = e.currentTarget.dataset.role
    const roleOptions = ['user', 'merchant', 'admin']
    const roleLabels = ['普通用户', '商家', '管理员']

    const items = roleOptions.map((role, idx) => {
      const label = roleLabels[idx]
      return role === currentRole ? label + ' (当前)' : label
    })

    wx.showActionSheet({
      itemList: items,
      success: (res) => {
        const newRole = roleOptions[res.tapIndex]
        if (newRole === currentRole) return

        request({
          url: `/user/${id}/role`,
          method: 'PUT',
          data: { role: newRole }
        })
          .then(() => {
            wx.showToast({ title: '角色已更新', icon: 'success' })
            this.loadUsers()
          })
          .catch(() => {
            wx.showToast({ title: '操作失败', icon: 'none' })
          })
      }
    })
  },

  onDeleteUser: function (e) {
    const id = e.currentTarget.dataset.id
    const username = e.currentTarget.dataset.username

    wx.showModal({
      title: '删除用户',
      content: '确定要删除用户 @' + username + ' 吗？此操作不可撤销。',
      confirmColor: '#ff4757',
      success: (res) => {
        if (!res.confirm) return

        request({
          url: `/user/${id}`,
          method: 'DELETE'
        })
          .then(() => {
            wx.showToast({ title: '已删除', icon: 'success' })
            this.loadUsers()
          })
          .catch(() => {
            wx.showToast({ title: '删除失败', icon: 'none' })
          })
      }
    })
  }
})
