package com.example.fooddouyin.service;

import com.example.fooddouyin.entity.Comment;
import com.example.fooddouyin.entity.Post;
import org.springframework.data.domain.Page;

import java.util.List;
import java.util.Map;

public interface PostService {
    
    Post createPost(Post post);
    
    Post getPostById(Long id);
    
    Page<Post> getAllPosts(int page, int size);
    
    Page<Post> getPostsByCategory(Long categoryId, int page, int size);
    
    Page<Post> searchPosts(String keyword, int page, int size);
    
    void updatePostViewCount(Long postId);
    
    Map<String, Object> toggleLike(Long userId, Long postId);
    
    Map<String, Object> toggleCollect(Long userId, Long postId);
    
    Comment addComment(Long postId, Long userId, String content, String userName, Long replyTo, String replyToName);
    
    Page<Comment> getCommentsByPost(Long postId, int page, int size);
}
