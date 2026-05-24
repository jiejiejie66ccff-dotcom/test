package com.example.fooddouyin.controller;

import com.example.fooddouyin.dto.response.ApiResponse;
import com.example.fooddouyin.entity.Comment;
import com.example.fooddouyin.entity.Collection;
import com.example.fooddouyin.entity.Post;
import com.example.fooddouyin.repository.CollectionRepository;
import com.example.fooddouyin.repository.PostRepository;
import com.example.fooddouyin.service.PostService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/post")
public class PostController {

    @Autowired
    private PostService postService;

    @Autowired
    private CollectionRepository collectionRepository;

    @Autowired
    private PostRepository postRepository;

    @PostMapping
    public ResponseEntity<ApiResponse<Post>> createPost(@RequestBody Post post) {
        Post createdPost = postService.createPost(post);
        return ResponseEntity.ok(ApiResponse.success(createdPost));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Post>> getPostById(@PathVariable Long id) {
        Post post = postService.getPostById(id);
        if (post == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "帖子不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(post));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAllPosts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String keyword) {

        Page<Post> posts;

        if (keyword != null && !keyword.isEmpty()) {
            posts = postService.searchPosts(keyword, page, size);
        } else if (categoryId != null) {
            posts = postService.getPostsByCategory(categoryId, page, size);
        } else {
            posts = postService.getAllPosts(page, size);
        }

        Map<String, Object> result = new HashMap<>();
        result.put("content", posts.getContent());
        result.put("totalElements", posts.getTotalElements());
        result.put("totalPages", posts.getTotalPages());
        result.put("currentPage", page);

        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @GetMapping("/category/{categoryId}")
    public ResponseEntity<ApiResponse<List<Post>>> getPostsByCategoryId(@PathVariable Long categoryId) {
        Page<Post> posts = postService.getPostsByCategory(categoryId, 0, 100);
        return ResponseEntity.ok(ApiResponse.success(posts.getContent()));
    }

    @GetMapping("/collections")
    public ResponseEntity<ApiResponse<List<Post>>> getUserCollections(@RequestParam Long userId) {
        List<Collection> collections = collectionRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<Post> posts = collections.stream()
                .map(c -> postRepository.findById(c.getPostId()).orElse(null))
                .filter(p -> p != null)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(posts));
    }

    @GetMapping("/{id}/collect/status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCollectStatus(
            @PathVariable Long id,
            @RequestParam Long userId) {
        Map<String, Object> result = new HashMap<>();
        result.put("postId", id);
        result.put("userId", userId);
        result.put("collected", collectionRepository.existsByUserIdAndPostId(userId, id));
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @PostMapping("/{id}/like")
    public ResponseEntity<ApiResponse<Map<String, Object>>> toggleLike(
            @PathVariable Long id,
            @RequestBody Map<String, Long> request) {
        Long userId = request.get("userId");
        Map<String, Object> result = postService.toggleLike(userId, id);
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @PostMapping("/{id}/collect")
    public ResponseEntity<ApiResponse<Map<String, Object>>> toggleCollect(
            @PathVariable Long id,
            @RequestBody Map<String, Long> request) {
        Long userId = request.get("userId");
        Map<String, Object> result = postService.toggleCollect(userId, id);
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @DeleteMapping("/{id}/collect")
    public ResponseEntity<ApiResponse<String>> removeCollect(
            @PathVariable Long id,
            @RequestParam Long userId) {
        collectionRepository.findByUserIdAndPostId(userId, id).ifPresent(collectionRepository::delete);
        postRepository.decrementCollectCount(id);
        return ResponseEntity.ok(ApiResponse.success("已取消收藏"));
    }

    @PostMapping("/{id}/comment")
    public ResponseEntity<ApiResponse<Comment>> addComment(
            @PathVariable Long id,
            @RequestBody Map<String, Object> request) {
        Long userId = ((Number) request.get("userId")).longValue();
        String content = (String) request.get("content");
        String userName = (String) request.get("userName");
        Long replyTo = request.get("replyTo") != null ? ((Number) request.get("replyTo")).longValue() : null;
        String replyToName = (String) request.get("replyToName");

        Comment comment = postService.addComment(id, userId, content, userName, replyTo, replyToName);
        return ResponseEntity.ok(ApiResponse.success(comment));
    }

    @GetMapping("/{id}/comments")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getComments(
            @PathVariable Long id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<Comment> comments = postService.getCommentsByPost(id, page, size);

        Map<String, Object> result = new HashMap<>();
        result.put("content", comments.getContent());
        result.put("totalElements", comments.getTotalElements());
        result.put("totalPages", comments.getTotalPages());
        result.put("currentPage", page);

        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @GetMapping("/pending")
    public ResponseEntity<ApiResponse<List<Post>>> getPendingPosts() {
        List<Post> posts = postRepository.findByStatus(0);
        return ResponseEntity.ok(ApiResponse.success(posts));
    }

    @PutMapping("/{id}/audit")
    public ResponseEntity<ApiResponse<String>> auditPost(
            @PathVariable Long id,
            @RequestParam Integer status) {
        postRepository.findById(id).ifPresent(post -> {
            post.setStatus(status);
            postRepository.save(post);
        });
        return ResponseEntity.ok(ApiResponse.success("审核成功"));
    }
}
