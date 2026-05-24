package com.example.fooddouyin.service;

import java.util.Map;

public interface WxService {

    /**
     * 校验服务器验证签名
     * @param signature 微信加密签名
     * @param timestamp 时间戳
     * @param nonce     随机数
     * @param token     配置的 Token
     * @return 是否通过校验
     */
    boolean checkSignature(String signature, String timestamp, String nonce, String token);

    /**
     * 处理微信推送的消息，返回自动回复内容
     * @param xmlBody 微信推送的 XML 消息体
     * @return 回复的 XML 字符串
     */
    String handleMsg(String xmlBody);

    /**
     * 创建自定义菜单
     */
    void createMenu();

    /**
     * 删除自定义菜单
     */
    void deleteMenu();

    /**
     * 获取当前菜单配置
     */
    Map<String, Object> getMenu();
}
