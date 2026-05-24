package com.example.fooddouyin.repository;

import com.example.fooddouyin.entity.LikeRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LikeRecordRepository extends JpaRepository<LikeRecord, Long> {
    Optional<LikeRecord> findByUserIdAndVideoId(Long userId, Long videoId);
    List<LikeRecord> findByUserId(Long userId);
    boolean existsByUserIdAndVideoId(Long userId, Long videoId);
    void deleteByUserId(Long userId);
}
