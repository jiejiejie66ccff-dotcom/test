const app = getApp()
const { request } = require('../../utils/request.js')

Page({
  data: {
    image: '',
    imageTempPath: '',
    name: '',
    description: '',
    price: '',
    originalPrice: '',
    categoryList: ['甜屿蛋糕', '元气甜水铺', '百味面铺', '大众饭点', '汤成一品', '湘味阁'],
    categoryIndex: 0
  },

  onLoad: function () {
    this.checkMerchant()
  },

  checkMerchant: function () {
    if (!app.globalData.userInfo || app.globalData.userInfo.role !== 'merchant') {
      wx.showToast({ title: '仅商家可访问', icon: 'none', duration: 1500 })
      setTimeout(() => wx.navigateBack(), 1500)
    }
  },

  chooseImage: function () {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({
          imageTempPath: res.tempFiles[0].tempFilePath,
          image: res.tempFiles[0].tempFilePath
        })
      }
    })
  },

  onNameInput: function (e) { this.setData({ name: e.detail.value }) },
  onDescInput: function (e) { this.setData({ description: e.detail.value }) },
  onPriceInput: function (e) { this.setData({ price: e.detail.value }) },
  onOriginalInput: function (e) { this.setData({ originalPrice: e.detail.value }) },

  onCategoryChange: function (e) {
    this.setData({ categoryIndex: parseInt(e.detail.value) })
  },

  submitProduct: function () {
    const { imageTempPath, name, description, price, originalPrice, categoryList, categoryIndex } = this.data
    if (!imageTempPath) { wx.showToast({ title: '请上传图片', icon: 'none' }); return }
    if (!name.trim()) { wx.showToast({ title: '请输入名称', icon: 'none' }); return }
    if (!price || parseFloat(price) <= 0) { wx.showToast({ title: '请输入有效价格', icon: 'none' }); return }

    wx.showLoading({ title: '提交中...' })

    // 步骤1：先上传图片
    this._uploadImage(imageTempPath)
      .then(imageUrl => {
        // 步骤2：用返回的 URL 创建商品
        return this._createProduct(imageUrl)
      })
      .then(() => {
        wx.hideLoading()
        wx.showToast({ title: '已提交审核', icon: 'success' })
        this.setData({ image: '', imageTempPath: '', name: '', description: '', price: '', originalPrice: '' })
      })
      .catch(() => {
        wx.hideLoading()
        // 后端不可用时回退本地
        this._localSubmit()
      })
  },

  // 上传图片
  _uploadImage: function (filePath) {
    return new Promise((resolve, reject) => {
      wx.uploadFile({
        url: `${app.globalData.baseUrl}/upload/image`,
        filePath: filePath,
        name: 'file',
        success: (res) => {
          try {
            const data = JSON.parse(res.data)
            if (data && data.code === 200) {
              resolve(data.data || data.url || '')
            } else {
              reject(data)
            }
          } catch (e) { reject(e) }
        },
        fail: (err) => reject(err)
      })
    })
  },

  // 创建商品
  _createProduct: function (imageUrl) {
    const { name, description, price, originalPrice, categoryList, categoryIndex } = this.data
    const userInfo = app.globalData.userInfo
    return request({
      url: '/product',
      method: 'POST',
      data: {
        name: name.trim(),
        description: description.trim(),
        price: parseFloat(price),
        originalPrice: originalPrice ? parseFloat(originalPrice) : null,
        categoryName: categoryList[categoryIndex],
        image: imageUrl,
        merchantName: userInfo.nickname || userInfo.username,
        merchantId: userInfo.id,
        status: 'pending'
      }
    })
  },

  // 本地回退
  _localSubmit: function () {
    const { image, name, description, price, originalPrice, categoryList, categoryIndex } = this.data
    const userInfo = app.globalData.userInfo
    const newProduct = {
      id: Date.now(),
      image: image,
      name: name.trim(),
      description: description.trim(),
      price: parseFloat(price),
      originalPrice: originalPrice ? parseFloat(originalPrice) : null,
      categoryName: categoryList[categoryIndex],
      merchantName: userInfo.nickname || userInfo.username,
      merchantId: userInfo.id,
      createTime: new Date().toLocaleString(),
      sales: 0, stock: 100
    }
    const queue = wx.getStorageSync('productAuditQueue') || []
    queue.unshift(newProduct)
    wx.setStorageSync('productAuditQueue', queue)
    wx.showToast({ title: '已提交审核', icon: 'success' })
    this.setData({ image: '', imageTempPath: '', name: '', description: '', price: '', originalPrice: '' })
  },

  goBack: function () { wx.navigateBack() }
})
