package org.project_task.backend.dto;

import org.project_task.backend.entities.enums.ROLES;

public record OrgMembersDTO(
        Long id,
        String username,
        ROLES role
) {
}
