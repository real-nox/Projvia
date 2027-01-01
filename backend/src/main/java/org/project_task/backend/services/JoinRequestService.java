package org.project_task.backend.services;

import org.project_task.backend.entities.JoinRequest;
import org.project_task.backend.entities.Organization;
import org.project_task.backend.repositories.JoinRequestRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class JoinRequestService {
    private final JoinRequestRepository joinRequestRepository;

    public JoinRequestService(JoinRequestRepository joinRequestRepository) {
        this.joinRequestRepository = joinRequestRepository;
    }

    public List<JoinRequest> getOrganizationJoinRequests(Organization organization) {
        return joinRequestRepository.findAllByOrganization(organization);
    }
}
