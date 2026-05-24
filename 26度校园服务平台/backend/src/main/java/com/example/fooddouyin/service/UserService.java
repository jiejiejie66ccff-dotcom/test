package com.example.fooddouyin.service;

import com.example.fooddouyin.dto.request.LoginRequest;
import com.example.fooddouyin.dto.request.RegisterRequest;
import com.example.fooddouyin.dto.request.UpdateUserRequest;
import com.example.fooddouyin.dto.response.UserResponse;

import java.util.List;

public interface UserService {
    UserResponse register(RegisterRequest request);
    UserResponse login(LoginRequest request);
    UserResponse getUserById(Long id);
    UserResponse updateUser(Long id, UpdateUserRequest request);
    List<UserResponse> getMerchants();
    List<UserResponse> getAllUsers(String keyword, String role);
    void deleteUser(Long id);
    UserResponse updateUserRole(Long id, String role);
}
