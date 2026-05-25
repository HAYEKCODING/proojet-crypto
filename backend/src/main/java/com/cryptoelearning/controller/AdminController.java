package com.cryptoelearning.controller;

import com.cryptoelearning.dto.request.CourseRequests.*;
import com.cryptoelearning.dto.response.Responses.*;
import com.cryptoelearning.entity.User;
import com.cryptoelearning.repository.UserRepository;
import com.cryptoelearning.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final CourseService courseService;
    private final UserRepository userRepository;

    // ----------------------------------------------------------------
    // Formations
    // ----------------------------------------------------------------

    @PostMapping("/courses")
    public ResponseEntity<CourseResponse> createCourse(
            @Valid @RequestBody CreateCourseRequest request,
            @AuthenticationPrincipal User admin) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(courseService.createCourse(request, admin.getId()));
    }

    @PutMapping("/courses/{id}")
    public ResponseEntity<CourseResponse> updateCourse(
            @PathVariable UUID id,
            @RequestBody UpdateCourseRequest request,
            @AuthenticationPrincipal User admin) {
        return ResponseEntity.ok(courseService.updateCourse(id, request, admin.getId()));
    }

    @DeleteMapping("/courses/{id}")
    public ResponseEntity<Void> deleteCourse(@PathVariable UUID id) {
        courseService.deleteCourse(id);
        return ResponseEntity.noContent().build();
    }

    /** Publier / dépublier un cours */
    @PatchMapping("/courses/{id}/publish")
    public ResponseEntity<CourseResponse> togglePublish(
            @PathVariable UUID id,
            @RequestParam boolean publish,
            @AuthenticationPrincipal User admin) {
        UpdateCourseRequest req = new UpdateCourseRequest();
        req.setIsPublished(publish);
        return ResponseEntity.ok(courseService.updateCourse(id, req, admin.getId()));
    }

    // ----------------------------------------------------------------
    // Modules
    // ----------------------------------------------------------------

    @PostMapping("/courses/{courseId}/modules")
    public ResponseEntity<ModuleResponse> addModule(
            @PathVariable UUID courseId,
            @Valid @RequestBody CreateModuleRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(courseService.addModule(courseId, request));
    }

    // ----------------------------------------------------------------
    // Leçons
    // ----------------------------------------------------------------

    @PostMapping("/modules/{moduleId}/lessons")
    public ResponseEntity<LessonResponse> addLesson(
            @PathVariable UUID moduleId,
            @Valid @RequestBody CreateLessonRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(courseService.addLesson(moduleId, request));
    }

    @DeleteMapping("/lessons/{lessonId}")
    public ResponseEntity<Void> deleteLesson(@PathVariable UUID lessonId) {
        courseService.deleteLesson(lessonId);
        return ResponseEntity.noContent().build();
    }

    // ----------------------------------------------------------------
    // Utilisateurs
    // ----------------------------------------------------------------

    @GetMapping("/users")
    public ResponseEntity<List<UserResponse>> getAllUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        // Pagination pour éviter OOM avec findAll() sur grand volume
        org.springframework.data.domain.Pageable pageable =
            org.springframework.data.domain.PageRequest.of(page, size,
                org.springframework.data.domain.Sort.by("createdAt").descending());
        List<UserResponse> users = userRepository.findAll(pageable).stream()
                .map(AuthService::mapUserToResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @PatchMapping("/users/{userId}/activate")
    public ResponseEntity<Void> toggleUserActive(
            @PathVariable UUID userId,
            @RequestParam boolean active) {
        userRepository.findById(userId).ifPresent(u -> {
            u.setIsActive(active);
            userRepository.save(u);
        });
        return ResponseEntity.noContent().build();
    }

    // ----------------------------------------------------------------
    // Dashboard stats
    // ----------------------------------------------------------------

    @GetMapping("/stats")
    public ResponseEntity<AdminStatsResponse> getStats() {
        long totalUsers = userRepository.count();
        // Retourner les stats de base (à enrichir selon les besoins)
        return ResponseEntity.ok(AdminStatsResponse.builder()
                .totalUsers(totalUsers)
                .build());
    }

    // DTO interne stats
    @lombok.Data @lombok.Builder
    public static class AdminStatsResponse {
        private long totalUsers;
        private long totalCourses;
        private long totalEnrollments;
        private long totalRevenue;
    }
}
