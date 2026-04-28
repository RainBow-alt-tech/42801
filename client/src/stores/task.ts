import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { taskApi } from '@/api';
import type { Task, KanbanData, TaskStatus, TaskPriority } from '@/types';

export const useTaskStore = defineStore('task', () => {
  const kanbanData = ref<KanbanData | null>(null);
  const currentTask = ref<Task | null>(null);
  const loading = ref(false);

  const todoTasks = computed(() => kanbanData.value?.todo || []);
  const inProgressTasks = computed(() => kanbanData.value?.inProgress || []);
  const doneTasks = computed(() => kanbanData.value?.done || []);

  const fetchKanban = async (projectId: number) => {
    loading.value = true;
    try {
      const data = await taskApi.getKanban(projectId);
      kanbanData.value = data;
      return data;
    } finally {
      loading.value = false;
    }
  };

  const fetchTask = async (projectId: number, taskId: number) => {
    const task = await taskApi.getById(projectId, taskId);
    currentTask.value = task;
    return task;
  };

  const createTask = async (projectId: number, data: {
    title: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    dueDate?: string;
    assigneeId?: number;
    order: number;
  }) => {
    const newTask = await taskApi.create(projectId, data);

    if (kanbanData.value) {
      const statusKey = (data.status || TaskStatus.TODO) as keyof KanbanData;
      kanbanData.value[statusKey].push(newTask);
      kanbanData.value[statusKey].sort((a, b) => a.order - b.order);
    }

    return newTask;
  };

  const updateTask = async (
    projectId: number,
    taskId: number,
    data: {
      title?: string;
      description?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      dueDate?: string;
      assigneeId?: number;
      order?: number;
    }
  ) => {
    const updatedTask = await taskApi.update(projectId, taskId, data);

    if (kanbanData.value) {
      const allStatuses: Array<keyof KanbanData> = ['todo', 'inProgress', 'done'];

      for (const statusKey of allStatuses) {
        const taskList = kanbanData.value[statusKey];
        const index = taskList.findIndex((t) => t.id === taskId);
        if (index !== -1) {
          if (data.status && data.status !== statusKey) {
            taskList.splice(index, 1);
            const newStatusKey = data.status as keyof KanbanData;
            kanbanData.value[newStatusKey].push(updatedTask);
            kanbanData.value[newStatusKey].sort((a, b) => a.order - b.order);
          } else {
            taskList[index] = updatedTask;
          }
          break;
        }
      }
    }

    if (currentTask.value?.id === taskId) {
      currentTask.value = updatedTask;
    }

    return updatedTask;
  };

  const updateTaskStatus = async (
    projectId: number,
    taskId: number,
    data: {
      status: TaskStatus;
      order: number;
    }
  ) => {
    const updatedTask = await taskApi.updateStatus(projectId, taskId, data);

    if (kanbanData.value) {
      const allStatuses: Array<keyof KanbanData> = ['todo', 'inProgress', 'done'];

      for (const statusKey of allStatuses) {
        const taskList = kanbanData.value[statusKey];
        const index = taskList.findIndex((t) => t.id === taskId);
        if (index !== -1) {
          taskList.splice(index, 1);
          break;
        }
      }

      const newStatusKey = data.status as keyof KanbanData;
      kanbanData.value[newStatusKey].push(updatedTask);
      kanbanData.value[newStatusKey].sort((a, b) => a.order - b.order);
    }

    return updatedTask;
  };

  const deleteTask = async (projectId: number, taskId: number) => {
    await taskApi.delete(projectId, taskId);

    if (kanbanData.value) {
      const allStatuses: Array<keyof KanbanData> = ['todo', 'inProgress', 'done'];

      for (const statusKey of allStatuses) {
        const taskList = kanbanData.value[statusKey];
        const index = taskList.findIndex((t) => t.id === taskId);
        if (index !== -1) {
          taskList.splice(index, 1);
          break;
        }
      }
    }

    if (currentTask.value?.id === taskId) {
      currentTask.value = null;
    }
  };

  const clearKanban = () => {
    kanbanData.value = null;
  };

  const clearCurrentTask = () => {
    currentTask.value = null;
  };

  return {
    kanbanData,
    currentTask,
    loading,
    todoTasks,
    inProgressTasks,
    doneTasks,
    fetchKanban,
    fetchTask,
    createTask,
    updateTask,
    updateTaskStatus,
    deleteTask,
    clearKanban,
    clearCurrentTask,
  };
});
