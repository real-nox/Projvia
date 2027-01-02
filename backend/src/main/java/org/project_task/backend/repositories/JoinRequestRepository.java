package org.project_task.backend.repositories;

import org.project_task.backend.entities.JoinRequest;
import org.project_task.backend.entities.JoinRequestId;
import org.project_task.backend.entities.Organization;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface JoinRequestRepository extends JpaRepository<JoinRequest, Long> {
    List<JoinRequest> findAllByOrganization(Organization organization);

    Optional<JoinRequest> findById(JoinRequestId joinRequestId);
}
