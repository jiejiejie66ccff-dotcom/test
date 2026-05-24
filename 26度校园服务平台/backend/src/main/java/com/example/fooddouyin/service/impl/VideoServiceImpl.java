package com.example.fooddouyin.service.impl;

import com.example.fooddouyin.dto.response.ProductResponse;
import com.example.fooddouyin.dto.response.VideoResponse;
import com.example.fooddouyin.entity.LikeRecord;
import com.example.fooddouyin.entity.Video;
import com.example.fooddouyin.entity.VideoCollection;
import com.example.fooddouyin.exception.BusinessException;
import com.example.fooddouyin.repository.LikeRecordRepository;
import com.example.fooddouyin.repository.ProductRepository;
import com.example.fooddouyin.repository.VideoCollectionRepository;
import com.example.fooddouyin.repository.VideoRepository;
import com.example.fooddouyin.service.VideoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class VideoServiceImpl implements VideoService {

    @Autowired
    private VideoRepository videoRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private LikeRecordRepository likeRecordRepository;

    @Autowired
    private VideoCollectionRepository videoCollectionRepository;

    @Override
    public List<VideoResponse> getAllVideos(Long userId) {
        return videoRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(video -> convertToResponse(video, userId))
                .collect(Collectors.toList());
    }

    @Override
    public VideoResponse getVideoById(Long id, Long userId) {
        Video video = videoRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "视频不存在"));
        return convertToResponse(video, userId);
    }

    @Override
    @Transactional
    public void likeVideo(Long userId, Long videoId) {
        if (likeRecordRepository.existsByUserIdAndVideoId(userId, videoId)) {
            throw new BusinessException(400, "已点赞");
        }

        LikeRecord likeRecord = new LikeRecord();
        likeRecord.setUserId(userId);
        likeRecord.setVideoId(videoId);
        likeRecordRepository.save(likeRecord);

        Video video = videoRepository.findById(videoId).orElse(null);
        if (video != null) {
            video.setLikes(video.getLikes() + 1);
            videoRepository.save(video);
        }
    }

    @Override
    @Transactional
    public void unlikeVideo(Long userId, Long videoId) {
        LikeRecord likeRecord = likeRecordRepository.findByUserIdAndVideoId(userId, videoId)
                .orElseThrow(() -> new BusinessException(400, "未点赞"));

        likeRecordRepository.delete(likeRecord);

        Video video = videoRepository.findById(videoId).orElse(null);
        if (video != null && video.getLikes() > 0) {
            video.setLikes(video.getLikes() - 1);
            videoRepository.save(video);
        }
    }

    @Override
    @Transactional
    public void collectVideo(Long userId, Long videoId) {
        if (videoCollectionRepository.existsByUserIdAndVideoId(userId, videoId)) {
            return; // 已收藏，幂等
        }
        VideoCollection collection = new VideoCollection();
        collection.setUserId(userId);
        collection.setVideoId(videoId);
        videoCollectionRepository.save(collection);
    }

    @Override
    @Transactional
    public void uncollectVideo(Long userId, Long videoId) {
        videoCollectionRepository.deleteByUserIdAndVideoId(userId, videoId);
    }

    @Override
    public List<VideoResponse> getUserVideoCollections(Long userId) {
        List<VideoCollection> collections = videoCollectionRepository
                .findByUserIdOrderByCreatedAtDesc(userId);
        if (collections.isEmpty()) return Collections.emptyList();
        return collections.stream()
                .map(c -> videoRepository.findById(c.getVideoId()).orElse(null))
                .filter(v -> v != null)
                .map(v -> convertToResponse(v, userId))
                .collect(Collectors.toList());
    }

    private VideoResponse convertToResponse(Video video, Long userId) {
        VideoResponse response = new VideoResponse();
        response.setId(video.getId());
        response.setTitle(video.getTitle());
        response.setVideoUrl(video.getVideoUrl());
        response.setCoverUrl(video.getCoverUrl());
        response.setDescription(video.getDescription());
        response.setLikes(video.getLikes());
        response.setComments(video.getComments());
        response.setShares(video.getShares());

        if (userId != null) {
            response.setLiked(likeRecordRepository.existsByUserIdAndVideoId(userId, video.getId()));
            response.setCollected(videoCollectionRepository.existsByUserIdAndVideoId(userId, video.getId()));
        } else {
            response.setLiked(false);
            response.setCollected(false);
        }

        // 挂载商品信息
        if (video.getProductId() != null) {
            productRepository.findById(video.getProductId()).ifPresent(product -> {
                ProductResponse productResponse = new ProductResponse();
                productResponse.setId(product.getId());
                productResponse.setName(product.getName());
                productResponse.setPrice(product.getPrice());
                productResponse.setImage(product.getImage());
                response.setProduct(productResponse);
                response.setProducts(Collections.singletonList(productResponse));
            });
        } else {
            response.setProducts(Collections.emptyList());
        }

        return response;
    }
}
