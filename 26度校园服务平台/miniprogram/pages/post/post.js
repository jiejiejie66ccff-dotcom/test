const app = getApp()
const { request } = require('../../utils/request.js')

Page({
    data: {
        categories: [
            { id: 5, name: '校园公告' },
            { id: 6, name: '二手交易' },
            { id: 7, name: '失物招领' },
            { id: 8, name: '兼职招聘' },
            { id: 9, name: '其他' }
        ],
        selectedCategory: {},
        title: '',
        content: '',
        contact: '',
        imageList: [] // 存储 wx.chooseMedia 返回的临时路径
    },

    onCategoryChange: function (e) {
        const index = e.detail.value
        this.setData({ selectedCategory: this.data.categories[index] })
    },

    onTitleInput: function (e) {
        this.setData({ title: e.detail.value })
    },

    onContentInput: function (e) {
        this.setData({ content: e.detail.value })
    },

    onContactInput: function (e) {
        this.setData({ contact: e.detail.value })
    },

    chooseImage: function () {
        const remaining = 9 - this.data.imageList.length
        if (remaining <= 0) {
            wx.showToast({ title: '最多上传9张图片', icon: 'none' })
            return
        }
        wx.chooseMedia({
            count: remaining,
            mediaType: ['image'],
            sourceType: ['album', 'camera'],
            success: (res) => {
                const newImages = res.tempFiles.map(f => f.tempFilePath)
                this.setData({
                    imageList: [...this.data.imageList, ...newImages]
                })
            }
        })
    },

    removeImage: function (e) {
        const index = e.currentTarget.dataset.index
        const list = this.data.imageList
        list.splice(index, 1)
        this.setData({ imageList: list })
    },

    goBack: function () {
        wx.navigateBack()
    },

    submitPost: function () {
        if (!this.data.selectedCategory.id) {
            wx.showToast({ title: '请选择分类', icon: 'none' })
            return
        }
        if (!this.data.title) {
            wx.showToast({ title: '请输入标题', icon: 'none' })
            return
        }
        if (!this.data.content) {
            wx.showToast({ title: '请输入内容', icon: 'none' })
            return
        }

        wx.showLoading({ title: '发布中...' })

        // 有图片则先上传
        const images = this.data.imageList
        const uploadPromise = images.length > 0 ? this._uploadImages(images) : Promise.resolve([])

        uploadPromise
            .then(uploadedUrls => {
                const imageUrl = uploadedUrls.length > 0 ? uploadedUrls[0] : ''
                const postData = {
                    userId: app.globalData.userInfo ? app.globalData.userInfo.id : 0,
                    title: this.data.title,
                    content: this.data.content,
                    categoryId: this.data.selectedCategory.id,
                    categoryName: this.data.selectedCategory.name,
                    userName: app.globalData.userInfo ? (app.globalData.userInfo.nickname || app.globalData.userInfo.username) : '匿名',
                    imageUrl: imageUrl
                }

                // 调后端创建帖子
                return request({
                    url: '/post',
                    method: 'POST',
                    data: postData
                }).then(serverPost => {
                    wx.hideLoading()
                    return serverPost && serverPost.id ? serverPost.id : null
                }).catch(() => {
                    wx.hideLoading()
                    // 后端不可用，本地入审核队列
                    const localPost = {
                        id: Date.now(),
                        ...postData,
                        viewCount: 0, likeCount: 0, commentCount: 0,
                        createdAt: new Date().toISOString(),
                        createTime: new Date().toLocaleString()
                    }
                    this._saveLocal(localPost)
                    return null
                })
            })
            .catch(() => {
                wx.hideLoading()
                // 图片上传失败，直接本地提交
                const localPost = {
                    id: Date.now(),
                    userId: app.globalData.userInfo ? app.globalData.userInfo.id : 0,
                    title: this.data.title,
                    content: this.data.content,
                    categoryId: this.data.selectedCategory.id,
                    categoryName: this.data.selectedCategory.name,
                    userName: app.globalData.userInfo ? (app.globalData.userInfo.nickname || app.globalData.userInfo.username) : '匿名',
                    imageUrl: images.length > 0 ? images[0] : '',
                    viewCount: 0, likeCount: 0, commentCount: 0,
                    createdAt: new Date().toISOString(),
                    createTime: new Date().toLocaleString()
                }
                this._saveLocal(localPost)
            })
    },

    // 批量上传图片，返回 URL 数组
    _uploadImages: function (imagePaths) {
        const baseUrl = app.globalData.baseUrl
        const uploadOne = (filePath) => {
            return new Promise((resolve, reject) => {
                wx.uploadFile({
                    url: `${baseUrl}/upload/image`,
                    filePath: filePath,
                    name: 'file',
                    success: (res) => {
                        try {
                            const data = JSON.parse(res.data)
                            if (data && data.code === 200) {
                                resolve(data.data || data.url || filePath)
                            } else {
                                reject(data)
                            }
                        } catch (e) { reject(e) }
                    },
                    fail: (err) => reject(err)
                })
            })
        }
        // 并发上传
        return Promise.allSettled
            ? Promise.allSettled(imagePaths.map(uploadOne))
                .then(results => results.filter(r => r.status === 'fulfilled').map(r => r.value))
            : Promise.all(imagePaths.map(p => uploadOne(p).catch(() => p)))
    },

    _saveLocal: function (post) {
        const queue = wx.getStorageSync('postAuditQueue') || []
        queue.unshift(post)
        wx.setStorageSync('postAuditQueue', queue)
        wx.showToast({ title: '已提交审核，请等待管理员审核', icon: 'success' })
        setTimeout(() => { wx.navigateBack() }, 1500)
    },

    onPullDownRefresh: function () {
        wx.stopPullDownRefresh()
    }
})
