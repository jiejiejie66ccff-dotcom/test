package com.example.fooddouyin.dto.request;

import javax.validation.constraints.NotNull;
import javax.validation.constraints.Positive;
import lombok.Data;

@Data
public class CartRequest {
    @NotNull(message = "商品ID不能为空")
    private Long productId;
    
    @Positive(message = "数量必须为正数")
    private Integer quantity = 1;
}
