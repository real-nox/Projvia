package org.project_task.backend.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.Setter;

import java.io.Serializable;

@Getter
@Setter
@EqualsAndHashCode
@Embeddable
public class JoinRequestId implements Serializable {
    @Column(name = "id_user", nullable = false)
    private Long userId;

    @Column(name = "id_org", nullable = false)
    private Long organizationId;


    public JoinRequestId(Long organizationId, Long userId) {
        this.organizationId = organizationId;
        this.userId = userId;
    }

    public JoinRequestId() {}
}