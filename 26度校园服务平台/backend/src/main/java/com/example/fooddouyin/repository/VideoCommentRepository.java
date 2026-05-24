package com.example.fooddouyin.repository;

import com.example.fooddouyin.entity.VideoComment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface VideoCommentRepository extends JpaRepository<VideoComment, Long> {
    List<VideoComment> findByVideoIdOrderByCreatedAtDesc(Long videoId);
    void deleteByUserId(Long userId);
}
