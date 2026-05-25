package com.cryptoelearning.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

// ================================================================
// AUTH RESPONSES
// ================================================================
public class Responses {

    @Data @Builder
    public static class AuthResponse {
        private String accessToken;
        private String refreshToken;
        private String tokenType;
        private long expiresIn;
        private UserResponse user;
    }

    // ----------------------------------------------------------------
    // USER
    // ----------------------------------------------------------------
    @Data @Builder
    public static class UserResponse {
        private UUID id;
        private String firstName;
        private String lastName;
        private String email;
        private String avatarUrl;
        private String bio;
        private List<String> roles;
        private Boolean isVerified;
        private OffsetDateTime createdAt;
    }

    // ----------------------------------------------------------------
    // COURSE
    // ----------------------------------------------------------------
    @Data @Builder
    public static class CourseResponse {
        private UUID id;
        private String title;
        private String slug;
        private String description;
        private String shortDescription;
        private String thumbnailUrl;
        private String previewVideoUrl;
        private BigDecimal price;
        private String currency;
        private String level;
        private String language;
        private BigDecimal durationHours;
        private Boolean isPublished;
        private Boolean isFeatured;
        private InstructorResponse instructor;
        private Integer totalLessons;
        private Integer enrollmentCount;
        private List<ModuleResponse> modules;
        private Boolean isEnrolled;          // Pour l'utilisateur connecté
        private OffsetDateTime createdAt;
    }

    @Data @Builder
    public static class InstructorResponse {
        private UUID id;
        private String firstName;
        private String lastName;
        private String avatarUrl;
        private String bio;
    }

    @Data @Builder
    public static class ModuleResponse {
        private UUID id;
        private String title;
        private String description;
        private Integer position;
        private List<LessonResponse> lessons;
    }

    @Data @Builder
    public static class LessonResponse {
        private UUID id;
        private String title;
        private String description;
        private Integer durationSeconds;
        private Integer position;
        private Boolean isFreePreview;
        private Boolean isCompleted;         // Pour l'utilisateur connecté
        private Integer lastPosition;        // Position de lecture (secondes)
        private List<DocumentResponse> documents;
        // videoUrl N'EST PAS inclus ici — obtenu via /api/lessons/{id}/video
    }

    @Data @Builder
    public static class DocumentResponse {
        private UUID id;
        private String name;
        private String mimeType;
        private Long fileSize;
        // downloadUrl N'EST PAS inclus ici — obtenu via signed URL
    }

    // ----------------------------------------------------------------
    // ENROLLMENT
    // ----------------------------------------------------------------
    @Data @Builder
    public static class EnrollmentResponse {
        private UUID id;
        private UUID courseId;
        private String courseTitle;
        private String courseThumbnailUrl;
        private String status;
        private OffsetDateTime enrolledAt;
        private OffsetDateTime expiresAt;
        private Double progressPercent;
        private Integer completedLessons;
        private Integer totalLessons;
    }

    // ----------------------------------------------------------------
    // PROGRESS
    // ----------------------------------------------------------------
    @Data @Builder
    public static class CourseProgressResponse {
        private UUID courseId;
        private Integer totalLessons;
        private Integer completedLessons;
        private Double progressPercent;
        private List<LessonProgressResponse> lessonProgress;
    }

    @Data @Builder
    public static class LessonProgressResponse {
        private UUID lessonId;
        private Boolean isCompleted;
        private Integer lastPosition;
        private Integer watchSeconds;
    }

    // ----------------------------------------------------------------
    // VIDEO SIGNED URL
    // ----------------------------------------------------------------
    @Data @Builder
    public static class VideoAccessResponse {
        private String signedUrl;
        private Long expiresAt;      // Unix timestamp
        private Integer durationSeconds;
    }

    // ----------------------------------------------------------------
    // UPLOAD
    // ----------------------------------------------------------------
    @Data @Builder
    public static class UploadResponse {
        private String fileKey;
        private String fileName;
        private Long fileSize;
        private String mimeType;
        private UUID documentId;
    }

    // ----------------------------------------------------------------
    // PAIEMENT
    // ----------------------------------------------------------------
    @Data @Builder
    public static class PaymentIntentResponse {
        private String clientSecret;     // Stripe client secret
        private String paymentIntentId;
        private BigDecimal amount;
        private String currency;
    }

    // ----------------------------------------------------------------
    // PAGE (pagination)
    // ----------------------------------------------------------------
    @Data @Builder
    public static class PageResponse<T> {
        private List<T> content;
        private int page;
        private int size;
        private long totalElements;
        private int totalPages;
        private boolean last;
    }

    // ----------------------------------------------------------------
    // API ERROR
    // ----------------------------------------------------------------
    @Data @Builder
    public static class ApiError {
        private int status;
        private String error;
        private String message;
        private OffsetDateTime timestamp;
        private String path;
    }
}
