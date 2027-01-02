package org.project_task.backend.services;

import org.project_task.backend.dto.*;
import org.project_task.backend.entities.*;
import org.project_task.backend.entities.enums.REQUEST_STATUS;
import org.project_task.backend.entities.enums.ROLES;
import org.project_task.backend.repositories.JoinRequestRepository;
import org.project_task.backend.repositories.OrganizationRepository;
import org.project_task.backend.repositories.OrganizationUserRepository;
import org.project_task.backend.repositories.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class OrganizationService {
    private final OrganizationRepository organizationRepository;
    private final OrganizationUserRepository organizationUserRepository;
    private final AuthService authService;
    private final JoinRequestService joinRequestService;
    private final JoinRequestRepository joinRequestRepository;
    private final UserRepository userRepository;

    public OrganizationService(OrganizationRepository organizationRepository, OrganizationUserRepository organizationUserRepository, AuthService authService, JoinRequestService joinRequestService, JoinRequestRepository joinRequestRepository, UserRepository userRepository) {
        this.organizationRepository = organizationRepository;
        this.organizationUserRepository = organizationUserRepository;
        this.authService = authService;
        this.joinRequestService = joinRequestService;
        this.joinRequestRepository = joinRequestRepository;
        this.userRepository = userRepository;
    }

    public ResponseEntity<OrganizationResponseDTO> createOrganizationService(String orgName, String orgSlang, @AuthenticationPrincipal UserDetails details) {
        User current_user = authService.getUser(details);

        if (current_user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        Organization newOrg = new Organization();
        newOrg.setName(orgName);
        newOrg.setSlang(orgSlang);
        newOrg = organizationRepository.save(newOrg);

        System.out.println(current_user);
        OrganizationUser organization = new OrganizationUser();
        organization.setOrganization(newOrg);
        organization.setUser(current_user);
        organization.setRole(ROLES.OWNER);

        organizationUserRepository.save(organization);

        System.out.println(current_user + " " + newOrg);
        return ResponseEntity.status(HttpStatus.CREATED).body(new OrganizationResponseDTO("true", ""));
    }

    public ResponseEntity<?> getOrganizationsService(@AuthenticationPrincipal UserDetails details) {
        User current_user = authService.getUser(details);

        System.out.println(current_user);
        if (current_user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        List<OrgDashboardDTO> organizationUserList = organizationUserRepository.findByUser(current_user)
                .stream()
                .map(r -> new OrgDashboardDTO(
                        r.getUser().getId(),
                        r.getOrganization().getId(),
                        r.getOrganization().getName(),
                        r.getOrganization().getSlang(),
                        r.getRole().name(),
                        r.getCreatedAt(),
                        r.getVisitedAt()
                ))
                .toList();

        if (organizationUserList.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        System.out.println(organizationUserList);
        return ResponseEntity.ok(organizationUserList);
    }

    public ResponseEntity<?> getOrganizationMembersService(String slug, UserDetails details) {
        User current_user = authService.getUser(details);

        if (current_user == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        Organization org = organizationRepository.findBySlang(slug);

        if (org == null) return ResponseEntity.notFound().build();

        List<OrganizationUser> orgMembers = organizationUserRepository.findAllByOrganizationId(org.getId());

        if (orgMembers == null) return ResponseEntity.notFound().build();

        List<OrgMembersDTO> orgMembersDTO = new ArrayList<>();

        for (OrganizationUser oM : orgMembers) {
            orgMembersDTO.add(new OrgMembersDTO(oM.getUser().getId(), oM.getUser().getUsername(), oM.getRole()));
        }

        return ResponseEntity.ok(orgMembersDTO);
    }

    public ResponseEntity<?> getOrganizationRequestMembersService(String slug, UserDetails details) {
        User u = authService.getUser(details);

        if (u == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        Organization organization = organizationRepository.findBySlang(slug);

        if (organization == null) return ResponseEntity.notFound().build();

        List<JoinRequest> joinRequestList = joinRequestService.getOrganizationJoinRequests(organization);

        List<OrganizationUser> organizationUserList = organizationUserRepository.findAllByOrganizationId(organization.getId());

        if (organizationUserList.isEmpty()) return ResponseEntity.notFound().build();

        //List of team
        List<TeamDTO> teamDTOList = new ArrayList<>();

        for (JoinRequest oM : joinRequestList) {
            if (!oM.getStatus().equals(REQUEST_STATUS.ACTIVE)) {
                teamDTOList.add(
                        new TeamDTO(
                                oM.getUser().getId(),
                                oM.getUser().getUsername(),
                                oM.getUser().getEmail(),
                                oM.getCreatedAt(),
                                ROLES.EMPLOYEE,
                                oM.getStatus()
                                )
                );
            }
        }

        for (OrganizationUser oM : organizationUserList) {
            teamDTOList.add(
                    new TeamDTO(
                            oM.getUser().getId(),
                            oM.getUser().getUsername(),
                            oM.getUser().getEmail(),
                            oM.getCreatedAt(),
                            oM.getRole(),
                            REQUEST_STATUS.ACTIVE
                    )
            );
        }

        return ResponseEntity.ok(teamDTOList);
    }

    public ResponseEntity<?> sendOrganizationJoinRequestService(String slug, UserDetails details) {
        User u = authService.getUser(details);

        System.out.println(u);
        if (u == null) return  ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        Organization organization = organizationRepository.findBySlang(slug);

        if (organization == null) return ResponseEntity.notFound().build();

        if (organizationUserRepository.findByUserIdAndOrganizationId(u.getId(), organization.getId()).isPresent())
            return ResponseEntity.status(HttpStatus.CONFLICT).build();

        JoinRequest joinRequest = new JoinRequest();
        joinRequest.setUser(u);
        joinRequest.setOrganization(organization);
        joinRequest.setStatus(REQUEST_STATUS.PENDING);
        joinRequestRepository.save(joinRequest);

        return ResponseEntity.status(HttpStatus.CREATED).body(new OrganizationResponseDTO("true", ""));
    }

    public ResponseEntity<Void> acceptJoinRequest(String slug, Long member_id, UserDetails details) {
        User currentUser = authService.getUser(details);
        if (currentUser == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        User user = userRepository.findUsersById(member_id).orElse(null);
        if (user == null) return ResponseEntity.status(HttpStatus.NOT_FOUND).build();

        Organization organization = organizationRepository.findBySlang(slug);
        if (organization == null) return ResponseEntity.notFound().build();

        OrganizationUser organizationUser = new OrganizationUser();
        organizationUser.setUser(user);
        organizationUser.setOrganization(organization);
        organizationUser.setRole(ROLES.EMPLOYEE);
        organizationUserRepository.save(organizationUser);

        JoinRequestId joinRequestId = new JoinRequestId(organization.getId(), user.getId());
        JoinRequest request = joinRequestRepository.findById(joinRequestId).orElse(null);

        if (request == null) return ResponseEntity.notFound().build();

        request.setStatus(REQUEST_STATUS.ACTIVE);
        joinRequestRepository.save(request);

        return ResponseEntity.status(HttpStatus.OK).body(null);
    }

    public ResponseEntity<Void> declineJoinRequest(String slug, Long member_id, UserDetails details) {
        User currentUser = authService.getUser(details);
        if (currentUser == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        User user = userRepository.findUsersById(member_id).orElse(null);
        if (user == null) return ResponseEntity.status(HttpStatus.NOT_FOUND).build();

        Organization organization = organizationRepository.findBySlang(slug);
        if (organization == null) return ResponseEntity.notFound().build();

        JoinRequestId joinRequestId = new JoinRequestId(organization.getId(), user.getId());
        JoinRequest request = joinRequestRepository.findById(joinRequestId).orElse(null);

        if (request == null) return ResponseEntity.notFound().build();

        request.setStatus(REQUEST_STATUS.DECLINED);
        joinRequestRepository.save(request);

        return ResponseEntity.status(HttpStatus.OK).body(null);
    }

    public ResponseEntity<Void> removeOrganizationMemberService(String slug, Long member_id, UserDetails details) {
        User currentUser = authService.getUser(details);
        if (currentUser == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        User user = userRepository.findUsersById(member_id).orElse(null);
        if (user == null) return ResponseEntity.status(HttpStatus.NOT_FOUND).build();

        Organization organization = organizationRepository.findBySlang(slug);
        if (organization == null) return ResponseEntity.notFound().build();

        OrganizationUser organizationUser = organizationUserRepository.findByUserIdAndOrganizationId(user.getId(), organization.getId()).orElse(null);
        if (organizationUser == null) return ResponseEntity.notFound().build();

        organizationUserRepository.delete(organizationUser);

        return ResponseEntity.status(HttpStatus.OK).body(null);
    }

    public ResponseEntity<Void> updateOrganizationMemberRoleService(String slug, Long member_id, ROLES role, UserDetails details) {
        User currentUser = authService.getUser(details);
        if (currentUser == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        User user = userRepository.findUsersById(member_id).orElse(null);
        if (user == null) return ResponseEntity.status(HttpStatus.NOT_FOUND).build();

        Organization organization = organizationRepository.findBySlang(slug);
        if (organization == null) return ResponseEntity.notFound().build();

        OrganizationUser organizationUser = organizationUserRepository.findByUserIdAndOrganizationId(user.getId(), organization.getId()).orElse(null);
        if (organizationUser == null) return ResponseEntity.notFound().build();

        organizationUser.setRole(role);
        organizationUserRepository.save(organizationUser);

        return ResponseEntity.status(HttpStatus.OK).body(null);
    }

    public ResponseEntity<?> addOrganizationMemberService(String slug, String memberEmail, ROLES role, UserDetails details) {
        User u = authService.getUser(details);

        if (u == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        User member = userRepository.findUsersByEmail(memberEmail).orElse(null);

        if (member == null) return ResponseEntity.status(HttpStatus.NOT_FOUND).build();

        Organization organization = organizationRepository.findBySlang(slug);
        if (organization == null) return ResponseEntity.notFound().build();

        OrganizationUser organizationUser = organizationUserRepository.findByUserIdAndOrganizationId(member.getId(), organization.getId()).orElse(null);

        if (organizationUser != null) return ResponseEntity.status(HttpStatus.CONFLICT).build();

        organizationUser = new OrganizationUser();
        organizationUser.setOrganization(organization);
        organizationUser.setRole(role);
        organizationUser.setUser(member);
        organizationUserRepository.save(organizationUser);

        return ResponseEntity.status(HttpStatus.OK).body(null);
    }
}
