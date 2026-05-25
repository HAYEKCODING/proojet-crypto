package com.cryptoelearning.controller;

import com.cryptoelearning.dto.request.CourseRequests.*;
import com.cryptoelearning.dto.response.Responses.*;
import com.cryptoelearning.entity.User;
import com.cryptoelearning.service.CourseService;
import com.cryptoelearning.service.StorageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/courses")
@RequiredArgsConstructor
public class CourseController {

    private final CourseService courseService;
    private final StorageService storageService;

    /** Liste paginée des formations publiées */
    @GetMapping
    public ResponseEntity<PageResponse<CourseResponse>> getCourses(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @AuthenticationPrincipal User user) {
        UUID userId = user != null ? user.getId() : null;
        return ResponseEntity.ok(courseService.getPublishedCourses(page, size, userId));
    }

    /** Formations mises en avant */
    @GetMapping("/featured")
    public ResponseEntity<List<CourseResponse>> getFeatured() {
        return ResponseEntity.ok(courseService.getFeaturedCourses());
    }

    /** Détail d'une formation */
    @GetMapping("/{id}")
    public ResponseEntity<CourseResponse> getCourse(
            @PathVariable UUID id,
            @AuthenticationPrincipal User user) {
        UUID userId = user != null ? user.getId() : null;
        return ResponseEntity.ok(courseService.getCourseById(id, userId));
    }

    /** URL vidéo signée pour une leçon (sécurisée) */
    @GetMapping("/lessons/{lessonId}/video")
    public ResponseEntity<VideoAccessResponse> getLessonVideo(
            @PathVariable UUID lessonId,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(storageService.getVideoSignedUrl(lessonId, user.getId()));
    }
}
