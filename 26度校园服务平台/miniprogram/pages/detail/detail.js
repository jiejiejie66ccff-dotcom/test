const app = getApp()
const { getImageUrl, request } = require('../../utils/request.js')

/**
 * 本地视频兜底数据（与 pages/video/video.js 保持一致）
 */
const LOCAL_VIDEOS = [
  { id: 1, title: '经典纽约芝士蛋糕', description: '浓郁芝士，入口即化', userName: '美食探店',
    videoUrl: '/static/uploads/video/1.mp4', coverUrl: '/static/uploads/video/cover_1.jpg', likes: 9999, comments: 955 },
  { id: 2, title: '巴斯克焦香蛋糕', description: '外焦里嫩，醇厚香甜', userName: '甜品研究所',
    videoUrl: '/static/uploads/video/2.mp4', coverUrl: '/static/uploads/video/cover_2.jpg', likes: 5678, comments: 432 },
  { id: 3, title: '重庆小面探店', description: '麻辣鲜香，正宗重庆味', userName: '百味面铺',
    videoUrl: '/static/uploads/video/3.mp4', coverUrl: '/static/uploads/video/cover_3.jpg', likes: 3456, comments: 278 },
  { id: 4, title: '港式杨枝甘露', description: '芒果西柚椰奶，经典港式', userName: '元气甜水铺',
    videoUrl: '/static/uploads/video/4.mp4', coverUrl: '/static/uploads/video/cover_4.jpg', likes: 4321, comments: 389 },
  { id: 5, title: '湘味剁椒鱼头', description: '鲜辣剁椒，鱼肉鲜嫩', userName: '湘味阁',
    videoUrl: '/static/uploads/video/5.mp4', coverUrl: '/static/uploads/video/cover_5.jpg', likes: 2890, comments: 198 },
  { id: 6, title: '日式抹茶千层', description: '层层绵密，茶香悠长', userName: '甜屿蛋糕',
    videoUrl: '/static/uploads/video/6.mp4', coverUrl: '/static/uploads/video/cover_6.jpg', likes: 6234, comments: 512 },
  { id: 7, title: '草莓奶油蛋糕', description: '新鲜草莓，甜美治愈', userName: '甜屿蛋糕',
    videoUrl: '/static/uploads/video/7.mp4', coverUrl: '/static/uploads/video/cover_7.jpg', likes: 7890, comments: 623 },
  { id: 8, title: '芒果流心蛋糕', description: '热带芒果，流心爆浆', userName: '甜屿蛋糕',
    videoUrl: '/static/uploads/video/8.mp4', coverUrl: '/static/uploads/video/cover_8.jpg', likes: 5432, comments: 445 },
  { id: 9, title: '蓝莓芝士慕斯', description: '蓝莓果香，丝滑慕斯', userName: '甜品研究所',
    videoUrl: '/static/uploads/video/9.mp4', coverUrl: '/static/uploads/video/cover_9.jpg', likes: 4567, comments: 367 },
  { id: 10, title: '秘制红烧肉饭', description: '肥瘦相间，酱香浓郁', userName: '大众饭点',
    videoUrl: '/static/uploads/video/10.mp4', coverUrl: '/static/uploads/video/cover_10.jpg', likes: 3210, comments: 256 },
  { id: 11, title: '招牌烧仙草奶茶', description: 'Q弹仙草，香浓奶茶', userName: '元气甜水铺',
    videoUrl: '/static/uploads/video/11.mp4', coverUrl: '/static/uploads/video/cover_11.jpg', likes: 6543, comments: 534 },
  { id: 12, title: '泰绿咸奶酪', description: '清新泰绿，咸香奶盖', userName: '元气甜水铺',
    videoUrl: '/static/uploads/video/12.mp4', coverUrl: '/static/uploads/video/cover_12.jpg', likes: 5123, comments: 423 }
]

Page({
    data: {
        postId: null,
        contentType: 'post',
        post: {},
        comments: [],
        isLiked: false,
        isCollected: false,
        commentContent: '',
        statusBarHeight: 0,
        localPosts: [
            {
                id: 1,
                title: '图书馆暑期开放通知',
                content: '各位同学：图书馆暑期开放时间调整为8:00-20:00，请合理安排借阅时间。',
                imageUrl: getImageUrl('/uploads/post/1.jpg'),
                userName: '图书馆',
                viewCount: 1256,
                likeCount: 89,
                commentCount: 23,
                categoryName: '校园公告'
            },
            {
                id: 2,
                title: '期末考试安排',
                content: '期末考试将于6月20日-6月30日进行，请携带学生证，提前30分钟入场。',
                imageUrl: getImageUrl('/uploads/post/2.jpg'),
                userName: '教务处',
                viewCount: 2345,
                likeCount: 156,
                commentCount: 45,
                categoryName: '校园公告'
            },
            {
                id: 3,
                title: '出闲置笔记本电脑',
                content: '本人因毕业，出一台MacBook Pro 2020，配置i5/8G/512G，9成新，价格5000元。',
                imageUrl: getImageUrl('/uploads/post/3.jpg'),
                userName: '毕业生小王',
                viewCount: 890,
                likeCount: 45,
                commentCount: 12,
                categoryName: '二手交易'
            }
        ],
        localComments: {
            1: [
                { id: 1, userName: '同学A', content: '太好了，终于延长时间了！', createTime: '2024-01-15 10:30' },
                { id: 2, userName: '同学B', content: '希望能多增加一些座位', createTime: '2024-01-15 11:00' },
                { id: 3, userName: '同学C', content: '期末复习有地方去了', createTime: '2024-01-15 12:00' }
            ],
            2: [
                { id: 1, userName: '学霸D', content: '终于等到考试安排了', createTime: '2024-01-15 09:00' },
                { id: 2, userName: '同学E', content: '希望别太紧张', createTime: '2024-01-15 09:30' }
            ],
            3: [
                { id: 1, userName: '有意者F', content: '多少钱？可以议价吗？', createTime: '2024-01-15 14:00' },
                { id: 2, userName: '同学G', content: '配置不错，有意向', createTime: '2024-01-15 15:00' }
            ]
        }
    },

    onLoad(options) {
        const app = getApp()
        this.setData({ statusBarHeight: app.globalData.statusBarHeight })
        if (options && options.id) {
            const type = options.type || 'post'
            this.setData({
                postId: parseInt(options.id),
                contentType: type
            })
            if (type === 'video') {
                this.loadVideo()
                this.loadVideoComments()
            } else {
                this.loadPost()
                this.loadComments()
                this.checkCollectStatus()
            }
        }
    },

    checkCollectStatus() {
        const app = getApp();
        if (!app.globalData.userInfo) return;
        const userId = app.globalData.userInfo.id;
        const postId = this.data.postId;

        // 先从本地缓存检查收藏状态
        const key = `post_collections_${userId}`;
        const localCollections = wx.getStorageSync(key) || [];
        const localCollected = localCollections.some(p => p.id === postId);
        this.setData({ isCollected: localCollected });

        // 再尝试查询后端状态
        request({ url: `/post/${postId}/collect/status?userId=${userId}` })
            .then(result => { this.setData({ isCollected: result }) })
            .catch(() => { /* 后端无此接口时使用本地状态 */ });
    },

    // ========== 帖子相关 ==========
    loadPost() {
        request({ url: `/post/${this.data.postId}` })
            .then(post => {
                post.imageUrl = getImageUrl(post.imageUrl)
                this.setData({ post })
            })
            .catch(() => {
                const post = this.data.localPosts.find(p => p.id === this.data.postId)
                if (post) this.setData({ post })
            })
    },

    loadComments() {
        request({ url: `/post/${this.data.postId}/comments`, data: { page: 0, size: 20 } })
            .then(result => {
                this.setData({ comments: result.content || result })
            })
            .catch(() => {
                this.setData({ comments: this.data.localComments[this.data.postId] || [] })
            })
    },

    // ========== 视频相关 ==========
    loadVideo() {
        request({ url: `/video/${this.data.postId}`, data: { userId: app.globalData.userInfo ? app.globalData.userInfo.id : undefined } }).then(video => {
            this.setData({
                post: {
                    id: video.id,
                    title: video.title,
                    content: video.description,
                    imageUrl: getImageUrl(video.coverUrl),
                    userName: video.userName || '',
                    likeCount: video.likes || 0,
                    commentCount: video.comments || 0,
                    coverUrl: getImageUrl(video.coverUrl)
                }
            })
        }).catch(() => {
            // 后端失败时使用本地视频数据兜底
            const local = LOCAL_VIDEOS.find(v => v.id === this.data.postId)
            if (local) {
                this.setData({
                    post: {
                        id: local.id,
                        title: local.title,
                        content: local.description,
                        imageUrl: getImageUrl(local.coverUrl),
                        userName: local.userName || '',
                        likeCount: local.likes || 0,
                        commentCount: local.comments || 0,
                        coverUrl: getImageUrl(local.coverUrl)
                    }
                })
            } else {
                wx.showToast({ title: '加载失败', icon: 'none' })
            }
        })
    },

    loadVideoComments() {
        request({ url: '/video/comment', data: { videoId: this.data.postId } }).then(res => {
            this.setData({ comments: Array.isArray(res) ? res : (res && res.content || []) })
        }).catch(() => {
            this.setData({ comments: [] })
        })
    },

    // ========== 通用操作（根据 contentType 路由 API）==========
    toggleLike() {
        if (!app.globalData.userInfo) {
            wx.showToast({ title: '请先登录', icon: 'none' });
            return;
        }
        const id = this.data.postId
        const isVideo = this.data.contentType === 'video'

        request({
            url: isVideo ? `/video/${id}/like?userId=${app.globalData.userInfo.id}` : `/post/${id}/like`,
            method: 'POST',
            data: isVideo ? undefined : { userId: app.globalData.userInfo.id }
        }).then(result => {
            if (isVideo) {
                this.setData({
                    isLiked: result !== undefined ? result : !this.data.isLiked,
                    'post.likeCount': this.data.post.likeCount + (this.data.isLiked ? -1 : 1)
                })
            } else {
                this.setData({
                    isLiked: result.liked,
                    'post.likeCount': result.likeCount
                })
            }
        }).catch(() => {
            this.setData({
                isLiked: !this.data.isLiked,
                'post.likeCount': this.data.isLiked ? this.data.post.likeCount - 1 : this.data.post.likeCount + 1
            })
            wx.showToast({ title: this.data.isLiked ? '取消点赞' : '点赞成功', icon: 'none' })
        })
    },

    toggleCollect() {
        if (!app.globalData.userInfo) {
            wx.showToast({ title: '请先登录', icon: 'none' });
            return;
        }

        const userId = app.globalData.userInfo.id;
        const post = this.data.post;
        const id = this.data.postId;
        const isVideo = this.data.contentType === 'video';
        const key = `post_collections_${userId}`;
        let collections = wx.getStorageSync(key) || [];
        const wasCollected = this.data.isCollected;
        const nowCollected = !wasCollected;

        // 先更新本地缓存
        if (nowCollected) {
            if (!collections.some(p => p.id === id)) {
                collections.push({
                    id, type: isVideo ? 'video' : 'post',
                    title: post.title || '',
                    content: post.content || '',
                    imageUrl: post.imageUrl || '',
                    userName: post.userName || '',
                    likeCount: post.likeCount || 0
                });
            }
            wx.showToast({ title: '收藏成功', icon: 'success' });
        } else {
            collections = collections.filter(p => p.id !== id);
            wx.showToast({ title: '取消收藏', icon: 'none' });
        }
        wx.setStorageSync(key, collections);

        this.setData({
            isCollected: nowCollected,
            'post.collectCount': (post.collectCount || 0) + (nowCollected ? 1 : -1)
        });

        // 后端同步
        request({
            url: isVideo ? `/video/${id}/collect?userId=${userId}` : `/post/${id}/collect`,
            method: 'POST',
            data: isVideo ? undefined : { userId }
        }).then(result => {
            if (result !== undefined) {
                this.setData({ isCollected: !!result })
            }
        }).catch(() => {})
    },

    sharePost() {
        wx.showToast({ title: '分享功能开发中', icon: 'none' });
    },

    openComment() {
        wx.pageScrollTo({ selector: '.comment-section', duration: 300 });
    },

    onCommentInput(e) {
        this.setData({ commentContent: e.detail.value });
    },

    submitComment() {
        if (!app.globalData.userInfo) {
            wx.showToast({ title: '请先登录', icon: 'none' });
            return;
        }

        const content = this.data.commentContent;
        if (!content.trim()) {
            wx.showToast({ title: '请输入评论内容', icon: 'none' });
            return;
        }

        const userId = app.globalData.userInfo.id;
        const userName = app.globalData.userInfo.nickname || app.globalData.userInfo.username;
        const postId = this.data.postId;
        const isVideo = this.data.contentType === 'video';

        // 视频评论用 query params，帖子评论用 body
        request({
            url: isVideo ? `/video/comment?videoId=${postId}&userId=${userId}&userName=${encodeURIComponent(userName)}&content=${encodeURIComponent(content)}` : `/post/${postId}/comment`,
            method: 'POST',
            data: isVideo ? undefined : { userId, content, userName }
        }).then(() => {
            wx.showToast({ title: '评论成功', icon: 'success' })
            this.setData({ commentContent: '' })
            if (isVideo) {
                this.loadVideoComments()
            } else {
                this.loadComments()
            }
            this.setData({ 'post.commentCount': this.data.post.commentCount + 1 })
        }).catch(() => {
            const newComment = {
                id: Date.now(),
                userName,
                content,
                createTime: '刚刚'
            }
            this.setData({
                comments: [...this.data.comments, newComment],
                commentContent: '',
                'post.commentCount': this.data.post.commentCount + 1
            })
            wx.showToast({ title: '评论成功', icon: 'success' })
        })
    },

    formatTime(dateStr) {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const now = new Date();
        const diff = now - date;

        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return '刚刚';
        if (minutes < 60) return `${minutes}分钟前`;
        if (hours < 24) return `${hours}小时前`;
        if (days < 30) return `${days}天前`;

        return `${date.getMonth() + 1}/${date.getDate()}`;
    },

    goBack: function () {
        wx.navigateBack({
            delta: 1
        });
    },

    onPullDownRefresh() {
        if (this.data.contentType === 'video') {
            this.loadVideo()
            this.loadVideoComments()
        } else {
            this.loadPost()
            this.loadComments()
            this.checkCollectStatus()
        }
        wx.stopPullDownRefresh()
    }
});
