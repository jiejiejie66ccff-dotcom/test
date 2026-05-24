package com.example.fooddouyin.controller;

import com.example.fooddouyin.dto.response.ApiResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/upload")
public class UploadController {
    
    @Value("${file.upload-dir:../miniprogram/static/uploads}")
    private String uploadPath;
    
    @PostMapping("/image")
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadImage(
            @RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.error(400, "文件不能为空"));
        }
        
        try {
            String originalFilename = file.getOriginalFilename();
            String suffix = originalFilename.substring(originalFilename.lastIndexOf("."));
            String newFilename = UUID.randomUUID().toString() + suffix;
            
            File uploadDir = new File(uploadPath);
            if (!uploadDir.exists()) {
                uploadDir.mkdirs();
            }
            
            File destFile = new File(uploadDir, newFilename);
            file.transferTo(destFile);
            
            String imageUrl = "/uploads/" + newFilename;
            
            Map<String, String> result = new HashMap<>();
            result.put("url", imageUrl);
            result.put("filename", newFilename);
            
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (IOException e) {
            return ResponseEntity.ok(ApiResponse.error(500, "上传失败: " + e.getMessage()));
        }
    }
}
