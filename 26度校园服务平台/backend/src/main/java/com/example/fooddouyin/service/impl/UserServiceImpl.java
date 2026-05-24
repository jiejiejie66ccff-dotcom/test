package com.example.fooddouyin.service.impl;

import com.example.fooddouyin.dto.request.LoginRequest;
import com.example.fooddouyin.dto.request.RegisterRequest;
import com.example.fooddouyin.dto.request.UpdateUserRequest;
import com.example.fooddouyin.dto.response.UserResponse;
import com.example.fooddouyin.entity.User;
import com.example.fooddouyin.exception.BusinessException;
import com.example.fooddouyin.repository.*;
import com.example.fooddouyin.service.UserService;
import com.example.fooddouyin.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private OrderReviewRepository orderReviewRepository;

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private CommentRepository commentRepository;

    @Autowired
    private CollectionRepository collectionRepository;

    @Autowired
    private LikeRecordRepository likeRecordRepository;

    @Autowired
    private ProductCollectionRepository productCollectionRepository;

    @Autowired
    private VideoCollectionRepository videoCollectionRepository;

    @Autowired
    private VideoCommentRepository videoCommentRepository;

    @Autowired
    private LikeRepository likeRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private JwtUtil jwtUtil;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Override
    public UserResponse register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new BusinessException(400, "用户名已存在");
        }

        // 禁止通过注册接口创建管理员账号
        if ("admin".equals(request.getRole())) {
            throw new BusinessException(403, "不允许通过注册创建管理员账号");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setNickname(request.getNickname() != null ? request.getNickname() : request.getUsername());
        user.setPhone(request.getPhone());
        user.setRole(request.getRole() != null ? request.getRole() : "user");

        user = userRepository.save(user);
        UserResponse response = convertToResponse(user);
        response.setToken(jwtUtil.generateToken(user.getId(), user.getUsername()));
        return response;
    }

    @Override
    public UserResponse login(LoginRequest request) {
        System.out.println("========== 登录调试 ==========");
        System.out.println("输入用户名: [" + request.getUsername() + "]");
        System.out.println("输入密码: [" + request.getPassword() + "]");

        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> {
                    System.out.println("❌ 用户名不存在");
                    return new BusinessException(400, "用户名或密码错误");
                });

        System.out.println("找到用户: id=" + user.getId() + ", nickname=" + user.getNickname());
        System.out.println("数据库中的密码值: [" + user.getPassword() + "]");

        boolean bcryptMatch = false;
        try {
            bcryptMatch = passwordEncoder.matches(request.getPassword(), user.getPassword());
            System.out.println("BCrypt匹配结果: " + bcryptMatch);
        } catch (Exception e) {
            System.out.println("BCrypt匹配异常: " + e.getMessage());
        }

        boolean plainMatch = request.getPassword().equals(user.getPassword());
        System.out.println("明文匹配结果: " + plainMatch);

        if (!bcryptMatch && !plainMatch) {
            System.out.println("❌ 密码验证失败，两种方式都不匹配");
            throw new BusinessException(400, "用户名或密码错误");
        }

        // 如果是明文密码登录成功，自动升级为BCrypt哈希
        if (plainMatch && !bcryptMatch) {
            String newHash = passwordEncoder.encode(request.getPassword());
            user.setPassword(newHash);
            userRepository.save(user);
            System.out.println("✅ 密码已自动升级为BCrypt: " + newHash);
        }

        System.out.println("✅ 登录成功!");
        System.out.println("==============================");

        UserResponse response = convertToResponse(user);
        response.setToken(jwtUtil.generateToken(user.getId(), user.getUsername()));
        return response;
    }

    @Override
    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "用户不存在"));
        return convertToResponse(user);
    }

    @Override
    public UserResponse updateUser(Long id, UpdateUserRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "用户不存在"));

        if (request.getNickname() != null) {
            user.setNickname(request.getNickname());
        }
        if (request.getAvatar() != null) {
            user.setAvatar(request.getAvatar());
        }
        if (request.getPhone() != null) {
            user.setPhone(request.getPhone());
        }

        user = userRepository.save(user);
        return convertToResponse(user);
    }

    @Override
    public List<UserResponse> getMerchants() {
        List<User> merchants = userRepository.findByRoleOrderByCreatedAtDesc("merchant");
        return merchants.stream().map(this::convertToResponse).collect(Collectors.toList());
    }

    @Override
    public List<UserResponse> getAllUsers(String keyword, String role) {
        List<User> users;
        if (keyword != null && !keyword.isEmpty()) {
            users = userRepository.findByUsernameContainingOrNicknameContainingOrderByCreatedAtDesc(keyword, keyword);
        } else {
            users = userRepository.findAllByOrderByCreatedAtDesc();
        }

        if (role != null && !role.isEmpty()) {
            users = users.stream()
                    .filter(u -> role.equals(u.getRole()))
                    .collect(Collectors.toList());
        }

        return users.stream().map(this::convertToResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "用户不存在"));

        System.out.println("========== 开始删除用户 id=" + id + " (" + user.getUsername() + ") ==========");

        try {
            // 1. 删除购物车记录
            cartRepository.deleteByUserId(id);
            System.out.println("✅ 购物车已删除");

            // 2. 删除订单（先删订单项和评价）
            List<com.example.fooddouyin.entity.Order> orders = orderRepository.findByUserIdOrderByCreatedAtDesc(id);
            for (com.example.fooddouyin.entity.Order order : orders) {
                orderItemRepository.deleteByOrderId(order.getId());
                orderReviewRepository.findByOrderId(order.getId()).ifPresent(orderReviewRepository::delete);
            }
            orderRepository.deleteByUserId(id);
            System.out.println("✅ 订单已删除");

            // 3. 删除用户发布的帖子及关联数据
            postRepository.deleteByUserId(id);
            commentRepository.deleteByUserId(id);
            collectionRepository.deleteByUserId(id);
            likeRepository.deleteByUserId(id);
            System.out.println("✅ 帖子/评论/收藏/点赞已删除");

            // 4. 删除视频相关
            videoCommentRepository.deleteByUserId(id);
            videoCollectionRepository.deleteByUserId(id);
            likeRecordRepository.deleteByUserId(id);
            System.out.println("✅ 视频相关已删除");

            // 5. 删除商家发布的商品（如果用户是商家）
            productRepository.deleteByMerchantId(id);
            System.out.println("✅ 商家商品已删除");

            // 6. 删除商品收藏和订单评价
            productCollectionRepository.deleteByUserId(id);
            orderReviewRepository.deleteByUserId(id);
            System.out.println("✅ 商品收藏/订单评价已删除");

            // 7. 最后删除用户
            userRepository.delete(user);
            System.out.println("✅ 用户已删除完成");
            System.out.println("==============================");
        } catch (Exception e) {
            System.err.println("❌ 删除用户失败！异常类型: " + e.getClass().getName());
            System.err.println("❌ 异常信息: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    @Override
    public UserResponse updateUserRole(Long id, String role) {
        if (!"user".equals(role) && !"merchant".equals(role) && !"admin".equals(role)) {
            throw new BusinessException(400, "无效的角色类型");
        }
        User user = userRepository.findById(id)
                .orElseThrow(() -> new BusinessException(404, "用户不存在"));
        user.setRole(role);
        user = userRepository.save(user);
        return convertToResponse(user);
    }

    private UserResponse convertToResponse(User user) {
        UserResponse response = new UserResponse();
        response.setId(user.getId());
        response.setUsername(user.getUsername());
        response.setNickname(user.getNickname());
        response.setAvatar(user.getAvatar());
        response.setPhone(user.getPhone());
        response.setRole(user.getRole());
        response.setCreatedAt(user.getCreatedAt());
        return response;
    }
}
