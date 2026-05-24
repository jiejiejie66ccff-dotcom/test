package com.example.fooddouyin.controller;

import com.example.fooddouyin.dto.response.ApiResponse;
import com.example.fooddouyin.dto.response.VideoResponse;
import com.example.fooddouyin.service.VideoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/video")
public class VideoController {
    @Autowired
    private VideoService videoService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<VideoResponse>>> getAllVideos(
            @RequestParam(required = false) Long userId) {
        List<VideoResponse> response = videoService.getAllVideos(userId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<VideoResponse>> getVideoById(
            @PathVariable Long id, @RequestParam(required = false) Long userId) {
        VideoResponse response = videoService.getVideoById(id, userId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/{id}/like")
    public ResponseEntity<ApiResponse<VideoResponse>> likeVideo(
            @PathVariable Long id, @RequestParam Long userId) {
        videoService.likeVideo(userId, id);
        VideoResponse response = videoService.getVideoById(id, userId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/{id}/unlike")
    public ResponseEntity<ApiResponse<VideoResponse>> unlikeVideo(
            @PathVariable Long id, @RequestParam Long userId) {
        videoService.unlikeVideo(userId, id);
        VideoResponse response = videoService.getVideoById(id, userId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/{id}/collect")
    public ResponseEntity<ApiResponse<Map<String, Object>>> collectVideo(
            @PathVariable Long id, @RequestParam Long userId) {
        videoService.collectVideo(userId, id);
        VideoResponse response = videoService.getVideoById(id, userId);
        Map<String, Object> result = new HashMap<>();
        result.put("collected", true);
        result.put("video", response);
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @PostMapping("/{id}/uncollect")
    public ResponseEntity<ApiResponse<Map<String, Object>>> uncollectVideo(
            @PathVariable Long id, @RequestParam Long userId) {
        videoService.uncollectVideo(userId, id);
        VideoResponse response = videoService.getVideoById(id, userId);
        Map<String, Object> result = new HashMap<>();
        result.put("collected", false);
        result.put("video", response);
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @GetMapping("/collections")
    public ResponseEntity<ApiResponse<List<VideoResponse>>> getUserVideoCollections(
            @RequestParam Long userId) {
        List<VideoResponse> response = videoService.getUserVideoCollections(userId);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @DeleteMapping("/{id}/collect")
    public ResponseEntity<ApiResponse<String>> removeVideoCollect(
            @PathVariable Long id, @RequestParam Long userId) {
        videoService.uncollectVideo(userId, id);
        return ResponseEntity.ok(ApiResponse.success("已取消收藏"));
    }
}
