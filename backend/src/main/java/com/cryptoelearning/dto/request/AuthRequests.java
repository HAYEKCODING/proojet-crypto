package com.cryptoelearning.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

// ================================================================
// AUTH
// ================================================================
public class AuthRequests {

    @Data
    public static class LoginRequest {
        @Email(message = "Email invalide")
        @NotBlank
        private String email;

        @NotBlank(message = "Mot de passe requis")
        private String password;
    }

    @Data
    public static class RegisterRequest {
        @NotBlank(message = "Prénom requis")
        @Size(max = 100)
        private String firstName;

        @NotBlank(message = "Nom requis")
        @Size(max = 100)
        private String lastName;

        @Email(message = "Email invalide")
        @NotBlank
        private String email;

        @NotBlank
        @Size(min = 8, message = "Le mot de passe doit contenir au moins 8 caractères")
        @Pattern(
            regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).+$",
            message = "Le mot de passe doit contenir au moins une majuscule, une minuscule et un chiffre"
        )
        private String password;
    }

    @Data
    public static class RefreshTokenRequest {
        @NotBlank
        private String refreshToken;
    }
}
