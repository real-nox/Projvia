package org.project_task.backend.dto;

import java.util.List;

public record ProjectCreatedDTO(Long projectId, List<Long> memberIds) {}