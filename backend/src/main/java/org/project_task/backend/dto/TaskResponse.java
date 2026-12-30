package org.project_task.backend.dto;

import org.project_task.backend.entities.enums.STATUS;

import java.time.Instant;

public record TaskResponse(
        Long id,
        String title,
        Instant updated_at,
        Instant created_at,
        Long id_project,
        //todo add comments
        STATUS status,
        Long id_user
) {
}
