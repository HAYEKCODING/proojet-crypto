package com.cryptoelearning.service;

import com.cryptoelearning.dto.request.CourseRequests.*;
import com.cryptoelearning.dto.response.Responses.*;
import com.cryptoelearning.entity.*;
import com.cryptoelearning.entity.Module;
import com.cryptoelearning.exception.ApiException;
import com.cryptoelearning.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CourseService {

    private final CourseRepository courseRepository;
    private final ModuleRepository moduleRepository;
    private final LessonRepository lessonRepository;
    private final UserRepository userRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final ProgressRepository progressRepository;

    // ----------------------------------------------------------------
    // Lecture publique
    // ----------------------------------------------------------------

    @Transactional(readOnly = true)
    public PageResponse<CourseResponse> getPublishedCourses(int page, int size, UUID currentUserId) {
        Page<Course> coursePage = courseRepository.findAllPublished(
                PageRequest.of(page, size, Sort.by("createdAt").descending()));

        List<CourseResponse> content = coursePage.getContent().stream()
                .map(c -> mapToCourseResponse(c, currentUserId, false))
                .collect(Collectors.toList());

        return PageResponse.<CourseResponse>builder()
                .content(content)
                .page(page)
                .size(size)
                .totalElements(coursePage.getTotalElements())
                .totalPages(coursePage.getTotalPages())
                .last(coursePage.isLast())
                .build();
    }

    @Transactional(readOnly = true)
    public List<CourseResponse> getFeaturedCourses() {
        return courseRepository.findFeatured().stream()
                .map(c -> mapToCourseResponse(c, null, false))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CourseResponse getCourseById(UUID id, UUID currentUserId) {
        Course course = courseRepository.findByIdWithModulesAndLessons(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Formation non trouvée"));

        if (!course.getIsPublished() && (currentUserId == null || !isAdmin(currentUserId))) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Formation non disponible");
        }

        return mapToCourseResponse(course, currentUserId, true);
    }

    // ----------------------------------------------------------------
    // CRUD Admin
    // ----------------------------------------------------------------

    @Transactional
    public CourseResponse createCourse(CreateCourseRequest request, UUID instructorId) {
        User instructor = userRepository.findById(instructorId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Instructeur non trouvé"));

        String slug = generateUniqueSlug(request.getTitle());

        Course course = Course.builder()
                .title(request.getTitle())
                .slug(slug)
                .description(request.getDescription())
                .shortDescription(request.getShortDescription())
                .price(request.getPrice())
                .currency(request.getCurrency() != null ? request.getCurrency() : "EUR")
                .level(request.getLevel() != null ? request.getLevel() : "BEGINNER")
                .language(request.getLanguage() != null ? request.getLanguage() : "fr")
                .thumbnailUrl(request.getThumbnailUrl())
                .durationHours(request.getDurationHours())
                .instructor(instructor)
                .isPublished(false)
                .isFeatured(false)
                .build();

        course = courseRepository.save(course);
        return mapToCourseResponse(course, instructorId, false);
    }

    @Transactional
    public CourseResponse updateCourse(UUID id, UpdateCourseRequest request, UUID currentUserId) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Formation non trouvée"));

        if (request.getTitle() != null)            course.setTitle(request.getTitle());
        if (request.getDescription() != null)      course.setDescription(request.getDescription());
        if (request.getShortDescription() != null) course.setShortDescription(request.getShortDescription());
        if (request.getPrice() != null)            course.setPrice(request.getPrice());
        if (request.getCurrency() != null)         course.setCurrency(request.getCurrency());
        if (request.getLevel() != null)            course.setLevel(request.getLevel());
        if (request.getLanguage() != null)         course.setLanguage(request.getLanguage());
        if (request.getThumbnailUrl() != null)     course.setThumbnailUrl(request.getThumbnailUrl());
        if (request.getDurationHours() != null)    course.setDurationHours(request.getDurationHours());
        if (request.getIsPublished() != null)      course.setIsPublished(request.getIsPublished());
        if (request.getIsFeatured() != null)       course.setIsFeatured(request.getIsFeatured());

        course = courseRepository.save(course);
        return mapToCourseResponse(course, currentUserId, false);
    }

    @Transactional
    public void deleteCourse(UUID id) {
        if (!courseRepository.existsById(id)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Formation non trouvée");
        }
        courseRepository.deleteById(id);
    }

    // ----------------------------------------------------------------
    // Modules
    // ----------------------------------------------------------------

    @Transactional
    public ModuleResponse addModule(UUID courseId, CreateModuleRequest request) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Formation non trouvée"));

        int maxPos = moduleRepository.findMaxPositionByCourseId(courseId);

        Module module = Module.builder()
                .course(course)
                .title(request.getTitle())
                .description(request.getDescription())
                .position(request.getPosition() != null ? request.getPosition() : maxPos + 1)
                .build();

        module = moduleRepository.save(module);
        return mapToModuleResponse(module, null, false);
    }

    // ----------------------------------------------------------------
    // Lessons
    // ----------------------------------------------------------------

    @Transactional
    public LessonResponse addLesson(UUID moduleId, CreateLessonRequest request) {
        Module module = moduleRepository.findById(moduleId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Module non trouvé"));

        int maxPos = lessonRepository.findMaxPositionByModuleId(moduleId);

        Lesson lesson = Lesson.builder()
                .module(module)
                .title(request.getTitle())
                .description(request.getDescription())
                .position(request.getPosition() != null ? request.getPosition() : maxPos + 1)
                .isFreePreview(Boolean.TRUE.equals(request.getIsFreePreview()))
                .durationSeconds(request.getDurationSeconds())
                .build();

        lesson = lessonRepository.save(lesson);
        return mapToLessonResponse(lesson, null, false);
    }

    @Transactional
    public void deleteLesson(UUID lessonId) {
        if (!lessonRepository.existsById(lessonId)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Leçon non trouvée");
        }
        lessonRepository.deleteById(lessonId);
    }

    // ----------------------------------------------------------------
    // Mapping helpers
    // ----------------------------------------------------------------

    public CourseResponse mapToCourseResponse(Course course, UUID currentUserId, boolean withModules) {
        boolean isEnrolled = currentUserId != null &&
                enrollmentRepository.existsByUserIdAndCourseId(currentUserId, course.getId());

        CourseResponse.CourseResponseBuilder builder = CourseResponse.builder()
                .id(course.getId())
                .title(course.getTitle())
                .slug(course.getSlug())
                .description(course.getDescription())
                .shortDescription(course.getShortDescription())
                .thumbnailUrl(course.getThumbnailUrl())
                .price(course.getPrice())
                .currency(course.getCurrency())
                .level(course.getLevel())
                .language(course.getLanguage())
                .durationHours(course.getDurationHours())
                .isPublished(course.getIsPublished())
                .isFeatured(course.getIsFeatured())
                .enrollmentCount(course.getEnrollmentCount())
                .totalLessons(course.getTotalLessons())
                .isEnrolled(isEnrolled)
                .createdAt(course.getCreatedAt())
                .instructor(mapToInstructorResponse(course.getInstructor()));

        // La previewVideoUrl est incluse seulement pour la bande annonce publique
        if (course.getPreviewVideoUrl() != null) {
            builder.previewVideoUrl(course.getPreviewVideoUrl());
        }

        if (withModules) {
            List<ModuleResponse> modules = course.getModules().stream()
                    .map(m -> mapToModuleResponse(m, currentUserId, isEnrolled))
                    .collect(Collectors.toList());
            builder.modules(modules);
        }

        return builder.build();
    }

    private ModuleResponse mapToModuleResponse(Module module, UUID currentUserId, boolean enrolled) {
        List<LessonResponse> lessons = module.getLessons().stream()
                .map(l -> mapToLessonResponse(l, currentUserId, enrolled))
                .collect(Collectors.toList());

        return ModuleResponse.builder()
                .id(module.getId())
                .title(module.getTitle())
                .description(module.getDescription())
                .position(module.getPosition())
                .lessons(lessons)
                .build();
    }

    private LessonResponse mapToLessonResponse(Lesson lesson, UUID currentUserId, boolean enrolled) {
        Boolean isCompleted = false;
        Integer lastPos = 0;

        if (currentUserId != null) {
            var progress = progressRepository.findByUserIdAndLessonId(currentUserId, lesson.getId());
            if (progress.isPresent()) {
                isCompleted = progress.get().getIsCompleted();
                lastPos = progress.get().getLastPosition();
            }
        }

        return LessonResponse.builder()
                .id(lesson.getId())
                .title(lesson.getTitle())
                .description(lesson.getDescription())
                .durationSeconds(lesson.getDurationSeconds())
                .position(lesson.getPosition())
                .isFreePreview(lesson.getIsFreePreview())
                .isCompleted(isCompleted)
                .lastPosition(lastPos)
                .build();
    }

    private InstructorResponse mapToInstructorResponse(User instructor) {
        if (instructor == null) return null;
        return InstructorResponse.builder()
                .id(instructor.getId())
                .firstName(instructor.getFirstName())
                .lastName(instructor.getLastName())
                .avatarUrl(instructor.getAvatarUrl())
                .bio(instructor.getBio())
                .build();
    }

    private String generateUniqueSlug(String title) {
        String base = Normalizer.normalize(title.toLowerCase(), Normalizer.Form.NFD)
                .replaceAll("[^\\p{ASCII}]", "")
                .replaceAll("[^a-z0-9\\s-]", "")
                .replaceAll("\\s+", "-")
                .replaceAll("-+", "-")
                .trim();

        String slug = base;
        int counter = 1;
        while (courseRepository.existsBySlug(slug)) {
            slug = base + "-" + counter++;
        }
        return slug;
    }

    private boolean isAdmin(UUID userId) {
        return userRepository.findById(userId)
                .map(User::isAdmin)
                .orElse(false);
    }
}
