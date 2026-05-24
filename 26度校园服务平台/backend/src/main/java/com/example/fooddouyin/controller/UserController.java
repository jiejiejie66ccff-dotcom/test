package com.example.fooddouyin.controller;

import com.example.fooddouyin.dto.request.LoginRequest;
import com.example.fooddouyin.dto.request.RegisterRequest;
import com.example.fooddouyin.dto.request.UpdateUserRequest;
import com.example.fooddouyin.dto.response.ApiResponse;
import com.example.fooddouyin.dto.response.UserResponse;
import com.example.fooddouyin.service.UserService;
import javax.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/user")
public class UserController {

    @Autowired
    private UserService userService;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<UserResponse>> register(@Valid @RequestBody RegisterRequest request) {
        UserResponse response = userService.register(request);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<UserResponse>> login(@Valid @RequestBody LoginRequest request) {
        UserResponse response = userService.login(request);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<UserResponse>> getUser(@PathVariable Long id) {
        UserResponse response = userService.getUserById(id);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<UserResponse>> updateUser(
            @PathVariable Long id,
            @RequestBody UpdateUserRequest request) {
        UserResponse response = userService.updateUser(id, request);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    // 获取所有商家列表
    @GetMapping("/merchants")
    public ResponseEntity<ApiResponse<List<UserResponse>>> getMerchants() {
        List<UserResponse> merchants = userService.getMerchants();
        return ResponseEntity.ok(ApiResponse.success(merchants));
    }

    // 管理员：获取所有用户（支持搜索和角色筛选）
    @GetMapping
    public ResponseEntity<ApiResponse<List<UserResponse>>> getAllUsers(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String role) {
        List<UserResponse> users = userService.getAllUsers(keyword, role);
        return ResponseEntity.ok(ApiResponse.success(users));
    }

    // 管理员：删除用户
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    // 管理员：修改用户角色
    @PutMapping("/{id}/role")
    public ResponseEntity<ApiResponse<UserResponse>> updateUserRole(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        UserResponse response = userService.updateUserRole(id, body.get("role"));
        return ResponseEntity.ok(ApiResponse.success(response));
    }
}
