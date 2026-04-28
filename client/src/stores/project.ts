import { defineStore } from 'pinia';
import { ref } from 'vue';
import { projectApi } from '@/api';
import type { Project, ProjectWithMembers, ProjectRole } from '@/types';

export const useProjectStore = defineStore('project', () => {
  const projects = ref<Project[]>([]);
  const currentProject = ref<ProjectWithMembers | null>(null);
  const loading = ref(false);

  const fetchProjects = async () => {
    loading.value = true;
    try {
      const data = await projectApi.getAll();
      projects.value = data;
    } finally {
      loading.value = false;
    }
  };

  const fetchProject = async (id: number) => {
    loading.value = true;
    try {
      const data = await projectApi.getById(id);
      currentProject.value = data;
      return data;
    } finally {
      loading.value = false;
    }
  };

  const createProject = async (data: {
    name: string;
    description?: string;
    color?: string;
  }) => {
    const newProject = await projectApi.create(data);
    projects.value.push(newProject);
    return newProject;
  };

  const updateProject = async (id: number, data: {
    name?: string;
    description?: string;
    color?: string;
  }) => {
    const updatedProject = await projectApi.update(id, data);
    const index = projects.value.findIndex((p) => p.id === id);
    if (index !== -1) {
      projects.value[index] = updatedProject;
    }
    if (currentProject.value?.id === id) {
      currentProject.value = { ...currentProject.value, ...updatedProject };
    }
    return updatedProject;
  };

  const deleteProject = async (id: number) => {
    await projectApi.delete(id);
    projects.value = projects.value.filter((p) => p.id !== id);
    if (currentProject.value?.id === id) {
      currentProject.value = null;
    }
  };

  const inviteMember = async (projectId: number, data: {
    email: string;
    role?: ProjectRole;
  }) => {
    await projectApi.inviteMember(projectId, data);
  };

  const removeMember = async (projectId: number, userId: number) => {
    await projectApi.removeMember(projectId, userId);
    if (currentProject.value?.id === projectId) {
      currentProject.value.members = currentProject.value.members.filter(
        (m) => m.userId !== userId
      );
    }
  };

  const updateMemberRole = async (projectId: number, data: {
    userId: number;
    role: ProjectRole;
  }) => {
    await projectApi.updateMemberRole(projectId, data);
    if (currentProject.value?.id === projectId) {
      const member = currentProject.value.members.find(
        (m) => m.userId === data.userId
      );
      if (member) {
        member.role = data.role;
      }
    }
  };

  const clearCurrentProject = () => {
    currentProject.value = null;
  };

  return {
    projects,
    currentProject,
    loading,
    fetchProjects,
    fetchProject,
    createProject,
    updateProject,
    deleteProject,
    inviteMember,
    removeMember,
    updateMemberRole,
    clearCurrentProject,
  };
});
