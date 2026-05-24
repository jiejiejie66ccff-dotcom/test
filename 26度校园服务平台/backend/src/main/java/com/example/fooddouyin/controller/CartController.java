package com.example.fooddouyin.controller;

import com.example.fooddouyin.dto.request.CartRequest;
import com.example.fooddouyin.dto.response.ApiResponse;
import com.example.fooddouyin.dto.response.CartResponse;
import com.example.fooddouyin.service.CartService;
import javax.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/cart")
public class CartController {
    
    @Autowired
    private CartService cartService;
    
    @GetMapping
    public ResponseEntity<ApiResponse<List<CartResponse>>> getCart(@RequestParam Long userId) {
        List<CartResponse> response = cartService.getCart(userId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
    
    @PostMapping
    public ResponseEntity<ApiResponse<CartResponse>> addToCart(
            @RequestParam Long userId,
            @Valid @RequestBody CartRequest request) {
        CartResponse response = cartService.addToCart(userId, request);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<CartResponse>> updateCart(
            @RequestParam Long userId,
            @PathVariable Long id,
            @RequestParam Integer quantity) {
        CartResponse response = cartService.updateCart(userId, id, quantity);
        if (response == null) {
            return ResponseEntity.ok(ApiResponse.success("已删除", null));
        }
        return ResponseEntity.ok(ApiResponse.success(response));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCart(
            @RequestParam Long userId,
            @PathVariable Long id) {
        cartService.deleteCart(userId, id);
        return ResponseEntity.ok(ApiResponse.success("删除成功", null));
    }
    
    @DeleteMapping
    public ResponseEntity<ApiResponse<Void>> clearCart(@RequestParam Long userId) {
        cartService.clearCart(userId);
        return ResponseEntity.ok(ApiResponse.success("清空成功", null));
    }
}
