package com.cryptoelearning.repository;

import com.cryptoelearning.entity.Course;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CourseRepository extends JpaRepository<Course, UUID> {

    @Query("SELECT c FROM Course c LEFT JOIN FETCH c.instructor WHERE c.isPublished = true")
    Page<Course> findAllPublished(Pageable pageable);

    @Query("SELECT c FROM Course c LEFT JOIN FETCH c.instructor WHERE c.isFeatured = true AND c.isPublished = true")
    List<Course> findFeatured();

    Optional<Course> findBySlug(String slug);

    @Query("SELECT c FROM Course c LEFT JOIN FETCH c.instructor LEFT JOIN FETCH c.modules m LEFT JOIN FETCH m.lessons WHERE c.id = :id")
    Optional<Course> findByIdWithModulesAndLessons(@Param("id") UUID id);

    boolean existsBySlug(String slug);

    @Query("SELECT COUNT(c) FROM Course c WHERE c.instructor.id = :instructorId")
    long countByInstructorId(@Param("instructorId") UUID instructorId);
}
