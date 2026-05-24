package com.example.fooddouyin.dto.response;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class CartResponse {
    private Long id;
    private Long productId;
    private String productName;
    private String productImage;
    private BigDecimal price;
    private Integer quantity;
    private Boolean selected;
    private BigDecimal total;
}
