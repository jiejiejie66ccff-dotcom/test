Component({
  data: {
    currentIndex: 0,
    list: [
      { pagePath: '/pages/index/index', text: '首页', icon: '🏠', badge: 0 },
      { pagePath: '/pages/category/category', text: '点餐', icon: '📚', badge: 0 },
      { pagePath: '/pages/scanner/scanner', text: '刷视频', icon: '🎬', badge: 0 },
      { pagePath: '/pages/market/market', text: '校园集市', icon: '🏪', badge: 0 },
      { pagePath: '/pages/mine/mine', text: '我的', icon: '👤', badge: 0 }
    ]
  },

  methods: {
    switchTab(e) {
      const path = e.currentTarget.dataset.path
      const index = this.data.list.findIndex(item => item.pagePath === path)
      this.setData({ currentIndex: index })
      wx.switchTab({ url: path })
    }
  }
})

