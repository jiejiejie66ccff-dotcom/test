package com.example.fooddouyin.repository;

import com.example.fooddouyin.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);
    Order findByOrderNo(String orderNo);
    List<Order> findByIdIn(List<Long> ids);
    void deleteByUserId(Long userId);
}
