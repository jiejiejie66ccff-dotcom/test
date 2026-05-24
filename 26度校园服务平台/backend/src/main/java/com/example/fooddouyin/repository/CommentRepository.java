package com.example.fooddouyin.repository;

import com.example.fooddouyin.entity.Comment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {
    
    Page<Comment> findByPostIdOrderByCreatedAtDesc(Long postId, Pageable pageable);
    
    List<Comment> findTop20ByPostIdOrderByCreatedAtDesc(Long postId);

    void deleteByUserId(Long userId);
}
