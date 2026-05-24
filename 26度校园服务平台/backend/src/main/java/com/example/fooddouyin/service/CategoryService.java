package com.example.fooddouyin.service;

import com.example.fooddouyin.dto.response.CategoryResponse;

import java.util.List;

public interface CategoryService {
    List<CategoryResponse> getAllCategories();
}
