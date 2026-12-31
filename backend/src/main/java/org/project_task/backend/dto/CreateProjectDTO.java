package org.project_task.backend.dto;

import java.time.Instant;
import java.util.List;

public record CreateProjectDTO(
        String title,
        String description,
        Instant dueTo,
        List<Integer> memberIds,
        Long orgId
) {
}
