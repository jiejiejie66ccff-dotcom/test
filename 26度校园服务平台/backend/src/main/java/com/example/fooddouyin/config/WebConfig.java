package com.example.fooddouyin.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Autowired
    private JwtInterceptor jwtInterceptor;

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(jwtInterceptor)
                .addPathPatterns("/api/**")          // 拦截所有 API 请求
                .excludePathPatterns(
                        "/uploads/**",
                        "/static/**",
                        "/h5img/**",
                        "/api/wx/**"                 // 微信公众号接口免 JWT
                );
    }
    
    @Bean
    public CorsFilter corsFilter() {
        CorsConfiguration config = new CorsConfiguration();
        config.addAllowedOriginPattern("*");
        config.addAllowedHeader("*");
        config.addAllowedMethod("*");
        config.setAllowCredentials(true);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return new CorsFilter(source);
    }
    
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // 映射小程序静态资源目录（uploads）
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations("file:../miniprogram/static/uploads/");
        // 映射小程序静态资源目录（images/products）
        registry.addResourceHandler("/static/images/**")
                .addResourceLocations("file:../miniprogram/static/images/");
        // H5 网页本地图片
        registry.addResourceHandler("/h5img/**")
                .addResourceLocations("file:../h5/images/");
    }
}
