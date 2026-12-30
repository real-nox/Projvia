package org.project_task.backend.services;

import org.project_task.backend.dto.StatusDTO;
import org.project_task.backend.dto.TaskInfoDTO;
import org.project_task.backend.entities.Task;
import org.project_task.backend.entities.User;
import org.project_task.backend.entities.enums.STATUS;
import org.project_task.backend.repositories.TaskRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
public class TaskService {
    private final TaskRepository taskRepository;
    private final AuthService authService;

    public TaskService(TaskRepository taskRepository, AuthService authService) {
        this.taskRepository = taskRepository;
        this.authService = authService;
    }

    public List<Task> getProjectTasks(Long id_project) {
        return taskRepository.findByProjectId(id_project).orElse(null);
    }

    public ResponseEntity<?> updateTaskService(Long id, StatusDTO status, UserDetails user) {
        User u = authService.getUser(user);

        if(u == null) return ResponseEntity.notFound().build();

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

        if(u == null) return ResponseEntity.notFound().build();

        //Membership
        Task task = taskRepository.findById(taskId).orElse(null);

        if (task == null) return ResponseEntity.notFound().build();
        if (!task.getUser().equals(u)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        TaskInfoDTO response = new TaskInfoDTO(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getUser().getId(),
                task.getProject().getId(),
                task.getCreatedAt(),
                task.getUpdatedAt(),
                task.getStatus(),
                task.getDueTo()

        );

        return ResponseEntity.ok().body(response);
    }
}
