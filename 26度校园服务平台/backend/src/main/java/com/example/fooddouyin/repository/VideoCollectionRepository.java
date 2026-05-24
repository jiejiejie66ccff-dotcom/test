package com.example.fooddouyin.repository;

import com.example.fooddouyin.entity.VideoCollection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface VideoCollectionRepository extends JpaRepository<VideoCollection, Long> {
    List<VideoCollection> findByUserIdOrderByCreatedAtDesc(Long userId);
    boolean existsByUserIdAndVideoId(Long userId, Long videoId);
    void deleteByUserIdAndVideoId(Long userId, Long videoId);
    void deleteByUserId(Long userId);
}
