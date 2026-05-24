package com.example.fooddouyin.service.impl;

import com.example.fooddouyin.dto.request.CartRequest;
import com.example.fooddouyin.dto.response.CartResponse;
import com.example.fooddouyin.entity.Cart;
import com.example.fooddouyin.entity.Product;
import com.example.fooddouyin.exception.BusinessException;
import com.example.fooddouyin.repository.CartRepository;
import com.example.fooddouyin.repository.ProductRepository;
import com.example.fooddouyin.service.CartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CartServiceImpl implements CartService {

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private ProductRepository productRepository;

    @Override
    public List<CartResponse> getCart(Long userId) {
        return cartRepository.findByUserId(userId).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public CartResponse addToCart(Long userId, CartRequest request) {
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new BusinessException(404, "商品不存在"));

        Cart cart = cartRepository.findByUserIdAndProductId(userId, request.getProductId())
                .orElse(new Cart());

        if (cart.getId() == null) {
            cart.setUserId(userId);
            cart.setProductId(request.getProductId());
            cart.setQuantity(request.getQuantity());
        } else {
            cart.setQuantity(cart.getQuantity() + request.getQuantity());
        }

        cart = cartRepository.save(cart);
        return convertToResponse(cart);
    }

    @Override
    @Transactional
    public CartResponse updateCart(Long userId, Long cartId, Integer quantity) {
        Cart cart = cartRepository.findById(cartId)
                .orElseThrow(() -> new BusinessException(404, "购物车项不存在"));

        if (!cart.getUserId().equals(userId)) {
            throw new BusinessException(403, "无权操作");
        }

        if (quantity <= 0) {
            cartRepository.delete(cart);
            return null;
        }

        cart.setQuantity(quantity);
        cart = cartRepository.save(cart);
        return convertToResponse(cart);
    }

    @Override
    @Transactional
    public void deleteCart(Long userId, Long cartId) {
        Cart cart = cartRepository.findById(cartId)
                .orElseThrow(() -> new BusinessException(404, "购物车项不存在"));

        if (!cart.getUserId().equals(userId)) {
            throw new BusinessException(403, "无权操作");
        }

        cartRepository.delete(cart);
    }

    @Override
    @Transactional
    public void clearCart(Long userId) {
        cartRepository.deleteByUserId(userId);
    }

    private CartResponse convertToResponse(Cart cart) {
        CartResponse response = new CartResponse();
        response.setId(cart.getId());
        response.setProductId(cart.getProductId());
        response.setQuantity(cart.getQuantity());
        response.setSelected(cart.getSelected() == 1);

        productRepository.findById(cart.getProductId()).ifPresent(product -> {
            response.setProductName(product.getName());
            response.setProductImage(formatUrl(product.getImage()));
            response.setPrice(product.getPrice());
            response.setTotal(product.getPrice().multiply(BigDecimal.valueOf(cart.getQuantity())));
        });

        return response;
    }

    private String formatUrl(String path) {
        if (path == null || path.isEmpty()) {
            return "";
        }
        if (path.startsWith("http://") || path.startsWith("https://")) {
            return path;
        }
        if (!path.startsWith("/")) {
            path = "/" + path;
        }
        // 返回相对路径，前端 getImageUrl() 统一处理路径转换
        return path;
    }
}
