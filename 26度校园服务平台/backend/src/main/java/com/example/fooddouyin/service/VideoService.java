package com.example.fooddouyin.service;

import com.example.fooddouyin.dto.response.VideoResponse;
import java.util.List;

public interface VideoService {
    List<VideoResponse> getAllVideos(Long userId);
    VideoResponse getVideoById(Long id, Long userId);
    void likeVideo(Long userId, Long videoId);
    void unlikeVideo(Long userId, Long videoId);
    void collectVideo(Long userId, Long videoId);
    void uncollectVideo(Long userId, Long videoId);
    List<VideoResponse> getUserVideoCollections(Long userId);
}
