package com.cryptoelearning.service;

import com.cryptoelearning.dto.request.CourseRequests.*;
import com.cryptoelearning.dto.response.Responses.*;
import com.cryptoelearning.entity.*;
import com.cryptoelearning.exception.ApiException;
import com.cryptoelearning.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProgressService {

    private final ProgressRepository progressRepository;
    private final LessonRepository lessonRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;

    @Transactional
    public LessonProgressResponse updateProgress(UUID userId, UUID lessonId, UpdateProgressRequest request) {
        // findByIdWithModuleAndCourse pour éviter LazyInitializationException
        // lors de lesson.getModule().getCourse()
        Lesson lesson = lessonRepository.findByIdWithModuleAndCourse(lessonId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Leçon non trouvée"));

        Course course = lesson.getModule().getCourse();

        // Vérification inscription
        if (!enrollmentRepository.existsByUserIdAndCourseId(userId, course.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Vous n'êtes pas inscrit à cette formation");
        }

        // getReferenceById évite un SELECT inutile tout en fournissant
        // un proxy JPA valide pour la relation @ManyToOne
        User userRef = userRepository.getReferenceById(userId);

        ProgressTracking progress = progressRepository
                .findByUserIdAndLessonId(userId, lessonId)
                .orElseGet(() -> ProgressTracking.builder()
                        .user(userRef)
                        .lesson(lesson)
                        .course(course)
                        .build());

        progress.setWatchSeconds(request.getWatchSeconds());
        progress.setLastPosition(request.getLastPosition());

        if (Boolean.TRUE.equals(request.getIsCompleted()) && !Boolean.TRUE.equals(progress.getIsCompleted())) {
            progress.setIsCompleted(true);
            progress.setCompletedAt(OffsetDateTime.now());
        }

        progress = progressRepository.save(progress);

        return LessonProgressResponse.builder()
                .lessonId(lessonId)
                .isCompleted(progress.getIsCompleted())
                .lastPosition(progress.getLastPosition())
                .watchSeconds(progress.getWatchSeconds())
                .build();
    }

    @Transactional(readOnly = true)
    public CourseProgressResponse getCourseProgress(UUID userId, UUID courseId) {
        if (!enrollmentRepository.existsByUserIdAndCourseId(userId, courseId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Vous n'êtes pas inscrit à cette formation");
        }

        int total = lessonRepository.countByCourseId(courseId);
        int completed = progressRepository.countCompletedByUserAndCourse(userId, courseId);
        double pct = total > 0 ? (double) completed / total * 100 : 0.0;

        List<LessonProgressResponse> lessonProgress = progressRepository
                .findByUserIdAndCourseId(userId, courseId).stream()
                .map(p -> LessonProgressResponse.builder()
                        .lessonId(p.getLesson().getId())
                        .isCompleted(p.getIsCompleted())
                        .lastPosition(p.getLastPosition())
                        .watchSeconds(p.getWatchSeconds())
                        .build())
                .collect(Collectors.toList());

        return CourseProgressResponse.builder()
                .courseId(courseId)
                .totalLessons(total)
                .completedLessons(completed)
                .progressPercent(Math.round(pct * 10.0) / 10.0)
                .lessonProgress(lessonProgress)
                .build();
    }
}
