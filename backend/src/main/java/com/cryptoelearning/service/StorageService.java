package com.cryptoelearning.service;

import com.cryptoelearning.dto.response.Responses.*;
import com.cryptoelearning.entity.*;
import com.cryptoelearning.exception.ApiException;
import com.cryptoelearning.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.*;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;

import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class StorageService {

    private final S3Client s3Client;
    private final S3Presigner s3Presigner;
    private final DocumentRepository documentRepository;
    private final LessonRepository lessonRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;

    @Value("${app.storage.bucket-name}")
    private String bucketName;

    @Value("${app.storage.signed-url-expiration}")
    private int signedUrlExpirationSeconds;

    @Value("${app.storage.allowed-video-types}")
    private String allowedVideoTypes;

    @Value("${app.storage.allowed-doc-types}")
    private String allowedDocTypes;

    @Value("${app.storage.allowed-image-types}")
    private String allowedImageTypes;

    @Value("${app.storage.max-video-size}")
    private long maxVideoSize;

    @Value("${app.storage.max-doc-size}")
    private long maxDocSize;

    @Value("${app.storage.max-image-size}")
    private long maxImageSize;

    // ----------------------------------------------------------------
    // Upload vidéo (admin seulement)
    // ----------------------------------------------------------------

    @Transactional
    public UploadResponse uploadVideo(MultipartFile file, UUID lessonId) throws IOException {
        validateFile(file, allowedVideoTypes, maxVideoSize);

        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Leçon non trouvée"));

        // Suppression de l'ancienne vidéo si elle existe
        if (lesson.getVideoKey() != null) {
            deleteFromStorage(lesson.getVideoKey());
        }

        String key = buildKey("videos", lessonId.toString(), file.getOriginalFilename());
        uploadToStorage(file, key);

        lesson.setVideoKey(key);
        lessonRepository.save(lesson);

        log.info("Vidéo uploadée : {} pour la leçon {}", key, lessonId);

        return UploadResponse.builder()
                .fileKey(key)
                .fileName(file.getOriginalFilename())
                .fileSize(file.getSize())
                .mimeType(file.getContentType())
                .build();
    }

    // ----------------------------------------------------------------
    // Upload PDF / document
    // ----------------------------------------------------------------

    @Transactional
    public UploadResponse uploadDocument(MultipartFile file, UUID lessonId, UUID courseId) throws IOException {
        validateFile(file, allowedDocTypes, maxDocSize);

        String folder = lessonId != null ? "lessons/" + lessonId : "courses/" + courseId;
        String key = buildKey("documents/" + folder, UUID.randomUUID().toString(), file.getOriginalFilename());
        uploadToStorage(file, key);

        Document document = Document.builder()
                .name(file.getOriginalFilename())
                .fileKey(key)
                .fileSize(file.getSize())
                .mimeType(file.getContentType())
                .build();

        if (lessonId != null) {
            document.setLesson(lessonRepository.findById(lessonId)
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Leçon non trouvée")));
        }
        if (courseId != null) {
            document.setCourse(courseRepository.findById(courseId)
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Formation non trouvée")));
        }

        document = documentRepository.save(document);

        return UploadResponse.builder()
                .fileKey(key)
                .fileName(file.getOriginalFilename())
                .fileSize(file.getSize())
                .mimeType(file.getContentType())
                .documentId(document.getId())
                .build();
    }

    // ----------------------------------------------------------------
    // Upload image (thumbnail)
    // ----------------------------------------------------------------

    public UploadResponse uploadImage(MultipartFile file, UUID courseId) throws IOException {
        validateFile(file, allowedImageTypes, maxImageSize);

        String key = buildKey("images/courses", courseId.toString(), file.getOriginalFilename());
        uploadToStorage(file, key);

        // Mise à jour du thumbnail du cours
        courseRepository.findById(courseId).ifPresent(course -> {
            course.setThumbnailUrl(key);
            courseRepository.save(course);
        });

        return UploadResponse.builder()
                .fileKey(key)
                .fileName(file.getOriginalFilename())
                .fileSize(file.getSize())
                .mimeType(file.getContentType())
                .build();
    }

    // ----------------------------------------------------------------
    // Génération de Signed URL (accès sécurisé aux vidéos)
    // ----------------------------------------------------------------

    public VideoAccessResponse getVideoSignedUrl(UUID lessonId, UUID userId) {
        // findByIdWithModuleAndCourse évite LazyInitializationException
        // lors de lesson.getModule().getCourse()
        Lesson lesson = lessonRepository.findByIdWithModuleAndCourse(lessonId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Leçon non trouvée"));

        if (lesson.getVideoKey() == null) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Aucune vidéo pour cette leçon");
        }

        // Vérification accès : preview gratuite OU inscrit au cours
        boolean hasAccess = Boolean.TRUE.equals(lesson.getIsFreePreview()) ||
                enrollmentRepository.existsByUserIdAndCourseId(
                        userId, lesson.getModule().getCourse().getId());

        if (!hasAccess) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Accès refusé — inscrivez-vous à cette formation");
        }

        String signedUrl = generateSignedUrl(lesson.getVideoKey());
        long expiresAt = Instant.now().plusSeconds(signedUrlExpirationSeconds).toEpochMilli();

        return VideoAccessResponse.builder()
                .signedUrl(signedUrl)
                .expiresAt(expiresAt)
                .durationSeconds(lesson.getDurationSeconds())
                .build();
    }

    public String generateSignedUrl(String key) {
        var presignRequest = GetObjectPresignRequest.builder()
                .signatureDuration(Duration.ofSeconds(signedUrlExpirationSeconds))
                .getObjectRequest(GetObjectRequest.builder()
                        .bucket(bucketName)
                        .key(key)
                        .build())
                .build();

        return s3Presigner.presignGetObject(presignRequest)
                .url()
                .toString();
    }

    // ----------------------------------------------------------------
    // Helpers privés
    // ----------------------------------------------------------------

    private void uploadToStorage(MultipartFile file, String key) throws IOException {
        s3Client.putObject(
                PutObjectRequest.builder()
                        .bucket(bucketName)
                        .key(key)
                        .contentType(file.getContentType())
                        .contentLength(file.getSize())
                        .build(),
                RequestBody.fromInputStream(file.getInputStream(), file.getSize()));
    }

    private void deleteFromStorage(String key) {
        try {
            s3Client.deleteObject(DeleteObjectRequest.builder()
                    .bucket(bucketName)
                    .key(key)
                    .build());
        } catch (Exception e) {
            log.warn("Impossible de supprimer le fichier : {}", key);
        }
    }

    private String buildKey(String folder, String id, String originalFilename) {
        String ext = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            ext = originalFilename.substring(originalFilename.lastIndexOf("."));
        }
        return folder + "/" + id + "/" + UUID.randomUUID() + ext;
    }

    private void validateFile(MultipartFile file, String allowedTypes, long maxSize) {
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Fichier vide ou manquant");
        }
        List<String> types = Arrays.asList(allowedTypes.split(","));
        if (!types.contains(file.getContentType())) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Type de fichier non autorisé : " + file.getContentType() +
                    ". Types acceptés : " + allowedTypes);
        }
        if (file.getSize() > maxSize) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Fichier trop volumineux (max " + (maxSize / 1024 / 1024) + " MB)");
        }
    }
}
