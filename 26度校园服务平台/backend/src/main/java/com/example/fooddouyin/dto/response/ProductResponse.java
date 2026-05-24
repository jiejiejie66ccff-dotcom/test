package com.example.fooddouyin.dto.response;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class ProductResponse {
    private Long id;
    private String name;
    private BigDecimal price;
    private BigDecimal originalPrice;
    private String description;
    private String image;
    private Long categoryId;
    private String categoryName;
    private Integer stock;
    private Integer sales;
    private Long merchantId;
    private String merchantName;
    private String status;
}
