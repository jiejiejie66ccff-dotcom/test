# 26度校园服务平台 - 后端服务

## 技术栈

- Java 8
- Spring Boot 2.7.18
- Spring Data JPA
- MySQL 8.0+
- JWT 认证

## 项目结构

```
backend/
├── src/main/java/com/example/fooddouyin/
│   ├── FoodDouyinApplication.java    # 启动类
│   ├── config/                       # 配置类（跨域、JWT 拦截器、微信配置）
│   ├── controller/                   # 控制器（11个）
│   │   ├── CartController.java       # 购物车
│   │   ├── CategoryController.java   # 商品分类
│   │   ├── CollectionController.java # 收藏
│   │   ├── OrderController.java      # 订单
│   │   ├── PostController.java       # 帖子
│   │   ├── ProductController.java    # 商品
│   │   ├── UploadController.java     # 文件上传
│   │   ├── UserController.java       # 用户
│   │   ├── VideoController.java      # 视频
│   │   ├── VideoCommentController.java # 视频评论
│   │   └── WxController.java         # 微信公众号
│   ├── service/                      # 服务层（8个接口 + 实现）
│   ├── repository/                   # JPA 数据访问层（16个）
│   ├── entity/                       # 实体类（16个）
│   ├── dto/                          # 数据传输对象
│   │   ├── request/                  # 请求 DTO
│   │   └── response/                 # 响应 DTO
│   ├── exception/                    # 全局异常处理
│   └── util/                         # JWT 工具类
├── src/main/resources/
│   └── application.yml               # 应用配置（数据库、微信、JWT）
├── sql/
│   └── init.sql                      # 数据库初始化脚本
└── pom.xml                           # Maven 配置
```

## 快速开始

### 1. 环境要求

- JDK 8+
- MySQL 8.0+
- Maven 3.6+

### 2. 数据库配置

创建数据库并执行初始化脚本：

```sql
CREATE DATABASE food_douyin DEFAULT CHARACTER SET utf8mb4;
USE food_douyin;
SOURCE sql/init.sql;
```

### 3. 修改配置文件

修改 `application.yml` 中的数据库连接和微信配置：

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/food_douyin
    username: your_username
    password: your_password

wechat:
  app-id: 你的公众号AppID
  app-secret: 你的公众号AppSecret
  token: 你的Token
```

### 4. 启动项目

```bash
cd backend
mvn clean spring-boot:run
```

服务将在 `http://localhost:8080` 启动，接口前缀为 `/api`。

## API 接口

### 用户模块
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/user/register` | 注册 |
| POST | `/api/user/login` | 登录 |
| GET | `/api/user/{id}` | 获取用户信息 |
| PUT | `/api/user/{id}` | 更新用户信息 |
| DELETE | `/api/user/{id}` | 删除用户（级联删除关联数据） |

### 视频模块
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/video` | 获取视频列表 |
| GET | `/api/video/{id}` | 获取视频详情 |
| POST | `/api/video` | 上传/发布视频 |

### 商品模块
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/product` | 获取商品列表 |
| GET | `/api/product/category/{categoryId}` | 按分类获取商品 |
| GET | `/api/product/{id}` | 获取商品详情 |
| POST | `/api/product` | 商家发布商品 |
| PUT | `/api/product/{id}` | 更新商品 |

### 分类模块
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/category` | 获取分类列表 |

### 购物车模块
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/cart?userId=xxx` | 获取购物车 |
| POST | `/api/cart?userId=xxx` | 添加商品到购物车 |
| PUT | `/api/cart/{id}?userId=xxx&quantity=xxx` | 更新数量 |
| DELETE | `/api/cart/{id}?userId=xxx` | 删除购物车项 |
| DELETE | `/api/cart?userId=xxx` | 清空购物车 |

### 订单模块
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/order?userId=xxx` | 创建订单 |
| GET | `/api/order?userId=xxx` | 获取订单列表 |
| GET | `/api/order/{id}?userId=xxx` | 获取订单详情 |
| POST | `/api/order/pay?userId=xxx&orderNo=xxx` | 支付订单（模拟） |
| POST | `/api/order/{id}/cancel?userId=xxx` | 取消订单 |

### 帖子模块
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/post` | 获取帖子列表 |
| GET | `/api/post/{id}` | 获取帖子详情 |
| POST | `/api/post` | 发布帖子 |

### 收藏模块
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/collection?userId=xxx` | 获取收藏列表 |
| POST | `/api/collection` | 添加收藏 |
| DELETE | `/api/collection/{id}` | 取消收藏 |

### 文件上传
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/upload` | 上传文件（图片/视频） |

### 微信公众号模块
| 方法 | 路径 | 说明 |
|------|------|------|
| GET/POST | `/api/wx/verify` | 服务器验证 + 消息接收 |
| GET | `/api/wx/menu/create` | 创建自定义菜单 |
| GET | `/api/wx/menu/delete` | 删除自定义菜单 |
| GET | `/api/wx/menu/get` | 查询当前菜单 |
| GET | `/api/wx/config/status` | 查看微信配置状态 |

## 微信公众号对接说明

后端已集成微信公众号服务（`WxController` + `WxServiceImpl`），无需额外的 Node.js 服务。

### 配置步骤

1. 修改 `application.yml` 中的 `wechat.app-id` 和 `wechat.app-secret`
2. 在微信公众平台 → 基本配置 → 服务器配置 中填入：
   - **URL**: `http://你的域名/api/wx/verify`
   - **Token**: 与配置文件中一致
   - **消息加解密方式**: 明文模式
3. 提交验证通过后，访问 `/api/wx/menu/create` 创建菜单

### 支持的自动回复关键词

发送以下内容到公众号可收到对应回复：`你好`、`点餐`、`集市`、`地图`、`订单`、`帮助`、`关于`

## 项目说明

本项目是 26度校园服务平台的后端服务，主要功能包括：

1. **短视频浏览** - 仿抖音风格的短视频滑动播放，关联商品一键跳转
2. **点餐商城** - 商品分类浏览、商品详情、购物车、下单支付全流程
3. **校园集市** - 公告/二手/失物/兼职帖子发布与管理，评论互动
4. **用户系统** - 注册/登录（user/merchant/admin 三种角色）、JWT 认证
5. **订单系统** - 创建订单、模拟支付、商家发货、确认收货、订单评价
6. **微信公众号** - 服务器验证、消息自动回复、自定义菜单管理
7. **管理员后台** - 帖子审核、商品审核、用户管理（级联删除）