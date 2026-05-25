package com.cryptoelearning.repository;

import com.cryptoelearning.entity.ProgressTracking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProgressRepository extends JpaRepository<ProgressTracking, UUID> {
    Optional<ProgressTracking> findByUserIdAndLessonId(UUID userId, UUID lessonId);
    List<ProgressTracking> findByUserIdAndCourseId(UUID userId, UUID courseId);

    @Query("SELECT COUNT(p) FROM ProgressTracking p WHERE p.user.id = :userId AND p.course.id = :courseId AND p.isCompleted = true")
    int countCompletedByUserAndCourse(@Param("userId") UUID userId, @Param("courseId") UUID courseId);
}
