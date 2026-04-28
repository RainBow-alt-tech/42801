import { api } from '@/utils/api';
import type { Project, ProjectWithMembers, ProjectRole } from '@/types';

interface CreateProjectRequest {
  name: string;
  description?: string;
  color?: string;
}

interface UpdateProjectRequest {
  name?: string;
  description?: string;
  color?: string;
}

interface InviteMemberRequest {
  email: string;
  role?: ProjectRole;
}

interface UpdateMemberRoleRequest {
  userId: number;
  role: ProjectRole;
}

export const projectApi = {
  getAll(): Promise<Project[]> {
    return api.get<Project[]>('/projects');
  },

  getById(id: number): Promise<ProjectWithMembers> {
    return api.get<ProjectWithMembers>(`/projects/${id}`);
  },

  create(data: CreateProjectRequest): Promise<Project> {
    return api.post<Project>('/projects', data);
  },

  update(id: number, data: UpdateProjectRequest): Promise<Project> {
    return api.patch<Project>(`/projects/${id}`, data);
  },

  delete(id: number): Promise<void> {
    return api.delete<void>(`/projects/${id}`);
  },

  inviteMember(projectId: number, data: InviteMemberRequest): Promise<void> {
    return api.post<void>(`/projects/${projectId}/members/invite`, data);
  },

  acceptInvitation(projectId: number): Promise<void> {
    return api.post<void>(`/projects/${projectId}/members/accept`);
  },

  removeMember(projectId: number, userId: number): Promise<void> {
    return api.delete<void>(`/projects/${projectId}/members/${userId}`);
  },

  updateMemberRole(projectId: number, data: UpdateMemberRoleRequest): Promise<void> {
    return api.patch<void>(`/projects/${projectId}/members/role`, data);
  },
};
