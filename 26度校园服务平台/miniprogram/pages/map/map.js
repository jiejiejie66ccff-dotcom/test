// 默认坐标（第一食堂）
const DEFAULT_LATITUDE = 23.5315
const DEFAULT_LONGITUDE = 113.6655

// 腾讯地图 WebService API Key
// 申请地址：https://lbs.qq.com/dev/console/application/mine
// 申请后替换下方内容，并在小程序后台「开发管理-开发设置-服务器域名」中添加 https://apis.map.qq.com
const TENCENT_MAP_KEY = 'IUVBZ-OF63I-U4QGP-ULRVP-LBWAJ-6LFTK'

// 校内地点数据
let ALL_MARKERS = [
  { id: 2, latitude: 23.5315, longitude: 113.6655, name: '第一食堂', desc: '学生第一食堂，提供各种美食', type: 'canteen' },
  { id: 3, latitude: 23.5345, longitude: 113.6685, name: '第二食堂', desc: '风味小吃，特色美食', type: 'canteen' },
  { id: 4, latitude: 23.5350, longitude: 113.6660, name: '教学楼A栋', desc: '主要教学楼，多专业上课地点', type: 'teach' },
  { id: 5, latitude: 23.5320, longitude: 113.6680, name: '教学楼B栋', desc: '实验教学楼', type: 'teach' },
  { id: 6, latitude: 23.5305, longitude: 113.6665, name: '学生宿舍1区', desc: '学生宿舍1-6栋', type: 'dorm' },
  { id: 7, latitude: 23.5295, longitude: 113.6680, name: '学生宿舍2区', desc: '学生宿舍7-12栋', type: 'dorm' },
  { id: 8, latitude: 23.5340, longitude: 113.6650, name: '体育馆', desc: '室内体育馆，可进行多种运动', type: 'sport' },
  { id: 9, latitude: 23.5310, longitude: 113.6690, name: '行政楼', desc: '学校行政办公大楼', type: 'admin' },
  { id: 10, latitude: 23.5355, longitude: 113.6675, name: '创业园', desc: '大学生创业孵化基地', type: 'other' }
]

Page({
  data: {
    latitude: DEFAULT_LATITUDE,
    longitude: DEFAULT_LONGITUDE,
    markers: [],
    polyline: [],
    currentTab: 'all',
    selectedMarker: {
      id: 2,
      name: '第一食堂',
      desc: '学生第一食堂，提供各种美食',
      distance: 0
    },
    searchKeyword: '',
    searchResults: [],
    showSearch: false,
    showAddModal: false,
    newLocationName: '',
    newLocationDesc: '',
    newLocationType: 'canteen',
    locationTypes: [
      { value: 'canteen', label: '🍽️ 食堂' },
      { value: 'dorm', label: '🏠 宿舍' },
      { value: 'teach', label: '🏫 教学楼' }
    ],
    newLocationTypeIndex: 0,
    userLocation: null,
    statusBarHeight: 0
  },

  onLoad: function () {
    const app = getApp()
    this.setData({ statusBarHeight: app.globalData.statusBarHeight })
    this.setData({ markers: this.formatMarkers(ALL_MARKERS) })
    this.getUserLocation()
  },

  formatMarkers: function (markers) {
    if (!markers || !markers.length) return []
    const list = markers.map(marker => ({
      id: marker.id,
      latitude: marker.latitude,
      longitude: marker.longitude,
      width: 30,
      height: 30,
      callout: {
        content: marker.name,
        fontSize: 14,
        borderRadius: 4,
        bgColor: '#fff',
        padding: 8
      }
    }))
    return list
  },

  getUserLocation: function () {
    wx.getLocation({
      type: 'gcj02',
      success: (res) => {
        const userLoc = { latitude: res.latitude, longitude: res.longitude }
        const userMarker = {
          id: 999,
          latitude: res.latitude,
          longitude: res.longitude,
          width: 36,
          height: 36,
          title: '我的位置',
          callout: {
            content: '我的位置',
            fontSize: 12,
            borderRadius: 4,
            bgColor: '#1890ff',
            color: '#fff',
            padding: 6,
            display: 'ALWAYS'
          }
        }
        const currentMarkers = this.data.markers.filter(m => m.id !== 999)
        this.setData({
          userLocation: userLoc,
          latitude: res.latitude,
          longitude: res.longitude,
          markers: [...currentMarkers, userMarker]
        })
        wx.showToast({ title: '定位成功', icon: 'success', duration: 1000 })
      },
      fail: () => {
        wx.showToast({ title: '定位失败，使用默认位置', icon: 'none', duration: 2000 })
      }
    })
  },

  goBack: function () {
    wx.navigateBack()
  },

  onMapTap: function (e) {
    const lat = e.detail.latitude
    const lng = e.detail.longitude

    const tempMarker = {
      id: 998,
      latitude: lat,
      longitude: lng,
      width: 36,
      height: 36,
      title: '点击取消',
      callout: {
        content: '点击取消',
        fontSize: 12,
        borderRadius: 4,
        bgColor: '#ff4757',
        color: '#fff',
        padding: 6,
        display: 'ALWAYS'
      }
    }

    const currentMarkers = this.data.markers.filter(m => m.id !== 998)
    this.setData({
      markers: [...currentMarkers, tempMarker],
      latitude: lat,
      longitude: lng,
      selectedMarker: {
        id: 998,
        name: '选中的位置',
        desc: `纬度 ${lat.toFixed(5)}，经度 ${lng.toFixed(5)}`,
        latitude: lat,
        longitude: lng,
        distance: this.data.userLocation ? this.calculateDistance({ latitude: lat, longitude: lng }) : 0
      }
    })
  },

  onMarkerTap: function (e) {
    const markerId = e.detail.markerId
    if (markerId === 999) return
    // 点击临时标记：取消定点
    if (markerId === 998) {
      const currentMarkers = this.data.markers.filter(m => m.id !== 998)
      this.setData({
        markers: currentMarkers,
        selectedMarker: { id: 0, name: '', desc: '', distance: 0 }
      })
      return
    }
    const marker = ALL_MARKERS.find(m => m.id === markerId)
    if (marker) {
      const distance = this.calculateDistance(marker)
      const selected = { ...marker, distance }
      this.setData({
        selectedMarker: selected,
        showSearch: false
      })
    }
  },

  calculateDistance: function (marker) {
    if (!this.data.userLocation) return 0
    const R = 6371000
    const lat1 = this.data.userLocation.latitude * Math.PI / 180
    const lon1 = this.data.userLocation.longitude * Math.PI / 180
    const lat2 = marker.latitude * Math.PI / 180
    const lon2 = marker.longitude * Math.PI / 180
    
    const dLat = lat2 - lat1
    const dLon = lon2 - lon1
    
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1) * Math.cos(lat2) *
              Math.sin(dLon/2) * Math.sin(dLon/2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
    
    return Math.round(R * c)
  },

  switchTab: function (e) {
    const tab = e.currentTarget.dataset.tab
    this.setData({ currentTab: tab })

    let filtered = tab === 'all' ? ALL_MARKERS : ALL_MARKERS.filter(m => m.type === tab)
    const baseMarkers = this.formatMarkers(filtered)
    const userMarker = this.data.markers.find(m => m.id === 999)
    this.setData({
      markers: userMarker ? [...baseMarkers, userMarker] : baseMarkers
    })
  },

  navigateTo: function () {
    const marker = this.data.selectedMarker
    if (!marker.id) {
      wx.showToast({ title: '请选择一个地点', icon: 'none' })
      return
    }
    this.openNavigation(marker)
  },

  openNavigation: function (marker) {
    wx.openLocation({
      latitude: marker.latitude,
      longitude: marker.longitude,
      name: marker.name,
      address: marker.desc,
      scale: 18,
      success: () => {},

      fail: () => {
        wx.showToast({ title: '导航功能暂不可用', icon: 'none' })
      }
    })
  },

  makeCall: function () {
    wx.makePhoneCall({
      phoneNumber: '020-87975678',
      fail: () => {
        wx.showToast({ title: '拨打失败', icon: 'none' })
      }
    })
  },

  toggleSearch: function () {
    this.setData({ 
      showSearch: !this.data.showSearch,
      searchKeyword: '',
      searchResults: []
    })
  },

  searchInput: function (e) {
    const keyword = e.detail.value
    this.setData({ searchKeyword: keyword })

    if (!keyword.trim()) {
      this.setData({ searchResults: [] })
      return
    }

    const localResults = ALL_MARKERS.filter(marker => 
      marker.name.includes(keyword) || marker.desc.includes(keyword)
    )

    if (TENCENT_MAP_KEY) {
      wx.request({
        url: 'https://apis.map.qq.com/ws/place/v1/search',
        data: {
          keyword: keyword,
          key: TENCENT_MAP_KEY,
          page_size: 10,
          page_index: 1
        },
        success: (res) => {
          if (res.data && res.data.status === 0 && res.data.data && res.data.data.length > 0) {
            const apiResults = res.data.data.map(item => ({
              id: 'api_' + item.id,
              name: item.title,
              desc: item.address,
              latitude: item.location.lat,
              longitude: item.location.lng,
              type: 'api'
            }))
            this.setData({ searchResults: [...localResults, ...apiResults] })
          } else {
            this.setData({ searchResults: localResults })
          }
        },
        fail: () => {
          this.setData({ searchResults: localResults })
        }
      })
    } else {
      this.setData({ searchResults: localResults })
    }
  },

  selectSearchResult: function (e) {
    const marker = e.currentTarget.dataset.marker
    if (marker.type === 'api') {
      this.setData({
        latitude: marker.latitude,
        longitude: marker.longitude,
        selectedMarker: {
          id: marker.id,
          name: marker.name,
          desc: marker.desc,
          latitude: marker.latitude,
          longitude: marker.longitude,
          distance: this.data.userLocation ? this.calculateDistance(marker) : 0
        },
        showSearch: false,
        searchKeyword: '',
        searchResults: []
      })
      const tempMarker = {
        id: marker.id,
        latitude: marker.latitude,
        longitude: marker.longitude,
        callout: {
          content: marker.name,
          fontSize: 14,
          borderRadius: 4,
          bgColor: '#fff',
          padding: 8
        }
      }
      const currentMarkers = this.data.markers.filter(m => !String(m.id).startsWith('api_'))
      this.setData({ markers: [...currentMarkers, tempMarker] })
    } else {
      const distance = this.calculateDistance(marker)
      const selected = { ...marker, distance }
      this.setData({
        selectedMarker: selected,
        latitude: marker.latitude,
        longitude: marker.longitude,
        showSearch: false,
        searchKeyword: '',
        searchResults: []
      })
    }
  },

  centerToMyLocation: function () {
    if (this.data.userLocation) {
      this.setData({
        latitude: this.data.userLocation.latitude,
        longitude: this.data.userLocation.longitude
      })
      wx.showToast({ title: '已定位到当前位置', icon: 'success', duration: 1000 })
    } else {
      this.getUserLocation()
    }
  },

  chooseLocation: function () {
    wx.chooseLocation({
      success: (res) => {
        const lat = res.latitude
        const lng = res.longitude
        const name = res.name || '选择的位置'
        const address = res.address || ''

        const userMarker = {
          id: 999,
          latitude: lat,
          longitude: lng,
          width: 36,
          height: 36,
          title: name,
          callout: {
            content: name,
            fontSize: 12,
            borderRadius: 4,
            bgColor: '#1890ff',
            color: '#fff',
            padding: 6,
            display: 'ALWAYS'
          }
        }

        const baseMarkers = this.formatMarkers(ALL_MARKERS)

        this.setData({
          latitude: lat,
          longitude: lng,
          userLocation: { latitude: lat, longitude: lng },
          markers: [...baseMarkers, userMarker],
          selectedMarker: {
            id: 0,
            name: name,
            desc: address,
            latitude: lat,
            longitude: lng,
            distance: 0
          }
        })

        wx.showToast({ title: '定位成功', icon: 'success', duration: 1000 })
      },
      fail: (err) => {
        if (err.errMsg && err.errMsg.includes('cancel')) return
        wx.showToast({ title: '选择位置失败', icon: 'none' })
      }
    })
  },

  showAddModal: function () {
    this.setData({ showAddModal: true })
  },

  hideAddModal: function () {
    this.setData({ 
      showAddModal: false, 
      newLocationName: '', 
      newLocationDesc: '',
      newLocationTypeIndex: 0,
      newLocationType: 'canteen'
    })
  },

  onNameInput: function (e) {
    this.setData({ newLocationName: e.detail.value })
  },

  onDescInput: function (e) {
    this.setData({ newLocationDesc: e.detail.value })
  },

  onTypeChange: function (e) {
    const index = parseInt(e.detail.value)
    const types = this.data.locationTypes
    this.setData({
      newLocationTypeIndex: index,
      newLocationType: types[index].value
    })
  },

  confirmAddLocation: function () {
    const name = this.data.newLocationName.trim()
    if (!name) {
      wx.showToast({ title: '请输入地点名称', icon: 'none' })
      return
    }

    const newId = ALL_MARKERS.length > 0
      ? Math.max(...ALL_MARKERS.map(m => m.id)) + 1
      : 1

    const newMarker = {
      id: newId,
      latitude: this.data.latitude,
      longitude: this.data.longitude,
      name: name,
      desc: this.data.newLocationDesc || name,
      type: this.data.newLocationType,
      isCustom: true
    }

    ALL_MARKERS.push(newMarker)
    const distance = this.calculateDistance(newMarker)
    const selected = { ...newMarker, distance }

    // 切换到对应分类tab，让用户看到刚添加的地点
    const targetType = this.data.newLocationType
    const filteredMarkers = ALL_MARKERS.filter(m => m.type === targetType)
    const baseMarkers = this.formatMarkers(filteredMarkers)
    const userMarker = this.data.markers.find(m => m.id === 999)

    this.setData({
      currentTab: targetType,
      markers: userMarker ? [...baseMarkers, userMarker] : baseMarkers,
      selectedMarker: selected,
      showAddModal: false,
      newLocationName: '',
      newLocationDesc: '',
      newLocationTypeIndex: 0,
      newLocationType: 'canteen'
    })
    wx.showToast({ title: '添加成功', icon: 'success' })
  }
})
