package com.example.fooddouyin.dto.request;

import lombok.Data;

@Data
public class UpdateUserRequest {
    private String nickname;
    private String avatar;
    private String phone;
}
