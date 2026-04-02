package com.zorvyn.finance.service;

import com.zorvyn.finance.exception.ResourceNotFoundException;
import com.zorvyn.finance.model.dto.request.UpdateRoleRequest;
import com.zorvyn.finance.model.dto.request.UpdateStatusRequest;
import com.zorvyn.finance.model.dto.response.UserResponse;
import com.zorvyn.finance.model.entity.User;
import com.zorvyn.finance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public UserResponse getUserById(Long id) {
        User user = findById(id);
        return toResponse(user);
    }

    public UserResponse updateRole(Long id, UpdateRoleRequest request) {
        User user = findById(id);
        user.setRole(request.getRole());
        return toResponse(userRepository.save(user));
    }

    public UserResponse updateStatus(Long id, UpdateStatusRequest request) {
        User user = findById(id);
        user.setActive(request.getActive());
        return toResponse(userRepository.save(user));
    }

    public void deleteUser(Long id) {
        User user = findById(id);
        userRepository.delete(user);
    }

    public User findById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
    }

    public User findByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
    }

    private UserResponse toResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .active(user.isActive())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
