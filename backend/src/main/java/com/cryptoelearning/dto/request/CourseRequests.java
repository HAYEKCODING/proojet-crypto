package com.cryptoelearning.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

public class CourseRequests {

    @Data
    public static class CreateCourseRequest {
        @NotBlank(message = "Titre requis")
        @Size(max = 255)
        private String title;

        @NotBlank(message = "Description requise")
        private String description;

        @Size(max = 500)
        private String shortDescription;

        @NotNull
        @DecimalMin(value = "0.00", message = "Prix invalide")
        private BigDecimal price;

        private String currency = "EUR";

        @Pattern(regexp = "BEGINNER|INTERMEDIATE|ADVANCED")
        private String level = "BEGINNER";

        private String language = "fr";
        private String thumbnailUrl;
        private BigDecimal durationHours;
    }

    @Data
    public static class UpdateCourseRequest {
        @Size(max = 255)
        private String title;
        private String description;
        @Size(max = 500)
        private String shortDescription;
        @DecimalMin("0.00")
        private BigDecimal price;
        private String currency;
        private String level;
        private String language;
        private String thumbnailUrl;
        private BigDecimal durationHours;
        private Boolean isPublished;
        private Boolean isFeatured;
    }

    @Data
    public static class CreateModuleRequest {
        @NotBlank
        @Size(max = 255)
        private String title;
        private String description;
        private Integer position = 0;
    }

    @Data
    public static class CreateLessonRequest {
        @NotBlank
        @Size(max = 255)
        private String title;
        private String description;
        private Integer position = 0;
        private Boolean isFreePreview = false;
        private Integer durationSeconds;
    }

    @Data
    public static class UpdateProgressRequest {
        @NotNull
        private Integer watchSeconds;
        @NotNull
        private Integer lastPosition;
        private Boolean isCompleted = false;
    }

    @Data
    public static class EnrollRequest {
        @NotNull
        private java.util.UUID courseId;
    }
}
