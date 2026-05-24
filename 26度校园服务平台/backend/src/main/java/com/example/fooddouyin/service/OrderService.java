package com.example.fooddouyin.service;

import com.example.fooddouyin.dto.request.OrderRequest;
import com.example.fooddouyin.dto.response.OrderResponse;
import java.util.List;

public interface OrderService {
    OrderResponse createOrder(Long userId, OrderRequest request);
    OrderResponse getOrderById(Long userId, Long id);
    OrderResponse getOrderByNo(Long userId, String orderNo);
    List<OrderResponse> getOrders(Long userId);
    List<OrderResponse> getOrdersByMerchant(Long merchantId);
    OrderResponse payOrder(Long userId, String orderNo);
    OrderResponse payOrderById(Long userId, Long id);
    void cancelOrder(Long userId, Long id);
    List<OrderResponse> getAllOrders();
    void shipOrder(Long id);
    void receiveOrder(Long userId, Long id);
    void reviewOrder(Long userId, Long id, Integer rating, String content);
    void deleteOrder(Long userId, Long id);
}
