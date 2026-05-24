package com.example.fooddouyin.service;

import com.example.fooddouyin.dto.request.CartRequest;
import com.example.fooddouyin.dto.response.CartResponse;

import java.util.List;

public interface CartService {
    List<CartResponse> getCart(Long userId);
    CartResponse addToCart(Long userId, CartRequest request);
    CartResponse updateCart(Long userId, Long cartId, Integer quantity);
    void deleteCart(Long userId, Long cartId);
    void clearCart(Long userId);
}
