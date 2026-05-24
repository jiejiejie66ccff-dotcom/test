package com.example.fooddouyin.controller;

import com.example.fooddouyin.dto.response.ApiResponse;
import com.example.fooddouyin.dto.response.ProductResponse;
import com.example.fooddouyin.entity.ProductCollection;
import com.example.fooddouyin.repository.ProductCollectionRepository;
import com.example.fooddouyin.repository.ProductRepository;
import com.example.fooddouyin.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/product")
public class ProductController {

    @Autowired
    private ProductService productService;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ProductCollectionRepository productCollectionRepository;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ProductResponse>>> getAllProducts() {
        List<ProductResponse> response = productService.getAllProducts();
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/category/{categoryId}")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> getProductsByCategory(@PathVariable Long categoryId) {
        List<ProductResponse> response = productService.getProductsByCategory(categoryId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    // 查询商家自己的商品（必须在 /{id} 之前，否则 "my" 会被当成长整型ID）
    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> getMyProducts(@RequestParam Long merchantId) {
        List<ProductResponse> response = productService.getProductsByMerchant(merchantId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ProductResponse>> getProductById(@PathVariable Long id) {
        ProductResponse response = productService.getProductById(id);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/hot")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> getHotProducts() {
        List<ProductResponse> response = productService.getHotProducts();
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/new")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> getNewProducts() {
        List<ProductResponse> response = productService.getNewProducts();
        return ResponseEntity.ok(ApiResponse.success(response));
    }
    
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> searchProducts(@RequestParam String keyword) {
        List<ProductResponse> response = productService.searchProducts(keyword);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
    
    @GetMapping("/pending")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> getPendingProducts() {
        List<ProductResponse> products = productService.getPendingProducts();
        return ResponseEntity.ok(ApiResponse.success(products));
    }
    
    @PostMapping
    public ResponseEntity<ApiResponse<ProductResponse>> createProduct(@RequestBody ProductResponse request) {
        ProductResponse response = productService.createProduct(request);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
    
    @PutMapping("/{id}/audit")
    public ResponseEntity<ApiResponse<String>> auditProduct(@PathVariable Long id, @RequestParam Integer status) {
        productService.auditProduct(id, status);
        return ResponseEntity.ok(ApiResponse.success("审核成功"));
    }

    // 商品收藏列表
    @GetMapping("/collections")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> getUserProductCollections(
            @RequestParam Long userId) {
        List<ProductCollection> collections = productCollectionRepository
                .findByUserIdOrderByCreatedAtDesc(userId);
        if (collections.isEmpty()) return ResponseEntity.ok(ApiResponse.success(Collections.emptyList()));
        List<ProductResponse> products = collections.stream()
                .map(c -> productRepository.findById(c.getProductId()).orElse(null))
                .filter(p -> p != null)
                .map(p -> productService.getProductById(p.getId()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(products));
    }

    // 取消商品收藏
    @DeleteMapping("/{id}/collect")
    public ResponseEntity<ApiResponse<String>> removeProductCollect(
            @PathVariable Long id, @RequestParam Long userId) {
        productCollectionRepository.deleteByUserIdAndProductId(userId, id);
        return ResponseEntity.ok(ApiResponse.success("已取消收藏"));
    }

    // 删除商品（商家）
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> deleteProduct(@PathVariable Long id, @RequestParam Long merchantId) {
        productService.deleteProduct(id, merchantId);
        return ResponseEntity.ok(ApiResponse.success("删除成功"));
    }
}
