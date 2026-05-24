# 26度校园服务平台

## 项目概述

仿抖音风格的短视频点餐 + 校园生活服务微信小程序，集视频浏览、商品点餐、校园动态、二手交易、校园地图等功能于一体。

## 技术栈

- **前端**：微信小程序原生开发
- **后端**：Spring Boot 2.x + Spring Data JPA
- **数据库**：MySQL
- **认证**：JWT Token（登录签发的 token 由小程序自动携带，后端 JwtInterceptor 拦截校验）

## 项目结构

```
├── miniprogram/                 # 微信小程序前端
│   ├── app.js                   # 小程序入口 + 全局数据
│   ├── app.json                 # 小程序配置
│   ├── app.wxss                 # 全局样式
│   ├── utils/
│   │   ├── request.js           # 统一网络请求封装（自动拼接 baseUrl、携带 JWT Token、统一解析响应）
│   │   └── productData.js       # 本地商品数据（兜底数据源）
│   ├── custom-tab-bar/          # 自定义底部导航栏
│   ├── static/
│   │   ├── uploads/video/       # 视频文件 (1-12.mp4)
│   │   ├── uploads/post/        # 帖子配图
│   │   └── images/products/     # 商品图片（按店铺分类）
│   └── pages/
│       ├── index/               # 首页（搜索 + 视频推荐 + 校园动态 + 商品推荐）
│       ├── scanner/             # 刷视频（仿抖音滑动播放）
│       ├── category/            # 点餐（商品分类浏览）
│       ├── market/              # 校园集市（公告/二手/失物/兼职）
│       ├── mine/                # 个人中心
│       ├── product/             # 商品详情 + 一键购买
│       ├── cart/                # 购物车管理
│       ├── order/               # 订单确认页
│       ├── order-list/          # 订单列表（用户/商家双视角）
│       ├── detail/              # 帖子/视频详情（评论、点赞、收藏互动）
│       ├── post/                # 发布帖子（图片上传）
│       ├── collection/          # 我的收藏（帖子/视频/商品）
│       ├── map/                 # 校园地图（定位、搜索、自定义地点）
│       ├── login/               # 登录
│       ├── register/            # 注册
│       ├── admin/               # 管理员面板（帖子审核、商品审核、用户管理）
│       ├── merchant-product/    # 商家上传/管理菜品
│       └── video/               # 视频播放页
│
└── backend/                     # Spring Boot 后端
    └── src/main/java/com/example/fooddouyin/
        ├── controller/          # 11个 Controller（Cart/Category/Collection/Order/Post/
        │                          Product/Upload/User/Video/VideoComment/Wx）
        ├── service/             # 业务逻辑层
        ├── repository/          # JPA 数据访问层
        ├── entity/              # 16个实体类
        ├── dto/                 # 请求/响应 DTO
        ├── config/              # 跨域 + JWT 拦截器 (WebConfig + JwtInterceptor)
        ├── exception/           # 全局异常处理 (GlobalExceptionHandler)
        └── util/                # JWT 工具类
```

## 功能特性

### 短视频
- 仿抖音垂直滑动播放（swiper 实现）
- 点赞、收藏互动
- 视频关联商品，一键跳转购买
- 视频评论区

### 点餐商城
- 6大品类：蛋糕甜品、饮品、面条、盖饭、汤品、湘菜
- 商品分类浏览、详情展示、搜索
- 购物车管理（添加、删除、修改数量、清空）
- 下单 → 支付（模拟）→ 商家发货 → 确认收货 → 评价 完整流程
- 商家后台：上传菜品、管理我的商品、审核通过后上架

### 校园集市
- 4 个分类：校园公告、二手交易、失物招领、兼职招聘
- 帖子发布（含图片上传）
- 评论互动、点赞、收藏
- 帖子审核机制（管理员审批）

### 用户系统
- 注册/登录（支持 user / merchant / admin 三种角色）
- 头像更换、昵称/手机号修改
- 商家登录后可管理订单和商品
- 管理员：帖子审核、商品审核、**用户管理（增删改查、角色修改、级联删除所有关联数据）**

### 校园地图
- 校园定位与地图展示
- 按分类搜索：食堂、宿舍、教学楼
- **自定义地点**：支持用户添加自定义位置，与分类 tab 联动

### 微信公众号
- 服务器 Token 验证
- 关注自动回复 + 关键词回复（你好/点餐/集市/地图/帮助等）
- 自定义菜单管理（点餐/集市/更多）
- API 接口创建/删除/查询菜单

### 其他
- 全局搜索（商品 + 帖子）
- 个人收藏（帖子/视频/商品三合一）

## 数据库关联说明

User 表与其他表的关联关系（已全部实现级联删除）：

| 关联表 | 表名 | 关联字段 | 级联删除 |
|--------|------|----------|----------|
| Cart | cart | user_id | ✅ |
| Order | orders | user_id | ✅ |
| OrderItem | order_item | order_id（间接） | ✅ 随 Order 删除 |
| OrderReview | order_review | user_id / order_id | ✅ |
| Post | post | user_id | ✅ |
| Comment | comment | user_id | ✅ |
| Collection | collection | user_id | ✅ |
| Like | like_table | user_id | ✅ |
| LikeRecord | like_record | user_id | ✅ |
| ProductCollection | product_collection | user_id | ✅ |
| VideoCollection | video_collection | user_id | ✅ |
| VideoComment | video_comment | user_id | ✅ |
| Product | product | merchant_id | ✅ 商家用户 |

> 所有级联删除均在 `UserServiceImpl.deleteUser()` 中通过 `@Transactional` 事务统一管理。

## 快速开始

### 1. 启动后端
- 确保 MySQL 数据库已启动，执行 `backend/sql/init.sql` 初始化数据库
- 修改 `backend/src/main/resources/application.yml` 中的数据库连接信息
- 启动 Spring Boot 应用，默认运行在 `http://localhost:8080`
- 接口路径前缀：`/api`（通过 `server.servlet.context-path` 配置）

### 2. 导入小程序
- 使用微信开发者工具导入 `miniprogram/` 目录
- 测试阶段可使用测试号
- 前端 API 基地址配置在 `app.js` → `globalData.baseUrl`，默认为 `http://localhost:8080/api`

### 3. 测试账号
| 账号 | 密码 | 角色 |
|------|------|------|
| admin | (见 init.sql) | 管理员 |
| merchant | (见 init.sql) | 商家 |
| user1 | (见 init.sql) | 普通用户 |

## 页面路由

| 页面 | 路径 | Tab |
|------|------|-----|
| 首页 | `/pages/index/index` | ✓ |
| 刷视频 | `/pages/scanner/scanner` | ✓ |
| 点餐 | `/pages/category/category` | ✓ |
| 校园集市 | `/pages/market/market` | ✓ |
| 我的 | `/pages/mine/mine` | ✓ |
| 商品详情 | `/pages/product/product` | |
| 帖子/视频详情 | `/pages/detail/detail` | |
| 购物车 | `/pages/cart/cart` | |
| 订单确认 | `/pages/order/order` | |
| 订单列表 | `/pages/order-list/order-list` | |
| 校园地图 | `/pages/map/map` | |
| 登录 | `/pages/login/login` | |
| 注册 | `/pages/register/register` | |
| 发布帖子 | `/pages/post/post` | |
| 我的收藏 | `/pages/collection/collection` | |
| 管理员面板 | `/pages/admin/admin` | |
| 商家发布商品 | `/pages/merchant-product/merchant-product` | |

## 前后端 API 对接情况

- **已对接 API**：55 个端点，前后端路径、方法、参数 100% 匹配 ✅
- **JWT 认证**：小程序 `request.js` 自动携带 `Authorization: Bearer <token>`，后端 `JwtInterceptor` 对所有写操作校验登录态 🔒
- **请求封装**：统一通过 `utils/request.js` 发送（含 Token 注入），响应统一解析 `ApiResponse<T>` 结构
- **降级策略**：`admin.js` 用户管理支持 local storage 缓存兜底，后端不可用时仍可浏览已缓存数据

## 注意事项

1. 首次使用需注册账号（或使用测试账号登录）
2. 下单需要填写收货地址
3. 支付为模拟支付，不涉及真实交易
4. 视频文件打包在小程序内，通过文件系统 API 读取为临时文件播放
5. 删除用户时会级联删除该用户的所有关联数据（订单、帖子、收藏、购物车等），操作不可逆
6. 管理员账号不能通过注册接口创建
7. 商家上传商品后需管理员审核通过才能出现在前端
8. 在小程序开发工具中测试时，需勾选「不校验合法域名」选项（因后端使用 localhost）
9. 微信公众号后端服务已整合在 Spring Boot 中（`WxController`），无需额外部署 Node.js 服务
