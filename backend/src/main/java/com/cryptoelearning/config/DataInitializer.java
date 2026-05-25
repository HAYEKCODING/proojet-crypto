package com.cryptoelearning.config;

import com.cryptoelearning.entity.*;
import com.cryptoelearning.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

/**
 * Initialise un compte ADMIN par défaut au premier démarrage.
 * Les credentials sont définis dans les variables d'environnement :
 *   ADMIN_EMAIL (défaut : admin@cryptoelearning.com)
 *   ADMIN_PASSWORD (défaut : Admin1234! — À CHANGER EN PRODUCTION)
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements ApplicationRunner {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email:admin@cryptoelearning.com}")
    private String adminEmail;

    @Value("${app.admin.password:Admin1234!}")
    private String adminPassword;

    @Value("${app.admin.first-name:Admin}")
    private String adminFirstName;

    @Value("${app.admin.last-name:Formateur}")
    private String adminLastName;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        createRoleIfNotExists("ROLE_ADMIN");
        createRoleIfNotExists("ROLE_STUDENT");

        if (!userRepository.existsByEmail(adminEmail)) {
            Role adminRole = roleRepository.findByName("ROLE_ADMIN").orElseThrow();

            User admin = User.builder()
                    .firstName(adminFirstName)
                    .lastName(adminLastName)
                    .email(adminEmail)
                    .passwordHash(passwordEncoder.encode(adminPassword))
                    .roles(Set.of(adminRole))
                    .isActive(true)
                    .isVerified(true)
                    .build();

            userRepository.save(admin);
            log.info("Compte admin créé : {}", adminEmail);
            log.warn("⚠️  Changez le mot de passe admin en production via ADMIN_PASSWORD");
        } else {
            log.info("Compte admin déjà existant, initialisation ignorée.");
        }
    }

    private void createRoleIfNotExists(String roleName) {
        roleRepository.findByName(roleName).orElseGet(() -> {
            log.info("Création du rôle : {}", roleName);
            return roleRepository.save(Role.builder().name(roleName).build());
        });
    }
}
