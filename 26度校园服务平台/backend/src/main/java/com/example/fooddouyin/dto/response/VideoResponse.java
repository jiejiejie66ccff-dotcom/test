package com.example.fooddouyin.dto.response;

import lombok.Data;
import java.util.List;

@Data
public class VideoResponse {
    private Long id;
    private String title;
    private String videoUrl;
    private String coverUrl;
    private String description;
    private ProductResponse product;
    private List<ProductResponse> products;
    private Integer likes;
    private Integer comments;
    private Integer shares;
    private Boolean liked;
    private Boolean collected;
}
