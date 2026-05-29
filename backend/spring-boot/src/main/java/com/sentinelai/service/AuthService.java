package com.sentinelai.service;

import com.sentinelai.dto.AuthDto;
import com.sentinelai.model.User;
import com.sentinelai.repository.UserRepository;
import com.sentinelai.security.JwtUtil;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final PasswordEncoder passwordEncoder;

    // seeds a default admin user on startup so you can log in immediately
    @PostConstruct
    public void seedDefaultUser() {
        if (!userRepository.existsByEmail("admin@sentinelai.com")) {
            userRepository.save(User.builder()
                    .name("Admin User")
                    .email("admin@sentinelai.com")
                    .password(passwordEncoder.encode("admin123"))
                    .role("ADMIN")
                    .build());
            log.info("Default user seeded: admin@sentinelai.com / admin123");
        }
    }

    public AuthDto.LoginResponse login(String email, String password) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, password)
        );

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return AuthDto.LoginResponse.builder()
                .accessToken(jwtUtil.generateAccessToken(email))
                .refreshToken(jwtUtil.generateRefreshToken(email))
                .user(AuthDto.UserInfo.builder()
                        .id(user.getId())
                        .name(user.getName())
                        .email(user.getEmail())
                        .role(user.getRole())
                        .build())
                .build();
    }

    public AuthDto.LoginResponse refresh(String refreshToken) {
        if (!jwtUtil.isValid(refreshToken)) {
            throw new RuntimeException("Invalid refresh token");
        }
        String email = jwtUtil.extractEmail(refreshToken);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return AuthDto.LoginResponse.builder()
                .accessToken(jwtUtil.generateAccessToken(email))
                .refreshToken(jwtUtil.generateRefreshToken(email))
                .user(AuthDto.UserInfo.builder()
                        .id(user.getId())
                        .name(user.getName())
                        .email(user.getEmail())
                        .role(user.getRole())
                        .build())
                .build();
    }

    public AuthDto.UserInfo getMe(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return AuthDto.UserInfo.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .build();
    }
}
