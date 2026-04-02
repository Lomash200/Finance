package com.zorvyn.finance.config;

import com.zorvyn.finance.enums.Role;
import com.zorvyn.finance.model.entity.User;
import com.zorvyn.finance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (!userRepository.existsByEmail("admin@zorvyn.com")) {
            User admin = User.builder()
                    .name("System Admin")
                    .email("admin@zorvyn.com")
                    .password(passwordEncoder.encode("admin123"))
                    .role(Role.ADMIN)
                    .active(true)
                    .build();
            userRepository.save(admin);
            log.info("Default admin created — email: admin@zorvyn.com | password: admin123");
        }

        if (!userRepository.existsByEmail("analyst@zorvyn.com")) {
            User analyst = User.builder()
                    .name("Finance Analyst")
                    .email("analyst@zorvyn.com")
                    .password(passwordEncoder.encode("analyst123"))
                    .role(Role.ANALYST)
                    .active(true)
                    .build();
            userRepository.save(analyst);
            log.info("Default analyst created — email: analyst@zorvyn.com | password: analyst123");
        }

        if (!userRepository.existsByEmail("viewer@zorvyn.com")) {
            User viewer = User.builder()
                    .name("Dashboard Viewer")
                    .email("viewer@zorvyn.com")
                    .password(passwordEncoder.encode("viewer123"))
                    .role(Role.VIEWER)
                    .active(true)
                    .build();
            userRepository.save(viewer);
            log.info("Default viewer created — email: viewer@zorvyn.com | password: viewer123");
        }
    }
}
