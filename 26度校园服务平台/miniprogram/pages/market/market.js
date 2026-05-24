const app = getApp()
const { getImageUrl, request } = require('../../utils/request.js')

Page({
  data: {
    activeTab: 'notice',
    tabs: [
      { id: 'notice', name: '校园公告', icon: '📢' },
      { id: 'secondhand', name: '二手交易', icon: '💼' },
      { id: 'lost', name: '失物招领', icon: '🔍' },
      { id: 'job', name: '兼职招聘', icon: '💼' }
    ],
    posts: [],
    localPosts: {
      notice: [
        { id: 1, title: '图书馆暑期开放通知', content: '各位同学：图书馆暑期开放时间调整为8:00-20:00，请合理安排借阅时间。', imageUrl: '/static/uploads/post/1.jpg', userName: '图书馆', viewCount: 1256, likeCount: 89, commentCount: 23 },
        { id: 2, title: '期末考试安排', content: '期末考试将于6月20日-6月30日进行，请携带学生证，提前30分钟入场。', imageUrl: '/static/uploads/post/2.jpg', userName: '教务处', viewCount: 2345, likeCount: 156, commentCount: 45 }
      ],
      secondhand: [
        { id: 3, title: '出闲置笔记本电脑', content: '本人因毕业，出一台MacBook Pro 2020，配置i5/8G/512G，9成新，价格5000元，有意者私信联系！', imageUrl: '/static/uploads/post/3.jpg', userName: '毕业生小王', viewCount: 890, likeCount: 45, commentCount: 12 },
        { id: 4, title: '出售自行车', content: '出一辆捷安特自行车，骑了一年，车况良好，适合校园通勤，价格300元，有意者联系。', imageUrl: '/static/uploads/post/4.jpg', userName: '小明同学', viewCount: 456, likeCount: 23, commentCount: 8 }
      ],
      lost: [
        { id: 5, title: '寻物启事：校园卡', content: '今天下午在图书馆三楼遗失校园卡一张，姓名：张三，学号：2021001，联系电话：13800138000，非常感谢！', imageUrl: '/static/uploads/post/5.jpg', userName: '张三', viewCount: 321, likeCount: 12, commentCount: 5 },
        { id: 6, title: '捡到钱包一个', content: '今天在食堂捡到黑色钱包一个，内有身份证和若干现金，请失主联系：13900139000，地点：学生活动中心101室。', imageUrl: '/static/uploads/post/6.jpg', userName: '志愿者小李', viewCount: 189, likeCount: 8, commentCount: 3 }
      ],
      job: [
        { id: 7, title: '图书馆招暑期兼职', content: '图书馆暑期招聘兼职学生若干名，岗位：图书整理员，时间：7月-8月，待遇：15元/小时，要求：责任心强，会使用电脑。', imageUrl: '/static/uploads/post/7.jpg', userName: '图书馆', viewCount: 567, likeCount: 34, commentCount: 15 },
        { id: 8, title: '咖啡店招周末兼职', content: '学校门口咖啡店招周末兼职，岗位：服务员，时间：周六周日9:00-18:00，待遇：18元/小时+提成。', imageUrl: '/static/uploads/post/8.jpg', userName: '咖啡店', viewCount: 432, likeCount: 28, commentCount: 12 }
      ]
    }
  },

  onLoad: function () {
    const app = getApp()
    this.setData({ statusBarHeight: app.globalData.statusBarHeight })
    // 先加载本地数据
    this.setData({ posts: this.data.localPosts['notice'] || [] })
    // 再尝试后端同步
    this.loadPosts('notice')
  },

  onShow: function () {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ currentIndex: 3 })
    }
  },

  loadPosts: function (tabId) {
    const categoryIdMap = {
      notice: 5,
      secondhand: 6,
      lost: 7,
      job: 8
    }

    request({ url: `/post/category/${categoryIdMap[tabId]}` }).then(res => {
      if (Array.isArray(res) && res.length > 0) {
        const posts = res.map(post => ({
          ...post,
          imageUrl: getImageUrl(post.imageUrl)
        }))
        this.setData({ posts })
      } else {
        this.setData({ posts: this.data.localPosts[tabId] || [] })
      }
    }).catch(() => {
      this.setData({ posts: this.data.localPosts[tabId] || [] })
    })
  },

  switchTab: function (e) {
    const tabId = e.currentTarget.dataset.tab
    this.setData({ activeTab: tabId })
    // 先显示本地数据
    this.setData({ posts: this.data.localPosts[tabId] || [] })
    // 再尝试后端同步
    this.loadPosts(tabId)
  },

  goToDetail: function (e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/detail/detail?id=${id}`
    })
  },

  goToPost: function () {
    if (!app.globalData.userInfo) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      setTimeout(() => {
        wx.navigateTo({ url: '/pages/login/login' })
      }, 1000)
      return
    }
    wx.navigateTo({ url: '/pages/post/post' })
  },

  onPullDownRefresh: function () {
    this.loadPosts(this.data.activeTab)
    wx.stopPullDownRefresh()
  },

  onImgError: function (e) {
    const index = e.currentTarget.dataset.index
    const key = `posts[${index}].imageUrl`
    this.setData({ [key]: '' })
  }
})
