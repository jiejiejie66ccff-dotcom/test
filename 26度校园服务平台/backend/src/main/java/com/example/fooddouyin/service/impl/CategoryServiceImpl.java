package com.example.fooddouyin.service.impl;

import com.example.fooddouyin.dto.response.CategoryResponse;
import com.example.fooddouyin.entity.Category;
import com.example.fooddouyin.repository.CategoryRepository;
import com.example.fooddouyin.service.CategoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CategoryServiceImpl implements CategoryService {
    
    @Autowired
    private CategoryRepository categoryRepository;
    
    @Override
    public List<CategoryResponse> getAllCategories() {
        return categoryRepository.findAllByOrderBySortOrderAsc().stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }
    
    private CategoryResponse convertToResponse(Category category) {
        CategoryResponse response = new CategoryResponse();
        response.setId(category.getId());
        response.setName(category.getName());
        response.setIcon(category.getIcon());
        return response;
    }
}
