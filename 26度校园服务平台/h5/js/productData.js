/**
 * 商品本地数据（与小程序 productData.js 同步）
 * 用于图片-名称正确匹配的兜底数据
 * 图片使用 H5 本地相对路径（./images/products/xxx），不依赖后端静态资源映射
 */
const PRODUCTS = [
  // ===== 甜屿蛋糕 =====
  { id: 101, name: '巴斯克蛋糕', price: 48, originalPrice: 68, image: './images/products/甜屿蛋糕/巴斯克蛋糕.jpg', sales: 820, description: '焦香外皮，绵密内心，一口沦陷', categoryName: '甜屿蛋糕' },
  { id: 102, name: '草莓蛋糕', price: 52, originalPrice: 72, image: './images/products/甜屿蛋糕/草莓蛋糕.jpg', sales: 756, description: '新鲜草莓搭配轻盈奶油', categoryName: '甜屿蛋糕' },
  { id: 103, name: '蓝莓蛋糕', price: 45, originalPrice: 65, image: './images/products/甜屿蛋糕/蓝莓蛋糕.jpg', sales: 634, description: '酸甜蓝莓与绵软蛋糕的碰撞', categoryName: '甜屿蛋糕' },
  { id: 104, name: '芒果蛋糕', price: 55, originalPrice: 75, image: './images/products/甜屿蛋糕/芒果蛋糕.jpg', sales: 912, description: '泰国芒果，香甜四溢', categoryName: '甜屿蛋糕' },
  { id: 105, name: '抹茶蛋糕', price: 42, originalPrice: 58, image: './images/products/甜屿蛋糕/抹茶蛋糕.jpg', sales: 688, description: '日式抹茶，清新回甘', categoryName: '甜屿蛋糕' },
  { id: 106, name: '巧克力蛋糕', price: 58, originalPrice: 78, image: './images/products/甜屿蛋糕/巧克力蛋糕.jpg', sales: 1056, description: '浓郁可可，丝滑享受', categoryName: '甜屿蛋糕' },
  { id: 107, name: '巧克力芝士', price: 62, originalPrice: 82, image: './images/products/甜屿蛋糕/巧克力芝士.jpg', sales: 870, description: '巧克力与芝士的完美融合', categoryName: '甜屿蛋糕' },
  { id: 108, name: '水蜜桃蛋糕', price: 50, originalPrice: 70, image: './images/products/甜屿蛋糕/水蜜桃蛋糕.jpg', sales: 723, description: '当季水蜜桃，甜蜜多汁', categoryName: '甜屿蛋糕' },

  // ===== 元气甜水铺 =====
  { id: 201, name: '蜜桃乌龙', price: 16, originalPrice: 22, image: './images/products/元气甜水铺/蜜桃乌龙.jpg', sales: 1532, description: '蜜桃清甜配乌龙茶香', categoryName: '元气甜水铺' },
  { id: 202, name: '抹茶奶绿', price: 18, originalPrice: 25, image: './images/products/元气甜水铺/抹茶奶绿.jpg', sales: 1210, description: '抹茶与鲜奶的清爽搭配', categoryName: '元气甜水铺' },
  { id: 203, name: '柠檬绿茶', price: 14, originalPrice: 20, image: './images/products/元气甜水铺/柠檬绿茶.jpg', sales: 1890, description: '鲜切柠檬，清爽解渴', categoryName: '元气甜水铺' },
  { id: 204, name: '烧仙草奶茶', price: 15, originalPrice: 21, image: './images/products/元气甜水铺/烧仙草奶茶.jpg', sales: 1340, description: '滑嫩仙草配香浓奶茶', categoryName: '元气甜水铺' },
  { id: 205, name: '泰绿奶茶', price: 16, originalPrice: 23, image: './images/products/元气甜水铺/泰绿奶茶.jpg', sales: 978, description: '泰式绿茶，浓郁回甘', categoryName: '元气甜水铺' },
  { id: 206, name: '泰奶咸法酪', price: 20, originalPrice: 28, image: './images/products/元气甜水铺/泰奶咸法酪.jpg', sales: 756, description: '咸甜交织的泰式风味', categoryName: '元气甜水铺' },
  { id: 207, name: '西柚乌龙茶', price: 18, originalPrice: 24, image: './images/products/元气甜水铺/西柚乌龙茶.jpg', sales: 1120, description: '西柚果粒碰撞乌龙茶', categoryName: '元气甜水铺' },
  { id: 208, name: '杨枝甘露', price: 22, originalPrice: 30, image: './images/products/元气甜水铺/杨枝甘露.jpg', sales: 1650, description: '芒果西柚椰奶，经典港式', categoryName: '元气甜水铺' },

  // ===== 百味面铺 =====
  { id: 301, name: '重庆小面', price: 15, originalPrice: 20, image: './images/products/百味面铺/重庆小面.jpg', sales: 2100, description: '麻辣鲜香，正宗重庆味', categoryName: '百味面铺' },
  { id: 302, name: '葱油拌面', price: 12, originalPrice: 16, image: './images/products/百味面铺/葱油拌面.jpg', sales: 1670, description: '葱香四溢，简单美味', categoryName: '百味面铺' },
  { id: 303, name: '牛肉拉面', price: 18, originalPrice: 25, image: './images/products/百味面铺/牛肉拉面.jpg', sales: 2450, description: '手工拉制，汤浓肉香', categoryName: '百味面铺' },
  { id: 304, name: '热干面', price: 10, originalPrice: 14, image: './images/products/百味面铺/热干面.jpg', sales: 1980, description: '芝麻酱香，筋道爽滑', categoryName: '百味面铺' },
  { id: 305, name: '三丝炒面', price: 14, originalPrice: 19, image: './images/products/百味面铺/三丝炒面.jpg', sales: 1340, description: '三丝爆炒，锅气十足', categoryName: '百味面铺' },
  { id: 306, name: '香菇鸡肉面', price: 16, originalPrice: 22, image: './images/products/百味面铺/香菇鸡肉面.jpg', sales: 1120, description: '鲜香菌菇配嫩滑鸡肉', categoryName: '百味面铺' },
  { id: 307, name: '阳春面', price: 8, originalPrice: 12, image: './images/products/百味面铺/阳春面.jpg', sales: 890, description: '清淡鲜美，简单朴实', categoryName: '百味面铺' },
  { id: 308, name: '杂酱面', price: 13, originalPrice: 18, image: './images/products/百味面铺/杂酱面.jpg', sales: 1560, description: '肉酱浓郁，拌面一绝', categoryName: '百味面铺' },

  // ===== 大众饭点 =====
  { id: 401, name: '番茄鸡蛋饭', price: 13, originalPrice: 18, image: './images/products/大众饭点/番茄鸡蛋饭.jpg', sales: 2340, description: '家常美味，营养均衡', categoryName: '大众饭点' },
  { id: 402, name: '宫保鸡丁饭', price: 16, originalPrice: 22, image: './images/products/大众饭点/宫保鸡丁饭.jpg', sales: 1980, description: '经典川味，甜辣适口', categoryName: '大众饭点' },
  { id: 403, name: '红烧肉盖饭', price: 18, originalPrice: 25, image: './images/products/大众饭点/红烧肉盖饭.jpg', sales: 2670, description: '肥而不腻，入口即化', categoryName: '大众饭点' },
  { id: 404, name: '咖喱鸡饭', price: 15, originalPrice: 21, image: './images/products/大众饭点/咖喱鸡饭.jpg', sales: 1750, description: '浓郁咖喱，鸡肉嫩滑', categoryName: '大众饭点' },
  { id: 405, name: '卤肉饭', price: 17, originalPrice: 23, image: './images/products/大众饭点/卤肉饭.jpg', sales: 2120, description: '台式卤肉，咸香入味', categoryName: '大众饭点' },
  { id: 406, name: '梅菜扣肉饭', price: 20, originalPrice: 28, image: './images/products/大众饭点/梅菜扣肉饭.jpg', sales: 1430, description: '肥瘦相间，梅菜飘香', categoryName: '大众饭点' },
  { id: 407, name: '酸辣土豆丝饭', price: 12, originalPrice: 17, image: './images/products/大众饭点/酸辣土豆丝饭.jpg', sales: 1870, description: '酸辣脆爽，下饭神器', categoryName: '大众饭点' },
  { id: 408, name: '鱼香肉丝饭', price: 15, originalPrice: 20, image: './images/products/大众饭点/鱼香肉丝饭.jpg', sales: 2050, description: '酸甜微辣，经典川味', categoryName: '大众饭点' },

  // ===== 汤成一品 =====
  { id: 501, name: '冬瓜排骨汤', price: 22, originalPrice: 30, image: './images/products/汤成一品/冬瓜排骨汤（家常版）.jpg', sales: 1230, description: '清热解暑，排骨酥烂', categoryName: '汤成一品' },
  { id: 502, name: '番茄豆腐汤', price: 18, originalPrice: 25, image: './images/products/汤成一品/番茄豆腐金针菇汤.jpg', sales: 980, description: '酸甜开胃，豆腐嫩滑', categoryName: '汤成一品' },
  { id: 503, name: '花生猪蹄汤', price: 25, originalPrice: 35, image: './images/products/汤成一品/花生猪蹄汤.jpg', sales: 890, description: '胶质丰富，滋补养颜', categoryName: '汤成一品' },
  { id: 504, name: '青菜豆腐汤', price: 12, originalPrice: 16, image: './images/products/汤成一品/青菜豆腐汤.jpg', sales: 760, description: '清淡鲜美，简单健康', categoryName: '汤成一品' },
  { id: 505, name: '酸辣汤', price: 16, originalPrice: 22, image: './images/products/汤成一品/酸辣汤.jpg', sales: 1340, description: '酸辣开胃，暖心暖胃', categoryName: '汤成一品' },
  { id: 506, name: '银耳羹', price: 18, originalPrice: 24, image: './images/products/汤成一品/银耳羹.jpg', sales: 1020, description: '清甜滋润，美容养颜', categoryName: '汤成一品' },
  { id: 507, name: '玉米排骨汤', price: 20, originalPrice: 28, image: './images/products/汤成一品/玉米胡萝卜排骨汤.jpg', sales: 1150, description: '鲜甜浓郁，营养满分', categoryName: '汤成一品' },
  { id: 508, name: '紫菜蛋花汤', price: 10, originalPrice: 14, image: './images/products/汤成一品/紫菜蛋花汤.jpg', sales: 670, description: '经典家常，清淡可口', categoryName: '汤成一品' },

  // ===== 湘味阁 =====
  { id: 601, name: '剁椒鱼头', price: 32, originalPrice: 45, image: './images/products/湘味阁/剁椒鱼头.jpg', sales: 1560, description: '鲜辣剁椒，鱼肉鲜嫩', categoryName: '湘味阁' },
  { id: 602, name: '湖南臭豆腐', price: 12, originalPrice: 18, image: './images/products/湘味阁/湖南臭豆腐.jpg', sales: 2890, description: '闻着臭吃着香，外酥里嫩', categoryName: '湘味阁' },
  { id: 603, name: '金钱蛋', price: 18, originalPrice: 24, image: './images/products/湘味阁/金钱蛋.jpg', sales: 1340, description: '香辣入味，下饭一绝', categoryName: '湘味阁' },
  { id: 604, name: '农家一碗香', price: 22, originalPrice: 30, image: './images/products/湘味阁/农家一碗香.jpg', sales: 1780, description: '农家风味，香气四溢', categoryName: '湘味阁' },
  { id: 605, name: '啤酒鸭', price: 28, originalPrice: 38, image: './images/products/湘味阁/啤酒鸭.jpg', sales: 1120, description: '啤酒焖煮，香浓入味', categoryName: '湘味阁' },
  { id: 606, name: '肉末豆角', price: 16, originalPrice: 22, image: './images/products/湘味阁/肉末豆角.jpg', sales: 1980, description: '肉末咸香，豆角脆嫩', categoryName: '湘味阁' },
  { id: 607, name: '小炒牛肉', price: 25, originalPrice: 35, image: './images/products/湘味阁/小炒牛肉.jpg', sales: 1650, description: '香辣嫩滑，锅气十足', categoryName: '湘味阁' }
];

/**
 * 按 ID 或名称查找本地商品（优先 ID 匹配）
 */
function findLocalProduct(idOrName) {
  if (!idOrName) return null;
  if (typeof idOrName === 'number') {
    return PRODUCTS.find(p => p.id === idOrName) || null;
  }
  const numId = parseInt(idOrName);
  if (!isNaN(numId)) {
    const byId = PRODUCTS.find(p => p.id === numId);
    if (byId) return byId;
  }
  return PRODUCTS.find(p => p.name === idOrName || (p.name || '').indexOf(idOrName) > -1 || (idOrName || '').indexOf(p.name) > -1) || null;
}

/**
 * 用本地数据修正后端返回的商品列表（修正图片、名称等信息）
 * 与小程序逻辑一致：本地图片优先
 * 使用 H5 本地相对路径，不依赖后端静态资源映射
 */
function mergeWithLocalData(backendProducts) {
  if (!Array.isArray(backendProducts)) return [];
  return backendProducts.map(bp => {
    const local = findLocalProduct(bp.id) || findLocalProduct(bp.name || bp.productName);
    if (local) {
      return {
        ...bp,
        // 本地数据覆盖图片和名称（确保图文匹配）——使用本地相对路径
        image: local.image,
        name: bp.name || bp.productName || local.name,
        productName: bp.productName || bp.name || local.name,
        productImage: local.image,
        originalPrice: bp.originalPrice || local.originalPrice,
        description: bp.description || local.description,
        categoryName: bp.categoryName || local.categoryName
      };
    }
    return bp;
  });
}

/**
 * 获取单个商品的修正后图片URL（本地相对路径）
 */
function getCorrectedImageUrl(idOrName) {
  const local = findLocalProduct(idOrName);
  return local ? local.image : '';
}

export { PRODUCTS, findLocalProduct, mergeWithLocalData, getCorrectedImageUrl };
