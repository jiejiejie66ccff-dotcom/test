package com.example.fooddouyin.service;

import com.example.fooddouyin.dto.response.ProductResponse;

import java.util.List;

public interface ProductService {
    List<ProductResponse> getAllProducts();

    List<ProductResponse> getProductsByCategory(Long categoryId);

    ProductResponse getProductById(Long id);

    List<ProductResponse> getHotProducts();

    List<ProductResponse> getNewProducts();

    List<ProductResponse> searchProducts(String keyword);

    ProductResponse createProduct(ProductResponse request);

    List<ProductResponse> getPendingProducts();

    void auditProduct(Long id, Integer status);

    List<ProductResponse> getProductsByMerchant(Long merchantId);

    void deleteProduct(Long id, Long merchantId);
}
