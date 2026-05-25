package com.cryptoelearning.controller;

import com.cryptoelearning.dto.request.CourseRequests.*;
import com.cryptoelearning.dto.response.Responses.*;
import com.cryptoelearning.entity.User;
import com.cryptoelearning.service.ProgressService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/progress")
@RequiredArgsConstructor
public class ProgressController {

    private final ProgressService progressService;

    /** Mettre à jour la progression d'une leçon */
    @PutMapping("/lessons/{lessonId}")
    public ResponseEntity<LessonProgressResponse> updateProgress(
            @PathVariable UUID lessonId,
            @Valid @RequestBody UpdateProgressRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(progressService.updateProgress(user.getId(), lessonId, request));
    }

    /** Progression globale sur un cours */
    @GetMapping("/courses/{courseId}")
    public ResponseEntity<CourseProgressResponse> getCourseProgress(
            @PathVariable UUID courseId,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(progressService.getCourseProgress(user.getId(), courseId));
    }
}
