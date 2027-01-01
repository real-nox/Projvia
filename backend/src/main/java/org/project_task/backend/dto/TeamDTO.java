package org.project_task.backend.dto;

import jakarta.annotation.Nullable;
import org.project_task.backend.entities.enums.REQUEST_STATUS;
import org.project_task.backend.entities.enums.ROLES;

import java.time.Instant;

public record TeamDTO(
        Long id,
        String username,
        String email,
        Instant joined_at,
        @Nullable ROLES role,
        @Nullable REQUEST_STATUS status

) {
}
