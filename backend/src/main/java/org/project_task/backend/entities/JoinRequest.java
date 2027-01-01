package org.project_task.backend.entities;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.project_task.backend.entities.enums.REQUEST_STATUS;

import java.time.Instant;

@Data
@Entity
@Table(name = "join_requests")
public class JoinRequest {
    @EmbeddedId
    private JoinRequestId id;

    @MapsId("userId")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_user", nullable = false)
    private User user;

    @MapsId("organizationId")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_org", nullable = false)
    private Organization organization;

    @Enumerated(EnumType.STRING)
    private REQUEST_STATUS status;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
}
