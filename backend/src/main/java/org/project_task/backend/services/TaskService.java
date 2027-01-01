package org.project_task.backend.services;

import org.project_task.backend.dto.StatusDTO;
import org.project_task.backend.dto.TaskInfoDTO;
import org.project_task.backend.dto.TaskOrgUser;
import org.project_task.backend.entities.*;
import org.project_task.backend.entities.enums.STATUS;
import org.project_task.backend.repositories.OrganizationRepository;
import org.project_task.backend.repositories.OrganizationUserRepository;
import org.project_task.backend.repositories.ProjectRepository;
import org.project_task.backend.repositories.TaskRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
public class TaskService {
    private final TaskRepository taskRepository;
    private final AuthService authService;
    private final OrganizationUserRepository organizationUserRepository;
    private final OrganizationRepository organizationRepository;
    private final ProjectRepository projectRepository;

    public TaskService(TaskRepository taskRepository, AuthService authService, OrganizationUserRepository organizationUserRepository, OrganizationRepository organizationRepository, ProjectRepository projectRepository) {
        this.taskRepository = taskRepository;
        this.authService = authService;
        this.organizationUserRepository = organizationUserRepository;
        this.organizationRepository = organizationRepository;
        this.projectRepository = projectRepository;
    }

    public List<Task> getProjectTasks(Long id_project) {
        return taskRepository.findByProjectId(id_project).orElse(null);
    }

    public ResponseEntity<?> updateTaskService(Long id, StatusDTO status, UserDetails user) {
        User u = authService.getUser(user);

        if (u == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        Task task = taskRepository.findById(id).orElse(null);

        if (task == null) return ResponseEntity.notFound().build();

        System.out.println(status.status());
        task.setStatus(STATUS.valueOf(status.status()));
        task.setUpdatedAt(Instant.now());
        taskRepository.save(task);

        return ResponseEntity.ok().build();
    }

    public ResponseEntity<?> getProjectTaskService(Long taskId, UserDetails user) {
        User u = authService.getUser(user);

        if (u == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        //Membership
        Task task = taskRepository.findById(taskId).orElse(null);

        if (task == null) return ResponseEntity.notFound().build();

        Project project = projectRepository.findById(task.getProject().getId()).orElse(null);

        if (project == null) return ResponseEntity.notFound().build();

        OrganizationUser organizationUser = organizationUserRepository.findByUserIdAndOrganizationId(u.getId(), project.getOrganization().getId()).orElse(null);

        if (organizationUser == null) return ResponseEntity.notFound().build();

        if (!organizationUser.getRole().highAuthority() && !task.getUser().equals(u)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        TaskInfoDTO response = new TaskInfoDTO(
                task.getId(),
                task.getTitle(),
                task.getUser().getId(),
                task.getUser().getUsername(),
                task.getProject().getId(),
                task.getCreatedAt(),
                task.getUpdatedAt(),
                task.getStatus(),
                task.getDueTo()

        );

        return ResponseEntity.ok().body(response);
    }

    public ResponseEntity<?> getTaskByUser(TaskOrgUser taskOrgUser, UserDetails user) {
        User u = authService.getUser(user);
        System.out.println(u);
        if (u == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        Organization org = organizationRepository.findBySlang(taskOrgUser.organizationSlug());
        System.out.println(org);
        if (org == null) return ResponseEntity.notFound().build();

        OrganizationUser organizationUser = organizationUserRepository.findByUserIdAndOrganizationId(u.getId(), org.getId()).orElse(null);
        System.out.println(organizationUser);
        if (organizationUser == null) return ResponseEntity.notFound().build();

        List<Project> projects = organizationUser.getRole().highAuthority()
                ? projectRepository.findAllByOrganizationId(org.getId())
                : projectRepository.findVisibleToMember(u.getId(), org.getId());

        System.out.println(projects);
        List<TaskInfoDTO> tasks = new ArrayList<>();

        for (Project p : projects) {
            List<Task> ts = taskRepository.findTasksByProjectId(p.getId()).orElse(null);
            if (ts == null) return ResponseEntity.notFound().build();

            for (Task t : ts) {
                tasks.add(new TaskInfoDTO(
                        t.getId(),
                        t.getTitle(),
                        t.getUser().getId(),
                        t.getUser().getUsername(),
                        t.getProject().getId(),
                        t.getCreatedAt(),
                        t.getUpdatedAt(),
                        t.getStatus(),
                        t.getDueTo())
                );
            }
        }

        return ResponseEntity.ok().body(tasks);
    }
}
