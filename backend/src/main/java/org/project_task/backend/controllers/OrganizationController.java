package org.project_task.backend.controllers;

import org.project_task.backend.dto.AddMemberDTO;
import org.project_task.backend.dto.CreateOrganizationDTO;
import org.project_task.backend.dto.OrganizationResponseDTO;
import org.project_task.backend.dto.UpdateOrgMemberRoleDTO;
import org.project_task.backend.entities.enums.ROLES;
import org.project_task.backend.services.OrganizationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/organization")
public class OrganizationController {
    private final OrganizationService organizationService;

    public OrganizationController(OrganizationService organizationService) {
        this.organizationService = organizationService;
    }

    @GetMapping("/")
    public ResponseEntity<?> getOrganizations(@AuthenticationPrincipal UserDetails details) {
        return organizationService.getOrganizationsService(details);
    }

    @PostMapping("/create")
    public ResponseEntity<OrganizationResponseDTO> createOrganization(@RequestBody CreateOrganizationDTO requestBody, @AuthenticationPrincipal UserDetails details) {
        return organizationService.createOrganizationService(requestBody.name(), requestBody.slang(), details);
    }

    @PostMapping("/{slug}/members")
    public ResponseEntity<?> getOrganizationMembers(@PathVariable String slug, @AuthenticationPrincipal UserDetails details) {
        return organizationService.getOrganizationMembersService(slug, details);
    }

    //Join requests
    @PostMapping("/{slug}/requests/members")
    public ResponseEntity<?> getOrganizationRequestMembers(@PathVariable String slug, @AuthenticationPrincipal UserDetails details) {
        return organizationService.getOrganizationRequestMembersService(slug, details);
    }

    @PostMapping("/{slug}/requests/join")
    public ResponseEntity<?> sendOrganizationJoinRequest(@PathVariable String slug, @AuthenticationPrincipal UserDetails details) {
        return organizationService.sendOrganizationJoinRequestService(slug, details);
    }

    @PostMapping("/{slug}/members/add")
    public ResponseEntity<?> addOrganizationMember(@PathVariable String slug, @RequestBody AddMemberDTO memberDTO, @AuthenticationPrincipal UserDetails details) {
        ROLES roleEnum = ROLES.valueOf(memberDTO.role());
        return organizationService.addOrganizationMemberService(slug, memberDTO.email(), roleEnum, details);
    }

    @PostMapping("/{slug}/requests/{user_id}/accept")
    public ResponseEntity<Void> acceptOrganizationJoinRequest(
            @PathVariable String slug,
            @PathVariable Long user_id,
            @AuthenticationPrincipal UserDetails details) {

        return organizationService.acceptJoinRequest(slug, user_id, details);
    }

    @PostMapping("/{slug}/requests/{user_id}/decline")
    public ResponseEntity<Void> declineOrganizationJoinRequest(
            @PathVariable String slug,
            @PathVariable Long user_id,
            @AuthenticationPrincipal UserDetails details) {

        return organizationService.declineJoinRequest(slug, user_id, details);
    }

    @PostMapping("/{slug}/members/{user_id}/remove")
    public ResponseEntity<Void> removeOrganizationMember(
            @PathVariable String slug,
            @PathVariable Long user_id,
            @AuthenticationPrincipal UserDetails details) {

        return organizationService.removeOrganizationMemberService(slug, user_id, details);
    }

    @PatchMapping("/{slug}/members/{user_id}/role")
    public ResponseEntity<Void> updateOrganizationMemberRole(
            @PathVariable String slug,
            @PathVariable Long user_id,
            @RequestBody UpdateOrgMemberRoleDTO role,
            @AuthenticationPrincipal UserDetails details) {

        ROLES roleEnum = ROLES.valueOf(role.role());
        return organizationService.updateOrganizationMemberRoleService(slug, user_id, roleEnum, details);
    }
}
