package com.example.fooddouyin.controller;

import com.example.fooddouyin.dto.response.ApiResponse;
import com.example.fooddouyin.entity.ProductCollection;
import com.example.fooddouyin.repository.VideoCollectionRepository;
import com.example.fooddouyin.repository.ProductCollectionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * 收藏状态查询/切换接口（H5网页端使用）
 * 注：小程序端收藏操作走 VideoController/PostController/ProductController 自带端点
 */
@RestController
@RequestMapping("/collection")
public class CollectionController {
    
    @Autowired
    private VideoCollectionRepository videoCollectionRepository;
    
    @Autowired
    private ProductCollectionRepository productCollectionRepository;
    
    @GetMapping("/video/status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getVideoCollectStatus(
            @RequestParam Long userId,
            @RequestParam Long videoId) {
        Map<String, Object> result = new HashMap<>();
        result.put("collected", videoCollectionRepository.existsByUserIdAndVideoId(userId, videoId));
        return ResponseEntity.ok(ApiResponse.success(result));
    }
    
    @PostMapping("/product")
    public ResponseEntity<ApiResponse<Map<String, Object>>> toggleProductCollect(
            @RequestParam Long userId,
            @RequestParam Long productId) {
        boolean exists = productCollectionRepository.existsByUserIdAndProductId(userId, productId);
        Map<String, Object> result = new HashMap<>();
        
        if (exists) {
            productCollectionRepository.deleteByUserIdAndProductId(userId, productId);
            result.put("collected", false);
        } else {
            ProductCollection collection = new ProductCollection();
            collection.setUserId(userId);
            collection.setProductId(productId);
            productCollectionRepository.save(collection);
            result.put("collected", true);
        }
        
        return ResponseEntity.ok(ApiResponse.success(result));
    }
    
    @GetMapping("/product/status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getProductCollectStatus(
            @RequestParam Long userId,
            @RequestParam Long productId) {
        Map<String, Object> result = new HashMap<>();
        result.put("collected", productCollectionRepository.existsByUserIdAndProductId(userId, productId));
        return ResponseEntity.ok(ApiResponse.success(result));
    }
}
