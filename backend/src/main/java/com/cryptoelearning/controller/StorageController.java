package com.cryptoelearning.controller;

import com.cryptoelearning.dto.response.Responses.*;
import com.cryptoelearning.service.StorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.UUID;

@RestController
@RequestMapping("/api/upload")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class StorageController {

    private final StorageService storageService;

    /** Upload vidéo d'une leçon */
    @PostMapping("/video/{lessonId}")
    public ResponseEntity<UploadResponse> uploadVideo(
            @RequestParam("file") MultipartFile file,
            @PathVariable UUID lessonId) throws IOException {
        return ResponseEntity.ok(storageService.uploadVideo(file, lessonId));
    }

    /** Upload document PDF */
    @PostMapping("/document")
    public ResponseEntity<UploadResponse> uploadDocument(
            @RequestParam("file") MultipartFile file,
            @RequestParam(required = false) UUID lessonId,
            @RequestParam(required = false) UUID courseId) throws IOException {
        return ResponseEntity.ok(storageService.uploadDocument(file, lessonId, courseId));
    }

    /** Upload image/thumbnail d'un cours */
    @PostMapping("/image/{courseId}")
    public ResponseEntity<UploadResponse> uploadImage(
            @RequestParam("file") MultipartFile file,
            @PathVariable UUID courseId) throws IOException {
        return ResponseEntity.ok(storageService.uploadImage(file, courseId));
    }
}
