package com.cryptoelearning.repository;

import com.cryptoelearning.entity.Module;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.UUID;

@Repository
public interface ModuleRepository extends JpaRepository<Module, UUID> {
    List<Module> findByCourseIdOrderByPositionAsc(UUID courseId);

    @Query("SELECT COALESCE(MAX(m.position), -1) FROM Module m WHERE m.course.id = :courseId")
    int findMaxPositionByCourseId(@Param("courseId") UUID courseId);
}
