package com.example.fooddouyin.dto.response;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class OrderResponse {
    private Long id;
    private Long userId;
    private String userName;
    private String orderNo;
    private BigDecimal totalAmount;
    private Integer status;
    private String statusText;
    private LocalDateTime createdAt;
    private LocalDateTime payTime;
    private LocalDateTime shipTime;
    private LocalDateTime receiveTime;
    private String address;
    private String receiverName;
    private String receiverPhone;
    private Integer rating;
    private String reviewContent;
    private List<OrderItemResponse> items;
}
