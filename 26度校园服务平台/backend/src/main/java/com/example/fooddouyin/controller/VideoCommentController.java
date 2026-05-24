package com.example.fooddouyin.controller;

import com.example.fooddouyin.dto.response.ApiResponse;
import com.example.fooddouyin.entity.VideoComment;
import com.example.fooddouyin.repository.VideoCommentRepository;
import com.example.fooddouyin.repository.VideoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/video/comment")
public class VideoCommentController {
    
    @Autowired
    private VideoCommentRepository videoCommentRepository;
    
    @Autowired
    private VideoRepository videoRepository;
    
    @GetMapping
    public ResponseEntity<ApiResponse<List<VideoComment>>> getComments(@RequestParam Long videoId) {
        List<VideoComment> comments = videoCommentRepository.findByVideoIdOrderByCreatedAtDesc(videoId);
        return ResponseEntity.ok(ApiResponse.success(comments));
    }
    
    @PostMapping
    public ResponseEntity<ApiResponse<VideoComment>> addComment(
            @RequestParam Long videoId,
            @RequestParam Long userId,
            @RequestParam String userName,
            @RequestParam String content) {
        VideoComment comment = new VideoComment();
        comment.setVideoId(videoId);
        comment.setUserId(userId);
        comment.setUserName(userName);
        comment.setContent(content);
        comment.setLikeCount(0);
        
        comment = videoCommentRepository.save(comment);
        
        videoRepository.findById(videoId).ifPresent(video -> {
            video.setComments(video.getComments() + 1);
            videoRepository.save(video);
        });
        
        return ResponseEntity.ok(ApiResponse.success(comment));
    }
    
    @GetMapping("/count")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCommentCount(@RequestParam Long videoId) {
        Map<String, Object> result = new HashMap<>();
        result.put("count", videoCommentRepository.findByVideoIdOrderByCreatedAtDesc(videoId).size());
        return ResponseEntity.ok(ApiResponse.success(result));
    }
}
