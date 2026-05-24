package com.example.fooddouyin.service.impl;

import com.example.fooddouyin.dto.request.OrderRequest;
import com.example.fooddouyin.dto.response.OrderItemResponse;
import com.example.fooddouyin.dto.response.OrderResponse;
import com.example.fooddouyin.entity.Order;
import com.example.fooddouyin.entity.OrderItem;
import com.example.fooddouyin.entity.OrderReview;
import com.example.fooddouyin.entity.Product;
import com.example.fooddouyin.entity.User;
import com.example.fooddouyin.exception.BusinessException;
import com.example.fooddouyin.repository.OrderItemRepository;
import com.example.fooddouyin.repository.OrderRepository;
import com.example.fooddouyin.repository.OrderReviewRepository;
import com.example.fooddouyin.repository.ProductRepository;
import com.example.fooddouyin.repository.UserRepository;
import com.example.fooddouyin.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class OrderServiceImpl implements OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private OrderReviewRepository orderReviewRepository;

    @Autowired
    private UserRepository userRepository;

    @Override
    @Transactional
    public OrderResponse createOrder(Long userId, OrderRequest request) {
        Order order = new Order();
        order.setOrderNo("ORD" + System.currentTimeMillis());
        order.setUserId(userId);
        order.setStatus(0);
        order.setReceiverName(request.getReceiverName());
        order.setReceiverPhone(request.getReceiverPhone());
        order.setAddress(request.getAddress());

        BigDecimal totalAmount = BigDecimal.ZERO;

        for (OrderRequest.OrderItemRequest itemRequest : request.getItems()) {
            Product product = productRepository.findById(itemRequest.getProductId())
                    .orElseThrow(() -> new BusinessException(404, "商品不存在"));

            if (product.getStock() < itemRequest.getQuantity()) {
                throw new BusinessException(400, "库存不足");
            }

            totalAmount = totalAmount.add(product.getPrice().multiply(BigDecimal.valueOf(itemRequest.getQuantity())));
        }

        order.setTotalAmount(totalAmount);
        order = orderRepository.save(order);

        for (OrderRequest.OrderItemRequest itemRequest : request.getItems()) {
            Product product = productRepository.findById(itemRequest.getProductId()).get();

            OrderItem orderItem = new OrderItem();
            orderItem.setOrderId(order.getId());
            orderItem.setProductId(itemRequest.getProductId());
            orderItem.setQuantity(itemRequest.getQuantity());
            orderItem.setPrice(product.getPrice());
            orderItemRepository.save(orderItem);

            product.setStock(product.getStock() - itemRequest.getQuantity());
            product.setSales(product.getSales() + itemRequest.getQuantity());
            productRepository.save(product);
        }

        return convertToResponse(order);
    }

    @Override
    public OrderResponse getOrderById(Long userId, Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "订单不存在"));

        if (!order.getUserId().equals(userId)) {
            throw new BusinessException(403, "无权查看");
        }

        return convertToResponse(order);
    }

    @Override
    public OrderResponse getOrderByNo(Long userId, String orderNo) {
        Order order = orderRepository.findByOrderNo(orderNo);
        if (order == null) {
            throw new BusinessException(404, "订单不存在");
        }

        if (!order.getUserId().equals(userId)) {
            throw new BusinessException(403, "无权查看");
        }

        return convertToResponse(order);
    }

    @Override
    public List<OrderResponse> getOrders(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<OrderResponse> getOrdersByMerchant(Long merchantId) {
        // 1. 查找该商家所有商品
        List<Product> products = productRepository.findByMerchantIdOrderByCreatedAtDesc(merchantId);
        if (products.isEmpty()) {
            return new ArrayList<>();
        }

        // 2. 获取商品ID列表
        Set<Long> productIds = products.stream().map(Product::getId).collect(Collectors.toSet());

        // 3. 查找包含这些商品的订单项
        List<OrderItem> allItems = orderItemRepository.findAll();
        Set<Long> orderIds = new HashSet<>();
        for (OrderItem item : allItems) {
            if (productIds.contains(item.getProductId())) {
                orderIds.add(item.getOrderId());
            }
        }

        if (orderIds.isEmpty()) {
            return new ArrayList<>();
        }

        // 4. 查询这些订单（去重+按时间倒序）
        List<Order> orders = orderRepository.findByIdIn(new ArrayList<>(orderIds));
        orders.sort((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()));

        return orders.stream().map(this::convertToResponse).collect(Collectors.toList());
    }

    @Override
    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAll(org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "createdAt")).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public OrderResponse payOrder(Long userId, String orderNo) {
        Order order = orderRepository.findByOrderNo(orderNo);
        if (order == null) {
            throw new BusinessException(404, "订单不存在");
        }
        return doPay(userId, order);
    }

    @Override
    @Transactional
    public OrderResponse payOrderById(Long userId, Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "订单不存在"));
        return doPay(userId, order);
    }

    private OrderResponse doPay(Long userId, Order order) {
        if (!order.getUserId().equals(userId)) {
            throw new BusinessException(403, "无权操作");
        }
        if (order.getStatus() != 0) {
            throw new BusinessException(400, "订单状态不允许支付");
        }
        order.setStatus(1);
        order.setPayTime(LocalDateTime.now());
        order = orderRepository.save(order);
        return convertToResponse(order);
    }

    @Override
    @Transactional
    public void cancelOrder(Long userId, Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "订单不存在"));

        if (!order.getUserId().equals(userId)) {
            throw new BusinessException(403, "无权操作");
        }

        if (order.getStatus() != 0) {
            throw new BusinessException(400, "订单状态不允许取消");
        }

        order.setStatus(4);
        orderRepository.save(order);

        List<OrderItem> items = orderItemRepository.findByOrderId(id);
        for (OrderItem item : items) {
            productRepository.findById(item.getProductId()).ifPresent(product -> {
                product.setStock(product.getStock() + item.getQuantity());
                product.setSales(product.getSales() - item.getQuantity());
                productRepository.save(product);
            });
        }
    }

    @Override
    @Transactional
    public void shipOrder(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "订单不存在"));

        if (order.getStatus() != 1) {
            throw new BusinessException(400, "订单状态不允许发货");
        }

        order.setStatus(2);
        order.setShipTime(LocalDateTime.now());
        orderRepository.save(order);
    }

    @Override
    @Transactional
    public void receiveOrder(Long userId, Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "订单不存在"));

        if (!order.getUserId().equals(userId)) {
            throw new BusinessException(403, "无权操作");
        }

        if (order.getStatus() != 2) {
            throw new BusinessException(400, "订单状态不允许收货");
        }

        order.setStatus(3);
        order.setReceiveTime(LocalDateTime.now());
        orderRepository.save(order);
    }

    @Override
    @Transactional
    public void reviewOrder(Long userId, Long id, Integer rating, String content) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "订单不存在"));

        if (!order.getUserId().equals(userId)) {
            throw new BusinessException(403, "无权操作");
        }

        if (order.getStatus() != 3) {
            throw new BusinessException(400, "订单状态不允许评价");
        }

        if (orderReviewRepository.existsByOrderId(id)) {
            throw new BusinessException(400, "订单已评价");
        }

        OrderReview review = new OrderReview();
        review.setOrderId(id);
        review.setUserId(userId);
        review.setRating(rating);
        review.setContent(content);
        orderReviewRepository.save(review);
    }

    @Override
    @Transactional
    public void deleteOrder(Long userId, Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "订单不存在"));
        if (!order.getUserId().equals(userId)) {
            throw new BusinessException(403, "无权操作");
        }
        // 只有已取消或已完成的订单可删除
        if (order.getStatus() != 4 && order.getStatus() != 3) {
            throw new BusinessException(400, "订单状态不允许删除");
        }
        orderItemRepository.deleteByOrderId(id);
        orderRepository.delete(order);
    }

    private OrderResponse convertToResponse(Order order) {
        OrderResponse response = new OrderResponse();
        response.setId(order.getId());
        response.setUserId(order.getUserId());
        // 查询用户名
        userRepository.findById(order.getUserId()).ifPresent(u -> response.setUserName(u.getNickname() != null ? u.getNickname() : u.getUsername()));
        response.setOrderNo(order.getOrderNo());
        response.setTotalAmount(order.getTotalAmount());
        response.setStatus(order.getStatus());
        response.setStatusText(getStatusText(order.getStatus()));
        response.setCreatedAt(order.getCreatedAt());
        response.setPayTime(order.getPayTime());
        response.setShipTime(order.getShipTime());
        response.setReceiveTime(order.getReceiveTime());
        response.setAddress(order.getAddress());
        response.setReceiverName(order.getReceiverName());
        response.setReceiverPhone(order.getReceiverPhone());

        List<OrderItem> items = orderItemRepository.findByOrderId(order.getId());
        response.setItems(items.stream().map(this::convertToItemResponse).collect(Collectors.toList()));

        // 评价信息
        orderReviewRepository.findByOrderId(order.getId()).ifPresent(review -> {
            response.setRating(review.getRating());
            response.setReviewContent(review.getContent());
        });

        return response;
    }

    private OrderItemResponse convertToItemResponse(OrderItem item) {
        OrderItemResponse response = new OrderItemResponse();
        response.setProductId(item.getProductId());
        response.setQuantity(item.getQuantity());
        response.setPrice(item.getPrice());
        response.setTotal(item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())));

        productRepository.findById(item.getProductId()).ifPresent(product -> {
            response.setProductName(product.getName());
            response.setProductImage(product.getImage());
        });

        return response;
    }

    private String getStatusText(Integer status) {
        switch (status) {
            case 0: return "待付款";
            case 1: return "已付款";
            case 2: return "已发货";
            case 3: return "已完成";
            case 4: return "已取消";
            default: return "未知";
        }
    }
}
