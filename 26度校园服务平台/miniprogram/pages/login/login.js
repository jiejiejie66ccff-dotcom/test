const { request } = require('../../utils/request.js')

Page({
  data: {
    username: '',
    password: ''
  },

  onUsernameInput: function (e) {
    this.setData({ username: e.detail.value })
  },

  onPasswordInput: function (e) {
    this.setData({ password: e.detail.value })
  },

  login: function () {
    if (!this.data.username || !this.data.password) {
      wx.showToast({
        title: '请填写用户名和密码',
        icon: 'none'
      })
      return
    }

    request({
      url: '/user/login',
      method: 'POST',
      data: {
        username: this.data.username,
        password: this.data.password
      }
    }).then(res => {
      console.log('=== 登录成功 ===', JSON.stringify(res))
      const app = getApp()
      app.login(res)

      wx.showToast({
        title: '登录成功',
        icon: 'success'
      })

      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    }).catch(err => {
      console.log('=== 登录失败 ===', JSON.stringify(err))
      wx.showToast({
        title: err?.message || err?.msg || '用户名或密码错误',
        icon: 'none',
        duration: 3000
      })
    })
  },

  goToRegister: function () {
    wx.navigateTo({
      url: '/pages/register/register'
    })
  },

  goBack: function () {
    wx.navigateBack({
      delta: 1
    })
  }
})
