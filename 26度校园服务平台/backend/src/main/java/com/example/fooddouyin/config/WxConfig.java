package com.example.fooddouyin.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;
import lombok.Data;

/**
 * 微信公众号配置（从 application.yml 读取）
 */
@Data
@Component
@ConfigurationProperties(prefix = "wechat")
public class WxConfig {
    /** 公众号 AppID */
    private String appId;
    /** 公众号 AppSecret */
    private String appSecret;
    /** 服务器配置的 Token（与微信公众平台一致） */
    private String token;
    /** 消息加解密密钥（可选） */
    private String encodingAesKey;
    /** 公网访问地址（natapp 隧道地址） */
    private String baseUrl;
}
