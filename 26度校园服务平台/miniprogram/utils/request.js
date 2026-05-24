function getImageUrl(path) {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  if (path.startsWith('/static/')) return path
  if (path.startsWith('/uploads/')) return '/static' + path
  return path
}

/**
 * 统一计算购物车商品总数（按 quantity 累加）
 * @param {Array} items - 购物车商品数组
 * @returns {number} 商品总件数
 */
function calcCartTotal(items) {
  if (!Array.isArray(items)) return 0
  return items.reduce((sum, item) => sum + Math.max(1, item.quantity || 1), 0)
}

/**
 * 从本地存储读取购物车并计算总数
 * @returns {{items: Array, total: number}}
 */
function getLocalCart() {
  const items = wx.getStorageSync('local_cart_items') || []
  return { items, total: calcCartTotal(items) }
}

/**
 * 统一 API 请求封装（所有后端接口都应走这里）
 */
function request(options) {
  const app = getApp()
  const header = { 'Content-Type': 'application/json' }

  // 携带 JWT Token（如果已登录）
  if (app.globalData.userInfo && app.globalData.userInfo.token) {
    header['Authorization'] = 'Bearer ' + app.globalData.userInfo.token
  }

  return new Promise((resolve, reject) => {
    wx.request({
      url: `${app.globalData.baseUrl}${options.url}`,
      method: options.method || 'GET',
      data: options.data,
      header: header,
      success: (res) => {
        if (res.data && res.data.code === 200) {
          resolve(res.data.data)
        } else {
          reject(res.data)
        }
      },
      fail: (err) => reject(err)
    })
  })
}

module.exports = { request, getImageUrl, calcCartTotal, getLocalCart }
