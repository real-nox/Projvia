package org.project_task.backend.dto;

import jakarta.annotation.Nullable;
import org.project_task.backend.entities.enums.STATUS;

import java.time.Instant;

public record TaskInfoDTO(
        Long id,
        String title,
        Long user_id,
        @Nullable String username,
        Long project_id,
        Instant created_at,
        Instant updated_at,
        STATUS status,
        Instant due_to
) {
    public TaskInfoDTO(Long id, String title, Long user_id, Long project_id, Instant created_at, Instant updated_at, STATUS status, Instant due_to) {
        this(id, title, user_id, " ", project_id, created_at, updated_at, status, due_to);
    }
}
