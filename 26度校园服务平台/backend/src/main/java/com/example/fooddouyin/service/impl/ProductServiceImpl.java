package com.example.fooddouyin.service.impl;

import com.example.fooddouyin.dto.response.ProductResponse;
import com.example.fooddouyin.entity.Category;
import com.example.fooddouyin.entity.Product;
import com.example.fooddouyin.exception.BusinessException;
import com.example.fooddouyin.repository.CategoryRepository;
import com.example.fooddouyin.repository.ProductRepository;
import com.example.fooddouyin.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProductServiceImpl implements ProductService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Override
    public List<ProductResponse> getAllProducts() {
        return productRepository.findByStatus(1).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ProductResponse> getProductsByCategory(Long categoryId) {
        return productRepository.findByCategoryId(categoryId).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public ProductResponse getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "商品不存在"));
        return convertToResponse(product);
    }

    @Override
    public List<ProductResponse> getHotProducts() {
        return productRepository.findByStatusOrderBySalesDesc(1).stream()
                .limit(10)
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ProductResponse> getNewProducts() {
        return productRepository.findByStatusOrderByCreatedAtDesc(1).stream()
                .limit(10)
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }
    
    @Override
    public List<ProductResponse> searchProducts(String keyword) {
        return productRepository.findByNameContaining(keyword).stream()
                .filter(p -> p.getStatus() == 1)
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }
    
    @Override
    public ProductResponse createProduct(ProductResponse request) {
        Product product = new Product();
        product.setName(request.getName());
        product.setPrice(request.getPrice());
        product.setOriginalPrice(request.getOriginalPrice());
        product.setDescription(request.getDescription());
        product.setImage(request.getImage());
        product.setStock(request.getStock() != null ? request.getStock() : 0);
        product.setSales(0);
        product.setStatus(0); // 默认待审核

        // 兼容：categoryName 或 categoryId
        if (request.getCategoryId() != null) {
            product.setCategoryId(request.getCategoryId());
        }
        if (request.getCategoryName() != null && !request.getCategoryName().isEmpty()) {
            Category cat = categoryRepository.findByName(request.getCategoryName());
            if (cat != null) {
                product.setCategoryId(cat.getId());
                product.setCategoryName(cat.getName());
            } else {
                product.setCategoryName(request.getCategoryName());
            }
        }

        // 商家信息
        if (request.getMerchantId() != null) {
            product.setMerchantId(request.getMerchantId());
        }
        if (request.getMerchantName() != null) {
            product.setMerchantName(request.getMerchantName());
        }
        
        product = productRepository.save(product);
        return convertToResponse(product);
    }
    
    @Override
    public List<ProductResponse> getPendingProducts() {
        return productRepository.findByStatus(0).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }
    
    @Override
    public void auditProduct(Long id, Integer status) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "商品不存在"));
        product.setStatus(status);
        productRepository.save(product);
    }

    @Override
    public List<ProductResponse> getProductsByMerchant(Long merchantId) {
        return productRepository.findByMerchantIdOrderByCreatedAtDesc(merchantId).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public void deleteProduct(Long id, Long merchantId) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "商品不存在"));
        if (!product.getMerchantId().equals(merchantId)) {
            throw new BusinessException(403, "无权删除此商品");
        }
        productRepository.delete(product);
    }

    private ProductResponse convertToResponse(Product product) {
        ProductResponse response = new ProductResponse();
        response.setId(product.getId());
        response.setName(product.getName());
        response.setPrice(product.getPrice());
        response.setOriginalPrice(product.getOriginalPrice());
        response.setDescription(product.getDescription());
        response.setImage(product.getImage());
        response.setCategoryId(product.getCategoryId());
        response.setCategoryName(product.getCategoryName());
        response.setStock(product.getStock());
        response.setSales(product.getSales());
        response.setMerchantId(product.getMerchantId());
        response.setMerchantName(product.getMerchantName());

        // 如果没有 categoryName，从分类表查
        if (response.getCategoryName() == null && product.getCategoryId() != null) {
            categoryRepository.findById(product.getCategoryId())
                    .ifPresent(category -> response.setCategoryName(category.getName()));
        }

        return response;
    }
}
