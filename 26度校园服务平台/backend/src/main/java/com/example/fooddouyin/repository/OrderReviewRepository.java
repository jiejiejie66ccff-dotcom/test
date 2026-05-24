package com.example.fooddouyin.repository;

import com.example.fooddouyin.entity.OrderReview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface OrderReviewRepository extends JpaRepository<OrderReview, Long> {
    Optional<OrderReview> findByOrderId(Long orderId);
    boolean existsByOrderId(Long orderId);
    void deleteByUserId(Long userId);
}
