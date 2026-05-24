-- =============================================
-- 校园生活服务平台 - 统一数据库初始化脚本
-- 运行方式：在MySQL中执行此脚本即可完成全部初始化
-- =============================================

-- 删除已存在的数据库（如果存在）
DROP DATABASE IF EXISTS food_douyin;

-- 创建新数据库
CREATE DATABASE food_douyin DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 使用数据库
USE food_douyin;

-- =============================================
-- 表结构定义
-- =============================================

-- 用户表
CREATE TABLE IF NOT EXISTS user (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    nickname VARCHAR(50),
    avatar VARCHAR(255),
    phone VARCHAR(20),
    role VARCHAR(20) DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 商品分类表
CREATE TABLE IF NOT EXISTS category (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    icon VARCHAR(255),
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 商品表
CREATE TABLE IF NOT EXISTS product (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    original_price DECIMAL(10,2),
    description TEXT,
    image VARCHAR(255),
    category_id BIGINT,
    category_name VARCHAR(50),
    merchant_id BIGINT,
    merchant_name VARCHAR(50),
    stock INT DEFAULT 0,
    sales INT DEFAULT 0,
    status TINYINT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES category(id)
);

-- 视频表
CREATE TABLE IF NOT EXISTS video (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200),
    video_url VARCHAR(500) NOT NULL,
    cover_url VARCHAR(255),
    description TEXT,
    product_id BIGINT,
    likes INT DEFAULT 0,
    comments INT DEFAULT 0,
    shares INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES product(id)
);

-- 购物车表
CREATE TABLE IF NOT EXISTS cart (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity INT DEFAULT 1,
    selected TINYINT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id),
    FOREIGN KEY (product_id) REFERENCES product(id),
    UNIQUE KEY uk_user_product (user_id, product_id)
);

-- 订单表
CREATE TABLE IF NOT EXISTS orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_no VARCHAR(50) NOT NULL UNIQUE,
    user_id BIGINT NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status TINYINT DEFAULT 0 COMMENT '0:待付款, 1:已付款, 2:已发货, 3:已完成, 4:已取消',
    pay_time TIMESTAMP NULL,
    ship_time TIMESTAMP NULL,
    receive_time TIMESTAMP NULL,
    address VARCHAR(500),
    receiver_name VARCHAR(50),
    receiver_phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id)
);

-- 订单详情表
CREATE TABLE IF NOT EXISTS order_item (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES product(id)
);

-- 视频点赞表
CREATE TABLE IF NOT EXISTS like_record (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    video_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id),
    FOREIGN KEY (video_id) REFERENCES video(id),
    UNIQUE KEY uk_user_video (user_id, video_id)
);

-- 帖子表（校园动态）
CREATE TABLE IF NOT EXISTS post (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT,
    image_url VARCHAR(255),
    user_id BIGINT NOT NULL,
    user_name VARCHAR(255),
    user_avatar VARCHAR(255),
    view_count INT DEFAULT 0,
    like_count INT DEFAULT 0,
    comment_count INT DEFAULT 0,
    collect_count INT DEFAULT 0,
    category_id BIGINT,
    category_name VARCHAR(255),
    status TINYINT DEFAULT 1 COMMENT '0:待审核, 1:已通过, 2:已拒绝',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 评论表
CREATE TABLE IF NOT EXISTS comment (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    post_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    user_name VARCHAR(255),
    content TEXT,
    like_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_post_id (post_id)
);

-- 帖子点赞表
CREATE TABLE IF NOT EXISTS like_table (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    post_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_post (user_id, post_id)
);

-- 收藏表
CREATE TABLE IF NOT EXISTS collection (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    post_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_post_collect (user_id, post_id)
);

-- =============================================
-- 测试数据
-- =============================================

-- 插入用户数据（包含不同角色）
-- 密码统一为明文 123456（首次登录后后端自动升级为BCrypt哈希）
INSERT INTO user (username, password, nickname, role) VALUES 
('admin', '123456', '管理员', 'admin'),
('merchant', '123456', '甜屿蛋糕', 'merchant'),
('shuidianpu', '123456', '元气甜水铺', 'merchant'),
('mianpu', '123456', '百味面铺', 'merchant'),
('fandian', '123456', '大众饭点', 'merchant'),
('tangpin', '123456', '汤成一品', 'merchant'),
('xiange', '123456', '湘味阁', 'merchant'),
('user1', '123456', '学生小王', 'user'),
('user2', '123456', '学生小李', 'user');

-- 插入商品分类（商品分类ID: 1-10，帖子分类ID: 5-8，与小程序保持一致）
INSERT INTO category (id, name, icon, sort_order) VALUES 
(1, '蛋糕甜品', '🍰', 1),
(2, '面包', '🥖', 2),
(3, '饮品', '🧋', 3),
(4, '零食', '🍪', 4),
(5, '校园公告', '📢', 5),
(6, '二手交易', '💼', 6),
(7, '失物招领', '🔍', 7),
(8, '兼职招聘', '💼', 8),
(9, '其他', '📌', 9);

-- 插入商品数据（小程序中使用的完整商品列表，ID与小程序保持一致）
-- 图片路径统一使用 /uploads/product/{n}.jpg，对应 miniprogram/static/uploads/product/ 下的 1-20.jpg

-- 先保存商家ID到变量
SET @mid_tianyu = (SELECT id FROM user WHERE nickname='甜屿蛋糕');
SET @mid_yuanqi = (SELECT id FROM user WHERE nickname='元气甜水铺');
SET @mid_mianpu = (SELECT id FROM user WHERE nickname='百味面铺');
SET @mid_fandian = (SELECT id FROM user WHERE nickname='大众饭点');
SET @mid_tangpin = (SELECT id FROM user WHERE nickname='汤成一品');
SET @mid_xiange = (SELECT id FROM user WHERE nickname='湘味阁');

INSERT INTO product (id, name, price, original_price, description, image, category_id, category_name, merchant_id, merchant_name, stock, sales) VALUES
-- 甜屿蛋糕 (merchant=甜屿蛋糕)
(101, '巴斯克蛋糕', 48.00, 68.00, '焦香外皮，绵密内心，一口沦陷', '/uploads/product/1.jpg', 1, '甜屿蛋糕', @mid_tianyu, '甜屿蛋糕', 50, 820),
(102, '草莓蛋糕', 52.00, 72.00, '新鲜草莓搭配轻盈奶油', '/uploads/product/2.jpg', 1, '甜屿蛋糕', @mid_tianyu, '甜屿蛋糕', 40, 756),
(103, '蓝莓蛋糕', 45.00, 65.00, '酸甜蓝莓与绵软蛋糕的碰撞', '/uploads/product/3.jpg', 1, '甜屿蛋糕', @mid_tianyu, '甜屿蛋糕', 45, 634),
(104, '芒果蛋糕', 55.00, 75.00, '泰国芒果，香甜四溢', '/uploads/product/4.jpg', 1, '甜屿蛋糕', @mid_tianyu, '甜屿蛋糕', 35, 912),
(105, '抹茶蛋糕', 42.00, 58.00, '日式抹茶，清新回甘', '/uploads/product/5.jpg', 1, '甜屿蛋糕', @mid_tianyu, '甜屿蛋糕', 55, 688),
(106, '巧克力蛋糕', 58.00, 78.00, '浓郁可可，丝滑享受', '/uploads/product/6.jpg', 1, '甜屿蛋糕', @mid_tianyu, '甜屿蛋糕', 30, 1056),
(107, '巧克力芝士', 62.00, 82.00, '巧克力与芝士的完美融合', '/uploads/product/7.jpg', 1, '甜屿蛋糕', @mid_tianyu, '甜屿蛋糕', 25, 870),
(108, '水蜜桃蛋糕', 50.00, 70.00, '当季水蜜桃，甜蜜多汁', '/uploads/product/8.jpg', 1, '甜屿蛋糕', @mid_tianyu, '甜屿蛋糕', 38, 723),

-- 元气甜水铺 (merchant=元气甜水铺)
(201, '蜜桃乌龙', 16.00, 22.00, '蜜桃清甜配乌龙茶香', '/uploads/product/9.jpg', 2, '元气甜水铺', @mid_yuanqi, '元气甜水铺', 200, 1532),
(202, '抹茶奶绿', 18.00, 25.00, '抹茶与鲜奶的清爽搭配', '/uploads/product/10.jpg', 2, '元气甜水铺', @mid_yuanqi, '元气甜水铺', 180, 1210),
(203, '柠檬绿茶', 14.00, 20.00, '鲜切柠檬，清爽解渴', '/uploads/product/11.jpg', 2, '元气甜水铺', @mid_yuanqi, '元气甜水铺', 250, 1890),
(204, '烧仙草奶茶', 15.00, 21.00, '滑嫩仙草配香浓奶茶', '/uploads/product/12.jpg', 2, '元气甜水铺', @mid_yuanqi, '元气甜水铺', 160, 1340),
(205, '泰绿奶茶', 16.00, 23.00, '泰式绿茶，浓郁回甘', '/uploads/product/13.jpg', 2, '元气甜水铺', @mid_yuanqi, '元气甜水铺', 140, 978),
(206, '泰奶咸法酪', 20.00, 28.00, '咸甜交织的泰式风味', '/uploads/product/14.jpg', 2, '元气甜水铺', @mid_yuanqi, '元气甜水铺', 100, 756),
(207, '西柚乌龙茶', 18.00, 24.00, '西柚果粒碰撞乌龙茶', '/uploads/product/15.jpg', 2, '元气甜水铺', @mid_yuanqi, '元气甜水铺', 150, 1120),
(208, '杨枝甘露', 22.00, 30.00, '芒果西柚椰奶，经典港式', '/uploads/product/16.jpg', 2, '元气甜水铺', @mid_yuanqi, '元气甜水铺', 120, 1650),

-- 百味面铺 (merchant=百味面铺)
(301, '重庆小面', 15.00, 20.00, '麻辣鲜香，正宗重庆味', '/uploads/product/17.jpg', 3, '百味面铺', @mid_mianpu, '百味面铺', 300, 2100),
(302, '葱油拌面', 12.00, 16.00, '葱香四溢，简单美味', '/uploads/product/18.jpg', 3, '百味面铺', @mid_mianpu, '百味面铺', 280, 1670),
(303, '牛肉拉面', 18.00, 25.00, '手工拉制，汤浓肉香', '/uploads/product/19.jpg', 3, '百味面铺', @mid_mianpu, '百味面铺', 220, 2450),
(304, '热干面', 10.00, 14.00, '芝麻酱香，筋道爽滑', '/uploads/product/20.jpg', 3, '百味面铺', @mid_mianpu, '百味面铺', 350, 1980),
(305, '三丝炒面', 14.00, 19.00, '三丝爆炒，锅气十足', '/uploads/product/1.jpg', 3, '百味面铺', @mid_mianpu, '百味面铺', 240, 1340),
(306, '香菇鸡肉面', 16.00, 22.00, '鲜香菌菇配嫩滑鸡肉', '/uploads/product/2.jpg', 3, '百味面铺', @mid_mianpu, '百味面铺', 260, 1120),
(307, '阳春面', 8.00, 12.00, '清淡鲜美，简单朴实', '/uploads/product/3.jpg', 3, '百味面铺', @mid_mianpu, '百味面铺', 400, 890),
(308, '杂酱面', 13.00, 18.00, '肉酱浓郁，拌面一绝', '/uploads/product/4.jpg', 3, '百味面铺', @mid_mianpu, '百味面铺', 270, 1560),

-- 大众饭点 (merchant=大众饭点)
(401, '番茄鸡蛋饭', 13.00, 18.00, '家常美味，营养均衡', '/uploads/product/5.jpg', 4, '大众饭点', @mid_fandian, '大众饭点', 300, 2340),
(402, '宫保鸡丁饭', 16.00, 22.00, '经典川味，甜辣适口', '/uploads/product/6.jpg', 4, '大众饭点', @mid_fandian, '大众饭点', 250, 1980),
(403, '红烧肉盖饭', 18.00, 25.00, '肥而不腻，入口即化', '/uploads/product/7.jpg', 4, '大众饭点', @mid_fandian, '大众饭点', 200, 2670),
(404, '咖喱鸡饭', 15.00, 21.00, '浓郁咖喱，鸡肉嫩滑', '/uploads/product/8.jpg', 4, '大众饭点', @mid_fandian, '大众饭点', 230, 1750),
(405, '卤肉饭', 17.00, 23.00, '台式卤肉，咸香入味', '/uploads/product/9.jpg', 4, '大众饭点', @mid_fandian, '大众饭点', 180, 2120),
(406, '梅菜扣肉饭', 20.00, 28.00, '肥瘦相间，梅菜飘香', '/uploads/product/10.jpg', 4, '大众饭点', @mid_fandian, '大众饭点', 150, 1430),
(407, '酸辣土豆丝饭', 12.00, 17.00, '酸辣脆爽，下饭神器', '/uploads/product/11.jpg', 4, '大众饭点', @mid_fandian, '大众饭点', 280, 1870),
(408, '鱼香肉丝饭', 15.00, 20.00, '酸甜微辣，经典川味', '/uploads/product/12.jpg', 4, '大众饭点', @mid_fandian, '大众饭点', 220, 2050),

-- 汤成一品 (merchant=汤成一品)
(501, '冬瓜排骨汤', 22.00, 30.00, '清热解暑，排骨酥烂', '/uploads/product/13.jpg', 5, '汤成一品', @mid_tangpin, '汤成一品', 120, 1230),
(502, '番茄豆腐汤', 18.00, 25.00, '酸甜开胃，豆腐嫩滑', '/uploads/product/14.jpg', 5, '汤成一品', @mid_tangpin, '汤成一品', 150, 980),
(503, '花生猪蹄汤', 25.00, 35.00, '胶质丰富，滋补养颜', '/uploads/product/15.jpg', 5, '汤成一品', @mid_tangpin, '汤成一品', 80, 890),
(504, '青菜豆腐汤', 12.00, 16.00, '清淡鲜美，简单健康', '/uploads/product/16.jpg', 5, '汤成一品', @mid_tangpin, '汤成一品', 200, 760),
(505, '酸辣汤', 16.00, 22.00, '酸辣开胃，暖心暖胃', '/uploads/product/17.jpg', 5, '汤成一品', @mid_tangpin, '汤成一品', 180, 1340),
(506, '银耳羹', 18.00, 24.00, '清甜滋润，美容养颜', '/uploads/product/18.jpg', 5, '汤成一品', @mid_tangpin, '汤成一品', 160, 1020),
(507, '玉米排骨汤', 20.00, 28.00, '鲜甜浓郁，营养满分', '/uploads/product/19.jpg', 5, '汤成一品', @mid_tangpin, '汤成一品', 140, 1150),
(508, '紫菜蛋花汤', 10.00, 14.00, '经典家常，清淡可口', '/uploads/product/20.jpg', 5, '汤成一品', @mid_tangpin, '汤成一品', 250, 670),

-- 湘味阁 (merchant=湘味阁)
(601, '剁椒鱼头', 32.00, 45.00, '鲜辣剁椒，鱼肉鲜嫩', '/uploads/product/1.jpg', 6, '湘味阁', @mid_xiange, '湘味阁', 60, 1560),
(602, '湖南臭豆腐', 12.00, 18.00, '闻着臭吃着香，外酥里嫩', '/uploads/product/2.jpg', 6, '湘味阁', @mid_xiange, '湘味阁', 300, 2890),
(603, '金钱蛋', 18.00, 24.00, '香辣入味，下饭一绝', '/uploads/product/3.jpg', 6, '湘味阁', @mid_xiange, '湘味阁', 120, 1340),
(604, '农家一碗香', 22.00, 30.00, '农家风味，香气四溢', '/uploads/product/4.jpg', 6, '湘味阁', @mid_xiange, '湘味阁', 100, 1780),
(605, '啤酒鸭', 28.00, 38.00, '啤酒焖煮，香浓入味', '/uploads/product/5.jpg', 6, '湘味阁', @mid_xiange, '湘味阁', 80, 1120),
(606, '肉末豆角', 16.00, 22.00, '肉末咸香，豆角脆嫩', '/uploads/product/6.jpg', 6, '湘味阁', @mid_xiange, '湘味阁', 200, 1980),
(607, '小炒牛肉', 25.00, 35.00, '香辣嫩滑，锅气十足', '/uploads/product/7.jpg', 6, '湘味阁', @mid_xiange, '湘味阁', 90, 1650);

-- 插入视频数据（12个视频），product_id 关联到实际存在的商品
INSERT INTO video (title, video_url, cover_url, description, product_id, likes, comments, shares) VALUES
('榴莲千层制作过程', '/uploads/video/1.mp4', '/uploads/video/cover_1.jpg', '精选榴莲肉，不添加香精，皮薄馅厚', 106, 9999, 955, 498),
('芝士蛋糕品尝', '/uploads/video/2.mp4', '/uploads/video/cover_2.jpg', '浓郁芝士，入口即化', 107, 5678, 432, 321),
('面包新鲜出炉', '/uploads/video/3.mp4', '/uploads/video/cover_3.jpg', '健康全麦，营养丰富', 203, 8765, 723, 543),
('珍珠奶茶制作', '/uploads/video/4.mp4', '/uploads/video/cover_4.jpg', 'Q弹珍珠，茶香浓郁', 204, 12345, 1123, 876),
('宫保鸡丁制作全过程', '/uploads/video/5.mp4', '/uploads/video/cover_5.jpg', '经典川菜，鸡丁香嫩，花生酥脆', 402, 1256, 89, 234),
('红烧牛肉面教程', '/uploads/video/6.mp4', '/uploads/video/cover_6.jpg', '大块牛肉，软烂入味，面条劲道', 303, 892, 56, 156),
('扬州炒饭大厨版', '/uploads/video/7.mp4', '/uploads/video/cover_7.jpg', '色彩丰富，米饭松软，虾仁鸡蛋完美搭配', 407, 1567, 123, 345),
('酸菜鱼做法教学', '/uploads/video/8.mp4', '/uploads/video/cover_8.jpg', '鱼片嫩滑，酸菜爽口，汤鲜味美', 604, 2103, 167, 389),
('薯条制作技巧', '/uploads/video/9.mp4', '/uploads/video/cover_9.jpg', '金黄酥脆，外酥里嫩', 302, 1876, 145, 278),
('香辣鸡翅秘方', '/uploads/video/10.mp4', '/uploads/video/cover_10.jpg', '外皮酥脆，肉质鲜嫩，辣味适中', 603, 2345, 178, 456),
('鲜榨橙汁教程', '/uploads/video/11.mp4', '/uploads/video/cover_11.jpg', '100%鲜榨，不加水不加糖，自然甜', 205, 1654, 112, 256),
('提拉米苏甜品店版', '/uploads/video/12.mp4', '/uploads/video/cover_12.jpg', '意式经典，绵密细腻，咖啡香浓郁', 104, 1987, 156, 321);

-- 插入校园动态帖子（category_id已更新为5-9匹配小程序）
INSERT INTO post (title, content, image_url, user_id, user_name, view_count, like_count, comment_count, collect_count, category_id, category_name) VALUES
('关于图书馆暑期开放时间调整的通知', '各位同学：根据学校暑期工作安排，图书馆暑期开放时间调整如下：7月1日-8月31日，开放时间：8:00-20:00，请同学们合理安排借阅时间，祝大家暑假愉快！', '/uploads/post/1.jpg', 1, '图书馆', 1256, 89, 23, 45, 5, '校园公告'),
('期末考试安排通知', '各位同学：期末考试将于6月20日-6月30日进行，请携带学生证，遵守考场纪律，提前30分钟入场。祝大家考试顺利！', '/uploads/post/2.jpg', 1, '教务处', 2345, 156, 45, 78, 5, '校园公告'),
('出闲置笔记本电脑', '本人因毕业，出一台MacBook Pro 2020，配置i5/8G/512G，9成新，价格5000元，有意者私信联系！', '/uploads/post/3.jpg', 3, '毕业生小王', 890, 45, 12, 34, 6, '二手交易'),
('出售自行车', '出一辆捷安特自行车，骑了一年，车况良好，适合校园通勤，价格300元，有意者联系。', '/uploads/post/4.jpg', 4, '小明同学', 456, 23, 8, 15, 6, '二手交易'),
('寻物启事：校园卡', '今天下午在图书馆三楼遗失校园卡一张，姓名：张三，学号：2021001，联系电话：13800138000，非常感谢！', '/uploads/post/5.jpg', 3, '张三', 321, 12, 5, 8, 7, '失物招领'),
('捡到钱包一个', '今天在食堂捡到黑色钱包一个，内有身份证和若干现金，请失主联系：13900139000，地点：学生活动中心101室。', '/uploads/post/6.jpg', 4, '志愿者小李', 189, 8, 3, 4, 7, '失物招领'),
('图书馆招暑期兼职', '图书馆暑期招聘兼职学生若干名，岗位：图书整理员，时间：7月-8月，待遇：15元/小时，要求：责任心强，会使用电脑。', '/uploads/post/7.jpg', 1, '图书馆', 567, 34, 15, 22, 8, '兼职招聘'),
('咖啡店招周末兼职', '学校门口咖啡店招周末兼职，岗位：服务员，时间：周六周日9:00-18:00，待遇：18元/小时+提成。', '/uploads/post/8.jpg', 2, '咖啡店', 432, 28, 12, 18, 8, '兼职招聘'),
('校园音乐节报名开始', '一年一度的校园音乐节即将开始！时间：7月15日，地点：体育馆，报名时间：6月10日-6月25日，欢迎有才艺的同学报名！', '/uploads/post/9.jpg', 1, '学生会', 789, 67, 23, 45, 9, '其他'),
('考研经验分享会', '邀请往届考研成功的学长学姐分享经验，时间：6月15日19:00，地点：学术报告厅，欢迎准备考研的同学参加！', '/uploads/post/10.jpg', 1, '学习部', 654, 45, 18, 32, 9, '其他');

-- 插入评论数据
INSERT INTO comment (post_id, user_id, user_name, content, like_count) VALUES
(1, 3, '学生小李', '太好了，终于有通知了', 5),
(1, 4, '考研人', '图书馆开放时间延长了，太棒了！', 8),
(2, 3, '学霸', '感谢通知，已经准备好了', 3),
(3, 4, '想买电脑', '价格能商量吗？', 2),
(3, 3, '路过', '配置不错，有意', 1),
(5, 3, '好心人', '希望早日找到', 4),
(7, 4, '想兼职', '请问需要什么条件？', 2);

-- 插入帖子点赞数据
INSERT INTO like_table (user_id, post_id) VALUES
(3, 1),
(4, 1),
(3, 2),
(4, 3),
(3, 5),
(4, 7),
(3, 9);

-- 插入收藏数据
INSERT INTO collection (user_id, post_id) VALUES
(3, 1),
(4, 2),
(3, 3),
(4, 5),
(3, 7);

-- =============================================
-- 补充表结构（2026年更新）
-- =============================================

-- 视频收藏表
CREATE TABLE IF NOT EXISTS video_collection (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    video_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id),
    FOREIGN KEY (video_id) REFERENCES video(id),
    UNIQUE KEY uk_user_video (user_id, video_id)
);

-- 商品收藏表
CREATE TABLE IF NOT EXISTS product_collection (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id),
    FOREIGN KEY (product_id) REFERENCES product(id),
    UNIQUE KEY uk_user_product (user_id, product_id)
);

-- 视频评论表
CREATE TABLE IF NOT EXISTS video_comment (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    video_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    user_name VARCHAR(50),
    content TEXT NOT NULL,
    like_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (video_id) REFERENCES video(id),
    FOREIGN KEY (user_id) REFERENCES user(id)
);

-- 订单评价表
CREATE TABLE IF NOT EXISTS order_review (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    rating TINYINT NOT NULL COMMENT '评分1-5星',
    content TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (user_id) REFERENCES user(id)
);

-- 操作完成提示
SELECT '数据库初始化完成！' AS result;