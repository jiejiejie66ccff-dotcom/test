package com.example.fooddouyin.service.impl;

import com.example.fooddouyin.entity.Comment;
import com.example.fooddouyin.entity.Collection;
import com.example.fooddouyin.entity.Like;
import com.example.fooddouyin.entity.Post;
import com.example.fooddouyin.repository.CommentRepository;
import com.example.fooddouyin.repository.CollectionRepository;
import com.example.fooddouyin.repository.LikeRepository;
import com.example.fooddouyin.repository.PostRepository;
import com.example.fooddouyin.service.PostService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;

@Service
public class PostServiceImpl implements PostService {
    
    @Autowired
    private PostRepository postRepository;
    
    @Autowired
    private CommentRepository commentRepository;
    
    @Autowired
    private LikeRepository likeRepository;
    
    @Autowired
    private CollectionRepository collectionRepository;
    
    @Override
    public Post createPost(Post post) {
        return postRepository.save(post);
    }
    
    @Override
    @Transactional
    public Post getPostById(Long id) {
        Post post = postRepository.findById(id).orElse(null);
        if (post != null) {
            postRepository.incrementViewCount(id);
        }
        return post;
    }
    
    @Override
    public Page<Post> getAllPosts(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return postRepository.findAllByOrderByCreatedAtDesc(pageable);
    }
    
    @Override
    public Page<Post> getPostsByCategory(Long categoryId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return postRepository.findByCategoryIdOrderByCreatedAtDesc(categoryId, pageable);
    }
    
    @Override
    public Page<Post> searchPosts(String keyword, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return postRepository.searchByKeyword(keyword, pageable);
    }
    
    @Override
    @Transactional
    public void updatePostViewCount(Long postId) {
        postRepository.incrementViewCount(postId);
    }
    
    @Override
    @Transactional
    public Map<String, Object> toggleLike(Long userId, Long postId) {
        Map<String, Object> result = new HashMap<>();
        
        if (likeRepository.existsByUserIdAndPostId(userId, postId)) {
            likeRepository.delete(likeRepository.findByUserIdAndPostId(userId, postId).get());
            postRepository.decrementLikeCount(postId);
            result.put("liked", false);
        } else {
            Like like = new Like();
            like.setUserId(userId);
            like.setPostId(postId);
            likeRepository.save(like);
            postRepository.incrementLikeCount(postId);
            result.put("liked", true);
        }
        
        Post post = postRepository.findById(postId).orElse(null);
        if (post != null) {
            result.put("likeCount", post.getLikeCount());
        }
        
        return result;
    }
    
    @Override
    @Transactional
    public Map<String, Object> toggleCollect(Long userId, Long postId) {
        Map<String, Object> result = new HashMap<>();
        
        if (collectionRepository.existsByUserIdAndPostId(userId, postId)) {
            collectionRepository.delete(collectionRepository.findByUserIdAndPostId(userId, postId).get());
            postRepository.decrementCollectCount(postId);
            result.put("collected", false);
        } else {
            Collection collection = new Collection();
            collection.setUserId(userId);
            collection.setPostId(postId);
            collectionRepository.save(collection);
            postRepository.incrementCollectCount(postId);
            result.put("collected", true);
        }
        
        Post post = postRepository.findById(postId).orElse(null);
        if (post != null) {
            result.put("collectCount", post.getCollectCount());
        }
        
        return result;
    }
    
    @Override
    @Transactional
    public Comment addComment(Long postId, Long userId, String content, String userName, Long replyTo, String replyToName) {
        Comment comment = new Comment();
        comment.setPostId(postId);
        comment.setUserId(userId);
        comment.setUserName(userName);
        comment.setContent(content);
        comment.setReplyTo(replyTo);
        comment.setReplyToName(replyToName);
        
        Comment savedComment = commentRepository.save(comment);
        postRepository.incrementCommentCount(postId);
        
        return savedComment;
    }
    
    @Override
    public Page<Comment> getCommentsByPost(Long postId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return commentRepository.findByPostIdOrderByCreatedAtDesc(postId, pageable);
    }
}
