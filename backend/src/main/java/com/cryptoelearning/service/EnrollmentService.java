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
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final LessonRepository lessonRepository;
    private final ProgressRepository progressRepository;

    @Transactional
    public EnrollmentResponse enroll(UUID userId, EnrollRequest request) {
        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Formation non trouvée"));

        if (!course.getIsPublished()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cette formation n'est pas disponible");
        }

        if (enrollmentRepository.existsByUserIdAndCourseId(userId, course.getId())) {
            throw new ApiException(HttpStatus.CONFLICT, "Vous êtes déjà inscrit à cette formation");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Utilisateur non trouvé"));

        Enrollment enrollment = Enrollment.builder()
                .user(user)
                .course(course)
                .status("ACTIVE")
                .build();

        enrollment = enrollmentRepository.save(enrollment);

        return buildEnrollmentResponse(enrollment);
    }

    @Transactional(readOnly = true)
    public List<EnrollmentResponse> getMyEnrollments(UUID userId) {
        return enrollmentRepository.findByUserIdOrderByEnrolledAtDesc(userId).stream()
                .map(this::buildEnrollmentResponse)
                .collect(Collectors.toList());
    }

    private EnrollmentResponse buildEnrollmentResponse(Enrollment enrollment) {
        int total = lessonRepository.countByCourseId(enrollment.getCourse().getId());
        int completed = total > 0
                ? progressRepository.countCompletedByUserAndCourse(
                        enrollment.getUser().getId(), enrollment.getCourse().getId())
                : 0;

        double progressPct = total > 0 ? (double) completed / total * 100 : 0.0;

        return EnrollmentResponse.builder()
                .id(enrollment.getId())
                .courseId(enrollment.getCourse().getId())
                .courseTitle(enrollment.getCourse().getTitle())
                .courseThumbnailUrl(enrollment.getCourse().getThumbnailUrl())
                .status(enrollment.getStatus())
                .enrolledAt(enrollment.getEnrolledAt())
                .expiresAt(enrollment.getExpiresAt())
                .completedLessons(completed)
                .totalLessons(total)
                .progressPercent(Math.round(progressPct * 10.0) / 10.0)
                .build();
    }
}
