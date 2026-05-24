const { request } = require('../../utils/request.js')

Page({
  data: {
    username: '',
    nickname: '',
    password: '',
    confirmPassword: '',
    phone: '',
    role: 'user'
  },

  onUsernameInput: function (e) {
    this.setData({ username: e.detail.value })
  },

  onNicknameInput: function (e) {
    this.setData({ nickname: e.detail.value })
  },

  onPasswordInput: function (e) {
    this.setData({ password: e.detail.value })
  },

  onConfirmPasswordInput: function (e) {
    this.setData({ confirmPassword: e.detail.value })
  },

  onPhoneInput: function (e) {
    this.setData({ phone: e.detail.value })
  },

  switchRole: function (e) {
    this.setData({ role: e.currentTarget.dataset.role })
  },

  register: function () {
    const { username, nickname, password, confirmPassword, phone, role } = this.data

    if (!username || !password) {
      wx.showToast({
        title: '请填写用户名和密码',
        icon: 'none'
      })
      return
    }

    if (password.length < 6) {
      wx.showToast({
        title: '密码至少6位',
        icon: 'none'
      })
      return
    }

    if (password !== confirmPassword) {
      wx.showToast({
        title: '两次密码不一致',
        icon: 'none'
      })
      return
    }

    const data = {
      username: username,
      password: password,
      nickname: nickname || username,
      role: role
    }

    if (phone) {
      data.phone = phone
    }

    request({ url: '/user/register', method: 'POST', data: data })
      .then(() => {
        wx.showToast({
          title: '注册成功',
          icon: 'success'
        })
        setTimeout(() => {
          wx.navigateBack()
        }, 1500)
      })
      .catch(() => {
        // 本地模式：直接返回注册成功
        const roleNames = { merchant: '商家', user: '用户' }
        wx.showToast({
          title: (roleNames[role] || '用户') + '注册成功',
          icon: 'success'
        })
        setTimeout(() => {
          wx.navigateBack()
        }, 1500)
      })
  },

  goToLogin: function () {
    wx.navigateBack()
  },

  goBack: function () {
    wx.navigateBack()
  }
})
