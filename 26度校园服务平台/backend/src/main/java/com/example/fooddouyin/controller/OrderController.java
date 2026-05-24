package com.example.fooddouyin.controller;

import com.example.fooddouyin.dto.request.OrderRequest;
import com.example.fooddouyin.dto.response.ApiResponse;
import com.example.fooddouyin.dto.response.OrderResponse;
import com.example.fooddouyin.service.OrderService;
import javax.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/order")
public class OrderController {
    @Autowired
    private OrderService orderService;

    @PostMapping
    public ResponseEntity<ApiResponse<OrderResponse>> createOrder(
            @RequestParam Long userId, @Valid @RequestBody OrderRequest request) {
        OrderResponse response = orderService.createOrder(userId, request);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<OrderResponse>>> getOrders(
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) Long merchantId) {
        List<OrderResponse> response;
        if (merchantId != null) {
            response = orderService.getOrdersByMerchant(merchantId);
        } else {
            response = orderService.getOrders(userId);
        }
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    // 管理员查看所有订单
    @GetMapping("/all")
    public ResponseEntity<ApiResponse<List<OrderResponse>>> getAllOrders() {
        List<OrderResponse> response = orderService.getAllOrders();
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<OrderResponse>> getOrderById(
            @RequestParam Long userId, @PathVariable Long id) {
        OrderResponse response = orderService.getOrderById(userId, id);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/pay")
    public ResponseEntity<ApiResponse<OrderResponse>> payOrder(
            @RequestParam Long userId, @RequestParam String orderNo) {
        OrderResponse response = orderService.payOrder(userId, orderNo);
        return ResponseEntity.ok(ApiResponse.success("支付成功", response));
    }

    @PostMapping("/{id}/pay")
    public ResponseEntity<ApiResponse<OrderResponse>> payOrderById(
            @RequestParam Long userId, @PathVariable Long id) {
        OrderResponse response = orderService.payOrderById(userId, id);
        return ResponseEntity.ok(ApiResponse.success("支付成功", response));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<Void>> cancelOrder(
            @RequestParam Long userId, @PathVariable Long id) {
        orderService.cancelOrder(userId, id);
        return ResponseEntity.ok(ApiResponse.success("取消成功", null));
    }

    @PostMapping("/{id}/ship")
    public ResponseEntity<ApiResponse<Void>> shipOrder(@PathVariable Long id) {
        orderService.shipOrder(id);
        return ResponseEntity.ok(ApiResponse.success("发货成功", null));
    }

    @PostMapping("/{id}/receive")
    public ResponseEntity<ApiResponse<Void>> receiveOrder(
            @RequestParam Long userId, @PathVariable Long id) {
        orderService.receiveOrder(userId, id);
        return ResponseEntity.ok(ApiResponse.success("收货成功", null));
    }

    @PostMapping("/{id}/review")
    public ResponseEntity<ApiResponse<Void>> reviewOrder(
            @RequestParam Long userId, @PathVariable Long id,
            @RequestParam Integer rating, @RequestParam(required = false) String content) {
        orderService.reviewOrder(userId, id, rating, content);
        return ResponseEntity.ok(ApiResponse.success("评价成功", null));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteOrder(
            @RequestParam Long userId, @PathVariable Long id) {
        orderService.deleteOrder(userId, id);
        return ResponseEntity.ok(ApiResponse.success("删除成功", null));
    }
}
