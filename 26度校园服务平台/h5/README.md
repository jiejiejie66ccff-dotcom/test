# 26度校园服务平台 - H5 网页端

## 技术栈

- **前端**：原生 HTML + CSS3 + JavaScript (ES6 Module)
- **后端**：与小程序共用同一套 Spring Boot 后端
- **样式**：CSS Variables + Grid/Flexbox 响应式布局
- **API**：Fetch API 封装，JWT Token 认证

## 项目结构

```
h5/
├── index.html              # 首页（搜索 + 视频推荐 + 商品推荐）
├── login.html              # 登录页
├── register.html           # 注册页
├── product.html            # 商品列表（按分类浏览）
├── detail.html             # 商品/视频详情页
├── cart.html               # 购物车
├── order.html              # 订单确认页
├── order-list.html         # 订单列表
├── pay.html                # 支付确认页
├── market.html             # 校园集市（公告/二手/失物/兼职）
├── post.html               # 发布帖子
├── collection.html         # 我的收藏
├── mine.html               # 个人中心
├── admin.html              # 管理员面板
├── merchant-product.html   # 商家商品管理
├── map.html                # 校园地图
├── lost.html               # 失物招领
├── video.html              # 视频播放页
├── css/
│   └── common.css          # 全局样式（CSS 变量、组件、响应式）
├── js/
│   ├── api.js              # API 请求封装（统一 baseURL、JWT Token、错误处理）
│   └── productData.js      # 本地商品数据（首页/详情页兜底数据源）
└── images/                 # 静态资源
    ├── ad/                 # 广告位图片
    ├── banner/             # 轮播图
    └── products/           # 商品图片（按店铺分类，含视频资源）
        ├── 百味面铺/       # 8张菜品图 + 4个视频
        ├── 大众饭点/       # 8张菜品图
        ├── 汤成一品/       # 8张菜品图
        ├── 甜屿蛋糕/       # 8张蛋糕图
        ├── 湘味阁/         # 7张湘菜图
        └── 元气甜水铺/     # 7张饮品图
```

## 功能特性

### 首页 (`index.html`)
- 搜索栏（全局搜索商品+帖子）
- 轮播 Banner
- 热门商品展示（网格自适应）
- 新品推荐（横向滑动）
- 校园动态入口

### 点餐商城
| 页面 | 文件 | 功能 |
|------|------|------|
| 商品分类 | `product.html` | 按6大品类浏览商品 |
| 商品详情 | `detail.html` | 详情、规格选择、加入购物车、本地兜底数据 |
| 购物车 | `cart.html` | 数量增删、全选、结算 |
| 订单确认 | `order.html` | 填写地址、提交订单 |
| 订单列表 | `order-list.html` | 用户/商家双视角订单管理 |
| 支付 | `pay.html` | 模拟支付确认 |

### 校园集市
| 页面 | 文件 | 功能 |
|------|------|------|
| 集市主页 | `market.html` | 4分类Tab切换、帖子列表 |
| 发布帖子 | `post.html` | 标题/内容/图片上传 |
| 失物招领 | `lost.html` | 专门失物招领页面 |

### 用户系统
| 页面 | 文件 | 功能 |
|------|------|------|
| 登录 | `login.html` | 用户名密码登录 |
| 注册 | `register.html` | 新用户注册 |
| 个人中心 | `mine.html` | 信息编辑、头像更换、功能入口 |
| 我的收藏 | `collection.html` | 帖子/视频/商品三合一收藏 |
| 管理员面板 | `admin.html` | 帖子审核、商品审核、用户管理 |
| 商家商品 | `merchant-product.html` | 商家上传/管理菜品 |

### 其他
- **校园地图** (`map.html`) — 定位、搜索、自定义地点
- **视频播放** (`video.html`) — 视频播放页

## 快速开始

### 1. 启动后端

确保 Spring Boot 后端已启动（见 `backend/README.md`），默认运行在 `http://localhost:8080`。

### 2. 配置 API 地址

修改 `js/api.js` 第2行：

```javascript
const API_BASE = 'http://localhost:8080/api';
```

如果部署到服务器，改为实际的后端地址。

### 3. 打开网页

直接用浏览器打开 `index.html` 即可：

```bash
# 方式1: 直接双击打开
# 方式2: 使用 VS Code Live Server 插件
# 方式3: 使用任意 HTTP 服务器
npx serve h5
```

> 注意：由于使用 ES6 Module（`<script type="module">`），**必须通过 HTTP 协议访问**（不能用 `file://` 直接打开）。

### 4. 测试账号

| 账号 | 密码 | 角色 |
|------|------|------|
| admin | (见 init.sql) | 管理员 |
| merchant | (见 init.sql) | 商家 |
| user1 | (见 init.sql) | 普通用户 |

## API 对接说明

H5 网页端与微信小程序**共用同一套后端 API**，所有接口路径前缀为 `/api`。

### 请求封装 (`js/api.js`)

- 统一 `fetch` 封装，自动拼接 `API_BASE`
- 自动从 `localStorage` 读取 JWT Token，注入 `Authorization: Bearer <token>`
- 统一解析 `ApiResponse<T>` 结构（code=200 表示成功）
- 401 未登录时自动跳转登录页

### 本地兜底数据 (`js/productData.js`)

当后端不可用时，首页和详情页会使用本地商品数据作为降级方案：
- `mergeWithLocalData()` — 合并远程和本地数据
- `findLocalProduct()` — 按ID查找本地商品
- `getCorrectedImageUrl()` — 修正商品图片路径

### 已对接的 API 端点

| 模块 | 接口数 | 说明 |
|------|--------|------|
| 用户 | 5 | 注册/登录/信息/更新/删除 |
| 商品 | 5 | 列表/分类/详情/发布/更新 |
| 分类 | 1 | 获取分类列表 |
| 购物车 | 5 | CRUD 全操作 |
| 订单 | 5 | 创建/列表/详情/支付/取消 |
| 帖子 | 3 | 列表/详情/发布 |
| 收藏 | 3 | 列表/添加/删除 |
| 上传 | 1 | 图片/视频文件上传 |

## 设计规范

### CSS 变量 (`css/common.css`)

```css
--primary: #E74C3C;        /* 主色调 - 中国红 */
--primary-dark: #C0392B;   /* 主色深色 */
--bg-body: #F5F5F7;        /* 页面背景 */
--radius-sm: 8px;          /* 小圆角 */
--radius-md: 12px;         /* 中圆角 */
--radius-lg: 20px;         /* 大圆角 */
--header-height: 60px;     /* 头部高度 */
```

### 响应式适配

- 移动端优先设计（viewport 375px 起）
- Grid 自适应布局（`auto-fill, minmax(160px, 1fr)`）
- 横向滚动区域（新品推荐、分类导航）

## 注意事项

1. 必须通过 HTTP 服务访问（ES6 Module 不支持 `file://` 协议）
2. 后端未启动时，首页和详情页会显示本地兜底数据
3. 支付为模拟支付，不涉及真实交易
4. 管理员账号不能通过注册接口创建
5. 商家上传商品后需管理员审核通过才能在前端展示
