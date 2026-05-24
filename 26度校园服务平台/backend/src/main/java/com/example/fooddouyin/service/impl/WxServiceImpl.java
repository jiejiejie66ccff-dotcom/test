package com.example.fooddouyin.service.impl;

import com.example.fooddouyin.config.WxConfig;
import com.example.fooddouyin.service.WxService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import javax.xml.parsers.DocumentBuilder;
import javax.xml.parsers.DocumentBuilderFactory;
import org.w3c.dom.Document;
import org.w3c.dom.Element;
import org.w3c.dom.Node;
import org.w3c.dom.NodeList;
import org.xml.sax.InputSource;
import java.io.StringReader;
import java.security.MessageDigest;
import java.util.*;

/**
 * 微信公众号服务实现
 * - 服务器验证签名校验（SHA1）
 * - 消息接收与自动回复（文本/图片/事件）
 * - 自定义菜单管理
 */
@Service
public class WxServiceImpl implements WxService {

    @Autowired
    private WxConfig wxConfig;

    // ======================== 1. 签名校验 ========================

    @Override
    public boolean checkSignature(String signature, String timestamp, String nonce, String token) {
        if (signature == null || timestamp == null || nonce == null) return false;
        try {
            // 将 token、timestamp、nonce 三个参数进行字典序排序
            String[] arr = {token, timestamp, nonce};
            Arrays.sort(arr);
            StringBuilder sb = new StringBuilder();
            for (String s : arr) {
                sb.append(s);
            }
            // 拼接后做 SHA1 加密
            MessageDigest md = MessageDigest.getInstance("SHA1");
            byte[] digest = md.digest(sb.toString().getBytes("UTF-8"));
            StringBuilder hex = new StringBuilder();
            for (byte b : digest) {
                hex.append(String.format("%02x", b));
            }
            return hex.toString().equalsIgnoreCase(signature);
        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }

    // ======================== 2. 消息处理与自动回复 ========================

    @Override
    public String handleMsg(String xmlBody) {
        Map<String, String> msgMap = parseXml(xmlBody);
        if (msgMap.isEmpty()) return "";

        String msgType = msgMap.getOrDefault("MsgType", "");
        String fromUser = msgMap.getOrDefault("FromUserName", "");
        String toUser = msgMap.getOrDefault("ToUserName", "");
        long createTime = System.currentTimeMillis() / 1000;

        switch (msgType.toLowerCase()) {
            case "text":
                return handleTextMessage(fromUser, toUser, createTime, msgMap);
            case "event":
                return handleEventMessage(fromUser, toUser, createTime, msgMap);
            case "image":
                return buildTextReply(fromUser, toUser, createTime,
                        "收到你的图片啦！📸 欢迎使用26度校园服务平台~\n\n" +
                        "你可以发送：\n• \"点餐\" — 浏览校园美食\n• " +
                        "\"集市\" — 查看校园动态\n• \"地图\" — 校园导航\n• " +
                        "\"订单\" — 查询我的订单\n\n" +
                        "或直接输入你想搜索的内容！");
            default:
                return buildTextReply(fromUser, toUser, createTime,
                        "感谢关注26度校园服务平台！❤️\n\n" +
                        "发送「帮助」查看可用指令。");
        }
    }

    /**
     * 处理文本消息（关键词自动回复）
     */
    private String handleTextMessage(String fromUser, String toUser, long createTime,
                                      Map<String, String> msgMap) {
        String content = msgMap.getOrDefault("Content", "").trim().toLowerCase();

        switch (content) {
            case "你好":
            case "您好":
            case "hi":
            case "hello":
                return buildTextReply(fromUser, toUser, createTime,
                        "你好呀！👋 欢迎来到26度校园服务平台！\n\n" +
                        "我是校园小助手，有什么可以帮你的？");

            case "点餐":
            case "美食":
            case "外卖":
            case "食堂":
                return buildTextReply(fromUser, toUser, createTime,
                        "🍔 【校园美食】\n\n" +
                        "我们有以下品类：\n" +
                        "1️⃣ 蛋糕甜品\n2️⃣ 饮品奶茶\n3️⃣ 经典面条\n4️⃣ 营养盖饭\n5️⃣ 养生汤品\n6️⃣ 特色湘菜\n\n" +
                        "💡 打开小程序「点餐」Tab 即可浏览下单哦~");

            case "集市":
            case "二手":
            case "失物":
            case "兼职":
            case "公告":
                return buildTextReply(fromUser, toUser, createTime,
                        "📢 【校园集市】\n\n" +
                        "包含四大板块：\n" +
                        "📋 校园公告 — 最新通知一手掌握\n" +
                        "🔄 二手交易 — 闲置物品循环利用\n" +
                        "🔍 失物招领 — 寻找丢失物品/归还拾到物品\n" +
                        "💼 兼职招聘 — 校园勤工俭学机会\n\n" +
                        "💡 进入小程序「校园集市」即可浏览和发布~");

            case "地图":
            case "导航":
            case "位置":
                return buildTextReply(fromUser, toUser, createTime,
                        "🗺️ 【校园地图】\n\n" +
                        "支持功能：\n" +
                        "📍 定位当前位置\n" +
                        "🏫 分类搜索：食堂 / 宿舍 / 教学楼\n" +
                        "✏️ 自定义添加地点\n\n" +
                        "💡 进入小程序「首页」或「我的」页面可找到地图入口~");

            case "订单":
            case "我的订单":
                return buildTextReply(fromUser, toUser, createTime,
                        "📦 【我的订单】\n\n" +
                        "打开小程序「我的」页面，点击「我的订单」即可查看：\n" +
                        "• 待支付订单\n" +
                        "• 待发货订单\n" +
                        "• 待收货订单\n" +
                        "• 已完成订单\n\n" +
                        "💡 商家可在订单页面一键发货哦~");

            case "帮助":
            case "help":
            case "?":
            case "？":
            case "菜单":
                return buildTextReply(fromUser, toUser, createTime,
                        "🤖 【26度校园平台 · 帮助中心】\n\n" +
                        "━━━ 功能指引 ━━━\n" +
                        "发送 「点餐」→ 浏览美食商城\n" +
                        "发送 「集市」→ 校园动态广场\n" +
                        "发送 「地图」→ 校园导航服务\n" +
                        "发送 「订单」→ 订单查询说明\n" +
                        "发送 「关于」→ 平台简介\n\n" +
                        "━━━ 快捷回复 ━━━\n" +
                        "其他任意文字 → 我会尽力回答你~\n\n" +
                        "🌐 小程序已上线，欢迎体验！");

            case "关于":
            case "介绍":
            case "简介":
                return buildTextReply(fromUser, toUser, createTime,
                        "🏫 【关于26度校园平台】\n\n" +
                        "一款仿抖音风格的校园生活服务小程序，集以下功能于一体：\n\n" +
                        "🎬 短视频 — 刷视频、点赞收藏\n" +
                        "🍽️ 点餐商城 — 在线订餐、扫码点餐\n" +
                        "📢 校园集市 — 公告/二手/失物/兼职\n" +
                        "🗺️ 校园地图 — 导航+自定义地点\n" +
                        "👥 用户系统 — 用户/商家/管理员三角色\n\n" +
                        "技术栈：微信小程序 + Spring Boot + MySQL\n" +
                        "© 2025-2026 项目实训作品");

            default:
                // 默认智能回复
                if (content.contains("作业") || content.contains("项目") || content.contains("实训")) {
                    return buildTextReply(fromUser, toUser, createTime,
                            "📚 关于项目实训：\n\n" +
                            "本项目为课程实训作品——「26度校园服务平台」\n" +
                            "技术栈：微信小程序原生 + Spring Boot + JPA + MySQL\n\n" +
                            "如有问题请联系开发者~ 😊");
                }
                return buildTextReply(fromUser, toUser, createTime,
                        "收到你的消息：「" + msgMap.get("Content") + "」\n\n" +
                        "🤔 这个关键词我还不太理解，试试发送「帮助」查看可用指令吧！");
        }
    }

    /**
     * 处理事件消息（关注/取消关注/菜单点击等）
     */
    private String handleEventMessage(String fromUser, String toUser, long createTime,
                                       Map<String, String> msgMap) {
        String event = msgMap.getOrDefault("Event", "");

        switch (event.toLowerCase()) {
            case "subscribe":
                // 关注公众号时自动回复
                return buildTextReply(fromUser, toUser, createTime,
                        "🎉 欢迎关注【26度校园服务平台】！\n\n" +
                        "这里是你的校园生活小助手，提供以下服务：\n\n" +
                        "🍔 点餐美食 — 6大品类任你选\n" +
                        "🎬 短视频刷一刷 — 抖音同款体验\n" +
                        "📢 校园集市 — 二手/失物/兼职/公告\n" +
                        "🗺️ 校园地图 — 导航不迷路\n\n" +
                        "💡 发送「帮助」获取更多功能指引\n" +
                        "👇 点击下方菜单可直接进入小程序");

            case "unsubscribe":
                return ""; // 取消关注，无需回复

            case "click":
                // 菜单点击事件
                String eventKey = msgMap.getOrDefault("EventKey", "");
                return handleMenuClick(fromUser, toUser, createTime, eventKey);

            case "view":
                return ""; // 跳转链接，无需回复

            default:
                return "";
        }
    }

    /**
     * 处理自定义菜单点击事件
     */
    private String handleMenuClick(String fromUser, String toUser, long createTime,
                                   String eventKey) {
        switch (eventKey) {
            case "MENU_FOOD":
                return buildTextReply(fromUser, toUser, createTime,
                        "🍔 【点餐指南】\n\n打开小程序 → 点击底部「点餐」Tab → 选择分类 → 加入购物车 → 下单支付\n\n" +
                        "祝您用餐愉快！😋");
            case "MENU_MARKET":
                return buildTextReply(fromUser, toUser, createTime,
                        "📢 【校园集市】\n\n打开小程序 → 点击底部「集市」Tab → 选择分类板块 → 浏览/发布内容\n\n" +
                        "发帖需要先登录哦~ 📝");
            case "MENU_MAP":
                return buildTextReply(fromUser, toUser, createTime,
                        "🗺️ 【校园地图】\n\n小程序首页或「我的」页面均可找到地图入口。\n" +
                        "支持定位、按分类搜索（食堂/宿舍/教学楼）、添加自定义地点。\n\n" +
                        "迷路？找我就对啦！🧭");
            case "MENU_HELP":
                return buildTextReply(fromUser, toUser, createTime,
                        "🤖 【帮助中心】\n\n" +
                        "常用快捷词：\n" +
                        "• 发送「点餐」— 了解点餐流程\n" +
                        "• 发送「集市」— 了解校园集市\n" +
                        "• 发送「地图」— 了解校园地图\n" +
                        "• 发送「订单」— 订单查询说明\n" +
                        "• 发送「关于」— 平台简介\n\n" +
                        "也可以直接输入任意文字和我聊天~");
            default:
                return buildTextReply(fromUser, toUser, createTime,
                        "你点击了菜单：" + eventKey + "\n感谢使用26度校园平台！");
        }
    }

    // ======================== 3. XML 解析 ========================

    /**
     * 解析微信推送的 XML 消息体为 Map
     */
    private Map<String, String> parseXml(String xmlBody) {
        Map<String, String> map = new HashMap<>();
        try {
            DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
            DocumentBuilder builder = factory.newDocumentBuilder();
            Document doc = builder.parse(new InputSource(new StringReader(xmlBody)));
            Element root = doc.getDocumentElement();
            // 遍历所有子节点
            NodeList nodes = root.getChildNodes();
            for (int i = 0; i < nodes.getLength(); i++) {
                Node node = nodes.item(i);
                if (node.getNodeType() == Element.ELEMENT_NODE) {
                    map.put(node.getNodeName(), node.getTextContent());
                }
            }
        } catch (Exception e) {
            System.err.println("XML 解析失败: " + e.getMessage());
        }
        return map;
    }

    /**
     * 构建文本回复的 XML
     */
    private String buildTextReply(String fromUser, String toUser, long createTime,
                                  String content) {
        return "<xml>\n" +
                "<ToUserName><![CDATA[" + fromUser + "]]></ToUserName>\n" +
                "<FromUserName><![CDATA[" + toUser + "]]></FromUserName>\n" +
                "<CreateTime>" + createTime + "</CreateTime>\n" +
                "<MsgType><![CDATA[text]]></MsgType>\n" +
                "<Content><![CDATA[" + content + "]]></Content>\n" +
                "</xml>";
    }

    // ======================== 4. 自定义菜单管理 ========================

    @Override
    public void createMenu() {
        try {
            // 先获取 access_token
            String accessToken = getAccessToken();
            String url = "https://api.weixin.qq.com/cgi-bin/menu/create?access_token=" + accessToken;

            // 构建菜单 JSON
            String menuJson = buildMenuJson();
            String result = httpPost(url, menuJson);
            System.out.println("创建菜单结果: " + result);
        } catch (Exception e) {
            System.err.println("创建菜单失败: " + e.getMessage());
            e.printStackTrace();
        }
    }

    @Override
    public void deleteMenu() {
        try {
            String accessToken = getAccessToken();
            String url = "https://api.weixin.qq.com/cgi-bin/menu/delete?access_token=" + accessToken;
            String result = httpGet(url);
            System.out.println("删除菜单结果: " + result);
        } catch (Exception e) {
            System.err.println("删除菜单失败: " + e.getMessage());
        }
    }

    @Override
    public Map<String, Object> getMenu() {
        try {
            String accessToken = getAccessToken();
            String url = "https://api.weixin.qq.com/cgi-bin/menu/get?access_token=" + accessToken;
            String result = httpGet(url);
            Map<String, Object> resp = new HashMap<>();
            resp.put("raw", result);
            resp.put("success", !result.contains("errcode"));
            return resp;
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return error;
        }
    }

    /**
     * 构建自定义菜单 JSON
     */
    private String buildMenuJson() {
        String baseUrl = wxConfig.getBaseUrl();

        return "{\n" +
                "  \"button\": [\n" +
                "    {\n" +
                "      \"name\": \"点餐\",\n" +
                "      \"sub_button\": [\n" +
                "        {\n" +
                "          \"type\": \"click\",\n" +
                "          \"name\": \"🍔 点餐指南\",\n" +
                "          \"key\": \"MENU_FOOD\"\n" +
                "        },\n" +
                "        {\n" +
                "          \"type\": \"view\",\n" +
                "          \"name\": \"🛒 去点餐\",\n" +
                "          \"url\": \"" + baseUrl.replace("/api", "") + "/pages/category/category\"\n" +
                "        }\n" +
                "      ]\n" +
                "    },\n" +
                "    {\n" +
                "      \"name\": \"集市\",\n" +
                "      \"sub_button\": [\n" +
                "        {\n" +
                "          \"type\": \"click\",\n" +
                "          \"name\": \"📢 集市介绍\",\n" +
                "          \"key\": \"MENU_MARKET\"\n" +
                "        },\n" +
                "        {\n" +
                "          \"type\": \"view\",\n" +
                "          \"name\": \"📋 去逛逛\",\n" +
                "          \"url\": \"" + baseUrl.replace("/api", "") + "/pages/market/market\"\n" +
                "        }\n" +
                "      ]\n" +
                "    },\n" +
                "    {\n" +
                "      \"name\": \"更多\",\n" +
                "      \"sub_button\": [\n" +
                "        {\n" +
                "          \"type\": \"click\",\n" +
                "          \"name\": \"🗺️ 校园地图\",\n" +
                "          \"key\": \"MENU_MAP\"\n" +
                "        },\n" +
                "        {\n" +
                "          \"type\": \"click\",\n" +
                "          \"name\": \"❓ 帮助中心\",\n" +
                "          \"key\": \"MENU_HELP\"\n" +
                "        },\n" +
                "        {\n" +
                "          \"type\": \"view\",\n" +
                "          \"name\": \"🏠 进入小程序\",\n" +
                "          \"url\": \"" + baseUrl.replace("/api", "") + "/pages/index/index\"\n" +
                "        }\n" +
                "      ]\n" +
                "    }\n" +
                "  ]\n" +
                "}";
    }

    // ======================== 5. 微信 API 工具方法 ========================

    /**
     * 获取 access_token（带简单缓存，有效期2小时）
     */
    private static String cachedToken = null;
    private static long tokenExpireTime = 0;

    private String getAccessToken() throws Exception {
        long now = System.currentTimeMillis();
        if (cachedToken != null && now < tokenExpireTime) {
            return cachedToken;
        }

        String url = "https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential"
                + "&appid=" + wxConfig.getAppId()
                + "&secret=" + wxConfig.getAppSecret();
        String result = httpGet(url);

        System.out.println("微信 access_token 响应: " + result);

        // 先检查是否为错误响应
        if (result.contains("errcode")) {
            throw new RuntimeException("获取 access_token 失败: " + result);
        }

        // 简单解析 JSON 提取 access_token
        int start = result.indexOf("\"access_token\":\"");
        if (start == -1) {
            throw new RuntimeException("解析 access_token 失败，响应内容: " + result);
        }
        start += 16; // 跳过 "access_token":"
        int end = result.indexOf("\"", start);
        cachedToken = result.substring(start, end);

        // 解析 expires_in（通常7200秒），提前5分钟刷新
        int expStart = result.indexOf("\"expires_in\":");
        if (expStart != -1) {
            expStart += 13;
            int expEnd = result.indexOf(",", expStart);
            if (expEnd == -1) expEnd = result.indexOf("}", expStart);
            int expiresIn = Integer.parseInt(result.substring(expStart, expEnd).trim()) - 300;
            tokenExpireTime = now + expiresIn * 1000L;
        } else {
            tokenExpireTime = now + 7000000L; // 默认约2小时
        }

        System.out.println("获取 access_token 成功");
        return cachedToken;
    }

    /** HTTP GET 请求 */
    private static String httpGet(String urlString) throws Exception {
        java.net.URL url = new java.net.URL(urlString);
        java.net.HttpURLConnection conn = (java.net.HttpURLConnection) url.openConnection();
        conn.setRequestMethod("GET");
        conn.setConnectTimeout(10000);
        conn.setReadTimeout(15000);
        StringBuilder sb = new StringBuilder();
        try (java.io.BufferedReader reader = new java.io.BufferedReader(
                new java.io.InputStreamReader(conn.getInputStream(), "UTF-8"))) {
            String line;
            while ((line = reader.readLine()) != null) sb.append(line);
        }
        conn.disconnect();
        return sb.toString();
    }

    /** HTTP POST 请求 */
    private static String httpPost(String urlString, String body) throws Exception {
        java.net.URL url = new java.net.URL(urlString);
        java.net.HttpURLConnection conn = (java.net.HttpURLConnection) url.openConnection();
        conn.setRequestMethod("POST");
        conn.setConnectTimeout(10000);
        conn.setReadTimeout(15000);
        conn.setDoOutput(true);
        conn.setRequestProperty("Content-Type", "application/json; charset=utf-8");

        try (java.io.OutputStream os = conn.getOutputStream()) {
            os.write(body.getBytes("UTF-8"));
            os.flush();
        }

        StringBuilder sb = new StringBuilder();
        try (java.io.BufferedReader reader = new java.io.BufferedReader(
                new java.io.InputStreamReader(conn.getInputStream(), "UTF-8"))) {
            String line;
            while ((line = reader.readLine()) != null) sb.append(line);
        }
        conn.disconnect();
        return sb.toString();
    }
}
