package com.cryptoelearning.repository;

import com.cryptoelearning.entity.Lesson;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface LessonRepository extends JpaRepository<Lesson, UUID> {

    @Query("SELECT COALESCE(MAX(l.position), -1) FROM Lesson l WHERE l.module.id = :moduleId")
    int findMaxPositionByModuleId(@Param("moduleId") UUID moduleId);

    @Query("SELECT COUNT(l) FROM Lesson l WHERE l.module.course.id = :courseId")
    int countByCourseId(@Param("courseId") UUID courseId);

    // Fetch complet pour eviter LazyInitializationException dans StorageService
    @Query("SELECT l FROM Lesson l JOIN FETCH l.module m JOIN FETCH m.course WHERE l.id = :id")
    Optional<Lesson> findByIdWithModuleAndCourse(@Param("id") UUID id);
}
