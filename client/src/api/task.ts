import { api } from '@/utils/api';
import type { Task, KanbanData, TaskStatus, TaskPriority } from '@/types';

interface CreateTaskRequest {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string;
  assigneeId?: number;
  order: number;
}

interface UpdateTaskRequest {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string;
  assigneeId?: number;
  order?: number;
}

interface UpdateTaskStatusRequest {
  status: TaskStatus;
  order: number;
}

export const taskApi = {
  getKanban(projectId: number): Promise<KanbanData> {
    return api.get<KanbanData>(`/projects/${projectId}/tasks/kanban`);
  },

  getAll(projectId: number): Promise<Task[]> {
    return api.get<Task[]>(`/projects/${projectId}/tasks`);
  },

  getById(projectId: number, taskId: number): Promise<Task> {
    return api.get<Task>(`/projects/${projectId}/tasks/${taskId}`);
  },

  create(projectId: number, data: CreateTaskRequest): Promise<Task> {
    return api.post<Task>(`/projects/${projectId}/tasks`, data);
  },

  update(projectId: number, taskId: number, data: UpdateTaskRequest): Promise<Task> {
    return api.patch<Task>(`/projects/${projectId}/tasks/${taskId}`, data);
  },

  updateStatus(projectId: number, taskId: number, data: UpdateTaskStatusRequest): Promise<Task> {
    return api.patch<Task>(`/projects/${projectId}/tasks/${taskId}/status`, data);
  },

  delete(projectId: number, taskId: number): Promise<void> {
    return api.delete<void>(`/projects/${projectId}/tasks/${taskId}`);
  },
};
