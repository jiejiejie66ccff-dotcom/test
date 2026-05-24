package com.example.fooddouyin.config;

import com.example.fooddouyin.util.JwtUtil;
import io.jsonwebtoken.Claims;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

/**
 * JWT 认证拦截器
 * 从 Authorization header 中提取并验证 JWT token，
 * 将解析出的 userId 注入到 request 属性中供 Controller 使用。
 */
@Component
public class JwtInterceptor implements HandlerInterceptor {

    @Autowired
    private JwtUtil jwtUtil;

    /**
     * 无需登录即可访问的公开接口
     */
    private static final String[] PUBLIC_PATHS = {
        "/api/user/login",
        "/api/user/register",
        "/api/category",
        "/api/product",          // GET 浏览商品（同名路径只做前缀匹配放行）
        "/api/post",             // GET 浏览帖子
        "/api/video",            // GET 浏览视频
        "/api/upload"            // 上传文件（一般也放行）
    };

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response,
                             Object handler) throws Exception {
        // OPTIONS 预检请求放行
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }

        String path = request.getRequestURI();
        String method = request.getMethod();

        // 公开接口直接放行（GET 类型的浏览接口）
        if (isPublicPath(path, method)) {
            return true;
        }

        // 从 Header 中提取 token
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            response.setContentType("application/json;charset=UTF-8");
            response.setStatus(401);
            response.getWriter().write("{\"code\":401,\"message\":\"未登录，请先登录\"}");
            return false;
        }

        String token = authHeader.substring(7);
        try {
            Claims claims = jwtUtil.parseToken(token);
            Long userId = claims.get("userId", Long.class);
            // 将 userId 注入到 request 属性中，Controller 可通过此获取当前用户
            request.setAttribute("currentUserId", userId);
            return true;
        } catch (Exception e) {
            response.setContentType("application/json;charset=UTF-8");
            response.setStatus(401);
            response.getWriter().write("{\"code\":401,\"message\":\"token无效或已过期\"}");
            return false;
        }
    }

    /**
     * 判断是否为公开接口（无需登录）
     */
    private boolean isPublicPath(String path, String method) {
        // GET 请求的浏览类接口放行
        if ("GET".equalsIgnoreCase(method)) {
            return path.startsWith("/api/product/")
                || path.startsWith("/api/post/")
                || path.startsWith("/api/video/")
                || path.startsWith("/api/category")
                || path.equals("/api/product")
                || path.equals("/api/post")
                || path.equals("/api/video");
        }
        // POST 的登录/注册接口放行
        return path.equals("/api/user/login") || path.equals("/api/user/register");
    }
}
