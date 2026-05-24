// API 基础配置 - 与小程序共用同一后端
const API_BASE = 'http://localhost:8080/api';

// 通用请求封装
async function api(url, options = {}) {
  const token = localStorage.getItem('token');
  const headers = { ...options.headers };
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(API_BASE + url, {
      ...options,
      headers,
    });
    const data = await res.json();
    if (data.code === 200) return data.data;
    if (data.code === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('userId');
      window.location.href = 'login.html';
      throw new Error('未登录');
    }
    throw new Error(data.message || '请求失败');
  } catch (err) {
    console.error(`API Error [${url}]:`, err);
    throw err;
  }
}

// ==================== 用户模块 ====================
export const userApi = {
  login: (data) => api('/user/login', { method: 'POST', body: JSON.stringify(data) }),
  register: (data) => api('/user/register', { method: 'POST', body: JSON.stringify(data) }),
  getInfo: (id) => api(`/user/${id}`),
  update: (id, data) => api(`/user/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  merchants: () => api('/user/merchants'),
  // 管理员：用户管理
  allUsers: (keyword, role) => {
    let url = '/user';
    const params = [];
    if (keyword) params.push(`keyword=${encodeURIComponent(keyword)}`);
    if (role && role !== 'all') params.push(`role=${encodeURIComponent(role)}`);
    if (params.length) url += '?' + params.join('&');
    return api(url);
  },
  deleteUser: (id) => api(`/user/${id}`, { method: 'DELETE' }),
  updateRole: (id, role) => api(`/user/${id}/role`, { method: 'PUT', body: JSON.stringify({ role }) }),
};

// ==================== 商品模块 ====================
export const productApi = {
  list: () => api('/product'),
  byCategory: (categoryId) => api(`/product/category/${categoryId}`),
  detail: (id) => api(`/product/${id}`),
  hot: () => api('/product/hot'),
  newest: () => api('/product/new'),
  search: (keyword) => api(`/product/search?keyword=${encodeURIComponent(keyword)}`),
  collections: (userId) => api(`/product/collections?userId=${userId}`),
  my: (merchantId) => api(`/product/my?merchantId=${merchantId}`),
  create: (data) => api('/product', { method: 'POST', body: JSON.stringify(data) }),
  audit: (id, status) => api(`/product/${id}/audit?status=${status}`, { method: 'PUT' }),
  pending: () => api('/product/pending'),
  collect: (productId, userId) =>
    api(`/collection/product`, { method: 'POST', body: JSON.stringify({ productId, userId }) }),
  uncollect: (productId, userId) =>
    api(`/product/${productId}/collect?userId=${userId}`, { method: 'DELETE' }),
};

// ==================== 分类模块 ====================
export const categoryApi = {
  list: () => api('/category'),
};

// ==================== 购物车模块 ====================
export const cartApi = {
  list: (userId) => api(`/cart?userId=${userId}`),
  add: (userId, data) => api(`/cart?userId=${userId}`, { method: 'POST', body: JSON.stringify(data) }),
  updateQuantity: (id, userId, qty) =>
    api(`/cart/${id}?userId=${userId}&quantity=${qty}`, { method: 'PUT' }),
  remove: (id, userId) => api(`/cart/${id}?userId=${userId}`, { method: 'DELETE' }),
  clear: (userId) => api(`/cart?userId=${userId}`, { method: 'DELETE' }),
};

// ==================== 订单模块 ====================
export const orderApi = {
  list: (userId) => api(`/order?userId=${userId}`),
  listByMerchant: (merchantId) => api(`/order?merchantId=${merchantId}`),  // 商家查看自己的订单
  all: () => api('/order/all'),  // 管理员查看全部订单
  detail: (id, userId) => api(`/order/${id}?userId=${userId}`),
  create: (userId, data) => api(`/order?userId=${userId}`, { method: 'POST', body: JSON.stringify(data) }),
  pay: (orderId, userId) => api(`/order/${orderId}/pay?userId=${userId}`, { method: 'POST' }),
  payByNo: (orderNo, userId) => api(`/order/pay?userId=${userId}&orderNo=${orderNo}`, { method: 'POST' }),
  cancel: (orderId, userId) => api(`/order/${orderId}/cancel?userId=${userId}`, { method: 'POST' }),
  ship: (orderId) => api(`/order/${orderId}/ship`, { method: 'POST' }),
  receive: (orderId, userId) => api(`/order/${orderId}/receive?userId=${userId}`, { method: 'POST' }),
  review: (orderId, userId, rating, content) =>
    api(`/order/${orderId}/review?userId=${userId}&rating=${rating}${content ? '&content=' + encodeURIComponent(content) : ''}`,
      { method: 'POST' }),
  remove: (orderId, userId) => api(`/order/${orderId}?userId=${userId}`, { method: 'DELETE' }),
};

// ==================== 帖子模块 ====================
export const postApi = {
  list: (params = '') => api(`/post${params ? '?' + params : ''}`),
  detail: (id) => api(`/post/${id}`),
  byCategory: (categoryId) => api(`/post/category/${categoryId}`),
  collections: (userId) => api(`/post/collections?userId=${userId}`),
  pending: () => api('/post/pending'),
  create: (data) => api('/post', { method: 'POST', body: JSON.stringify(data) }),
  like: (postId, userId) => api(`/post/${postId}/like`, { method: 'POST', body: JSON.stringify({ userId }) }),
  collect: (postId, userId) => api(`/post/${postId}/collect`, { method: 'POST', body: JSON.stringify({ userId }) }),
  uncollect: (postId, userId) => api(`/post/${postId}/collect?userId=${userId}`, { method: 'DELETE' }),
  comment: (postId, data) => api(`/post/${postId}/comment`, { method: 'POST', body: JSON.stringify(data) }),
  comments: (id, page = 0, size = 10) => api(`/post/${id}/comments?page=${page}&size=${size}`),
  collectStatus: (postId, userId) => api(`/post/${postId}/collect/status?userId=${userId}`),
  audit: (id, status) => api(`/post/${id}/audit?status=${status}`, { method: 'PUT' }),
};

// ==================== 视频模块 ====================
export const videoApi = {
  list: (userId = '') => api(`/video${userId ? '?userId=' + userId : ''}`),
  detail: (id, userId = '') => api(`/video/${id}${userId ? '?userId=' + userId : ''}`),
  like: (videoId, userId) => api(`/video/${videoId}/like?userId=${userId}`, { method: 'POST' }),
  unlike: (videoId, userId) => api(`/video/${videoId}/unlike?userId=${userId}`, { method: 'POST' }),
  collect: (videoId, userId) => api(`/video/${videoId}/collect?userId=${userId}`, { method: 'POST' }),
  uncollect: (videoId, userId) => api(`/video/${videoId}/uncollect?userId=${userId}`, { method: 'POST' }),
  uncollectById: (videoId, userId) => api(`/video/${videoId}/collect?userId=${userId}`, { method: 'DELETE' }),
  collections: (userId) => api(`/video/collections?userId=${userId}`),
  commentList: (videoId) => api(`/video/comment?videoId=${videoId}`),
  commentCount: (videoId) => api(`/video/comment/count?videoId=${videoId}`),
  comment: (data) => api('/video/comment', { method: 'POST',
    headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    body: new URLSearchParams(data).toString()
  }),
};

// ==================== 收藏模块（通用） ====================
export const collectionApi = {
  videoCollectStatus: (userId, videoId) => api(`/collection/video/status?userId=${userId}&videoId=${videoId}`),
  productCollectStatus: (userId, productId) => api(`/collection/product/status?userId=${userId}&productId=${productId}`),
};

// ==================== 上传模块 ====================
export const uploadApi = async function(file) {
  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch(`${API_BASE}/upload/image`, {
    method: 'POST',
    headers: {},
    body: formData,
  });
  const data = await res.json();
  return data.data;
};

// 工具：获取当前登录用户 ID
export function getUserId() {
  return parseInt(localStorage.getItem('userId')) || null;
}

// 工具：检查是否已登录，未登录跳转登录页
export function requireLogin() {
  if (!getUserId()) {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

// 工具：格式化价格
export function formatPrice(price) {
  return parseFloat(price || 0).toFixed(2);
}

// 工具：格式化时间
export function formatTime(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// 工具：显示 Toast 提示
function showToast(msg, type = 'info') {
  // 移除已有 toast
  const old = document.querySelector('.toast-msg');
  if (old) old.remove();

  const el = document.createElement('div');
  el.className = `toast-msg toast-${type}`;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2500);
}
window.showToast = showToast; // 挂载到全局

window.showSuccess = msg => showToast(msg, 'success');
window.showError = msg => showToast(msg, 'error');

// 工具：将后端返回的相对图片路径转为完整URL
// 后端返回格式可能是:
//   /uploads/xxx.jpg       → http://localhost:8080/api/uploads/xxx.jpg
//   uploads/xxx.jpg        → http://localhost:8080/api/uploads/xxx.jpg
//   product/1.jpg          → http://localhost:8080/api/uploads/product/1.jpg
//   post/1.jpg             → http://localhost:8080/api/uploads/post/1.jpg
//   /static/images/xxx.jpg → http://localhost:8080/api/static/images/xxx.jpg
export function imgUrl(path) {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) return path;
  // 去掉开头的斜杠
  let cleanPath = path.replace(/^\//, '');
  // 如果已经是 /uploads/ 或 /static/ 开头的完整路径
  if (cleanPath.startsWith('uploads/') || cleanPath.startsWith('static/')) {
    return `${API_BASE}/${encodeURIComponent(cleanPath).replace(/%2F/g, '/')}`;
  }
  // 否则认为是 uploads 子目录下的文件（如 product/1.jpg, post/2.jpg）
  return `${API_BASE}/uploads/${encodeURIComponent(cleanPath).replace(/%2F/g, '/')}`;
}

// 导出默认
export default api;
