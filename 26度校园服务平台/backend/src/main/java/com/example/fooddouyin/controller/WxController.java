package com.example.fooddouyin.controller;

import com.example.fooddouyin.config.WxConfig;
import com.example.fooddouyin.dto.response.ApiResponse;
import com.example.fooddouyin.service.WxService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * 微信公众号接口
 *
 * 使用说明：
 * 1. 在微信公众平台 → 设置与开发 → 基本配置 → 服务器配置 中填入：
 *    - URL: http://s34cdea8.natappfree.cc/api/wx/verify
 *    - Token: 与 application.yml 中的 wechat.token 一致
 *    - 消息加解密方式：明文模式
 * 2. 点击「提交」完成验证
 * 3. 访问 /api/wx/menu/create 创建自定义菜单
 */
@RestController
@RequestMapping("/wx")
public class WxController {

    @Autowired
    private WxService wxService;

    @Autowired
    private WxConfig wxConfig;

    /**
     * 微信服务器验证（GET）+ 消息接收（POST）
     * 微信服务器会以 GET 请求发送签名验证，通过后用 POST 推送消息
     */
    @RequestMapping(value = "/verify", method = {RequestMethod.GET, RequestMethod.POST})
    public Object wxVerify(
            @RequestParam(value = "signature", required = false) String signature,
            @RequestParam(value = "timestamp", required = false) String timestamp,
            @RequestParam(value = "nonce", required = false) String nonce,
            @RequestParam(value = "echostr", required = false) String echostr,
            @RequestBody(required = false) String xmlBody) {

        // GET 请求 = 微信服务器校验
        if (xmlBody == null || xmlBody.isEmpty()) {
            boolean valid = wxService.checkSignature(signature, timestamp, nonce, wxConfig.getToken());
            if (valid && echostr != null) {
                return echostr; // 校验成功，原样返回 echostr
            }
            return ResponseEntity.badRequest().body(ApiResponse.error(400, "签名验证失败"));
        }

        // POST 请求 = 用户消息推送
        String replyXml = wxService.handleMsg(xmlBody);
        if (replyXml.isEmpty()) {
            return ""; // 无需回复（如取关事件）
        }
        // 返回 XML 文本回复
        return replyXml;
    }

    /**
     * 创建自定义菜单（手动调用）
     * GET /api/wx/menu/create
     */
    @GetMapping("/menu/create")
    public ResponseEntity<ApiResponse<String>> createMenu() {
        try {
            wxService.createMenu();
            return ResponseEntity.ok(ApiResponse.success("菜单创建成功！请在公众号中查看"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, "创建菜单失败: " + e.getMessage()));
        }
    }

    /**
     * 删除自定义菜单
     * GET /api/wx/menu/delete
     */
    @GetMapping("/menu/delete")
    public ResponseEntity<ApiResponse<String>> deleteMenu() {
        try {
            wxService.deleteMenu();
            return ResponseEntity.ok(ApiResponse.success("菜单删除成功"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(500, "删除菜单失败: " + e.getMessage()));
        }
    }

    /**
     * 获取当前菜单配置
     * GET /api/wx/menu/get
     */
    @GetMapping("/menu/get")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMenu() {
        Map<String, Object> menu = wxService.getMenu();
        return ResponseEntity.ok(ApiResponse.success(menu));
    }

    /**
     * 获取微信配置状态（调试用）
     */
    @GetMapping("/config/status")
    public ResponseEntity<ApiResponse<Object>> configStatus() {
        java.util.Map<String, Object> status = new java.util.HashMap<>();
        status.put("appId", wxConfig.getAppId());
        status.put("token", wxConfig.getToken());
        status.put("baseUrl", wxConfig.getBaseUrl());
        status.put("tokenSet", wxConfig.getToken() != null && !wxConfig.getToken().isEmpty());
        status.put("appIdSet", wxConfig.getAppId() != null && !wxConfig.getAppId().isEmpty());
        return ResponseEntity.ok(ApiResponse.success(status));
    }
}
