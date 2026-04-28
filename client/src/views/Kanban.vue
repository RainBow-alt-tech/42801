<template>
  <div class="h-full flex flex-col">
    <!-- 头部导航 -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-4">
        <router-link
          :to="`/projects/${route.params.id}`"
          class="text-gray-500 hover:text-gray-700"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </router-link>
        <div>
          <h1 class="text-xl font-bold text-gray-900">
            {{ projectStore.currentProject?.name || '看板' }}
          </h1>
          <p class="text-sm text-gray-500">拖拽任务卡片更新状态</p>
        </div>
      </div>
      <button class="btn-primary" @click="openCreateTaskModal">
        <span class="flex items-center">
          <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          添加任务
        </span>
      </button>
    </div>

    <!-- 看板区域 -->
    <div class="flex-1 flex space-x-6 overflow-x-auto pb-4">
      <!-- 待处理列 -->
      <div class="flex-shrink-0 w-80">
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center">
            <span class="w-3 h-3 rounded-full bg-status-todo mr-2"></span>
            <h3 class="font-semibold text-gray-700">待处理</h3>
            <span class="ml-2 bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">
              {{ taskStore.todoTasks.length }}
            </span>
          </div>
        </div>

        <div
          class="min-h-[400px] bg-gray-50 rounded-xl p-3 space-y-3"
          @dragover.prevent
          @drop="handleDrop('todo', $event)"
        >
          <div
            v-for="(task, index) in taskStore.todoTasks"
            :key="task.id"
            class="card p-4 cursor-grab hover:shadow-md transition-shadow"
            draggable="true"
            @dragstart="handleDragStart(task, 'todo')"
            @click="openTaskDetail(task)"
          >
            <div class="flex items-start justify-between mb-2">
              <span class="badge-priority-low" :class="getPriorityClass(task.priority)">
                {{ getPriorityText(task.priority) }}
              </span>
            </div>
            <h4 class="font-medium text-gray-900 mb-2">{{ task.title }}</h4>
            <p v-if="task.description" class="text-sm text-gray-500 line-clamp-2 mb-3">
              {{ task.description }}
            </p>
            <div class="flex items-center justify-between pt-3 border-t border-gray-100">
              <div v-if="task.assignee" class="flex items-center">
                <div class="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center mr-2">
                  <span class="text-primary-600 text-xs font-medium">
                    {{ task.assignee.username?.charAt(0).toUpperCase() }}
                  </span>
                </div>
                <span class="text-xs text-gray-500">{{ task.assignee.username }}</span>
              </div>
              <div v-else class="flex items-center">
                <svg class="w-4 h-4 text-gray-300 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                <span class="text-xs text-gray-400">未分配</span>
              </div>
              <div v-if="task.dueDate" class="flex items-center text-xs">
                <svg class="w-4 h-4 text-gray-400 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <span :class="isOverdue(task.dueDate) ? 'text-red-500' : 'text-gray-500'">
                  {{ formatDate(task.dueDate) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 进行中列 -->
      <div class="flex-shrink-0 w-80">
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center">
            <span class="w-3 h-3 rounded-full bg-status-inProgress mr-2"></span>
            <h3 class="font-semibold text-gray-700">进行中</h3>
            <span class="ml-2 bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">
              {{ taskStore.inProgressTasks.length }}
            </span>
          </div>
        </div>

        <div
          class="min-h-[400px] bg-gray-50 rounded-xl p-3 space-y-3"
          @dragover.prevent
          @drop="handleDrop('inProgress', $event)"
        >
          <div
            v-for="task in taskStore.inProgressTasks"
            :key="task.id"
            class="card p-4 cursor-grab hover:shadow-md transition-shadow"
            draggable="true"
            @dragstart="handleDragStart(task, 'inProgress')"
            @click="openTaskDetail(task)"
          >
            <div class="flex items-start justify-between mb-2">
              <span class="badge-priority-low" :class="getPriorityClass(task.priority)">
                {{ getPriorityText(task.priority) }}
              </span>
            </div>
            <h4 class="font-medium text-gray-900 mb-2">{{ task.title }}</h4>
            <p v-if="task.description" class="text-sm text-gray-500 line-clamp-2 mb-3">
              {{ task.description }}
            </p>
            <div class="flex items-center justify-between pt-3 border-t border-gray-100">
              <div v-if="task.assignee" class="flex items-center">
                <div class="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center mr-2">
                  <span class="text-primary-600 text-xs font-medium">
                    {{ task.assignee.username?.charAt(0).toUpperCase() }}
                  </span>
                </div>
                <span class="text-xs text-gray-500">{{ task.assignee.username }}</span>
              </div>
              <div v-else class="flex items-center">
                <svg class="w-4 h-4 text-gray-300 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                <span class="text-xs text-gray-400">未分配</span>
              </div>
              <div v-if="task.dueDate" class="flex items-center text-xs">
                <svg class="w-4 h-4 text-gray-400 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <span :class="isOverdue(task.dueDate) ? 'text-red-500' : 'text-gray-500'">
                  {{ formatDate(task.dueDate) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 已完成列 -->
      <div class="flex-shrink-0 w-80">
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center">
            <span class="w-3 h-3 rounded-full bg-status-done mr-2"></span>
            <h3 class="font-semibold text-gray-700">已完成</h3>
            <span class="ml-2 bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">
              {{ taskStore.doneTasks.length }}
            </span>
          </div>
        </div>

        <div
          class="min-h-[400px] bg-gray-50 rounded-xl p-3 space-y-3"
          @dragover.prevent
          @drop="handleDrop('done', $event)"
        >
          <div
            v-for="task in taskStore.doneTasks"
            :key="task.id"
            class="card p-4 cursor-grab hover:shadow-md transition-shadow opacity-75"
            draggable="true"
            @dragstart="handleDragStart(task, 'done')"
            @click="openTaskDetail(task)"
          >
            <div class="flex items-start justify-between mb-2">
              <span class="badge-priority-low" :class="getPriorityClass(task.priority)">
                {{ getPriorityText(task.priority) }}
              </span>
            </div>
            <h4 class="font-medium text-gray-900 mb-2 line-through">{{ task.title }}</h4>
            <p v-if="task.description" class="text-sm text-gray-500 line-clamp-2 mb-3 line-through">
              {{ task.description }}
            </p>
            <div class="flex items-center justify-between pt-3 border-t border-gray-100">
              <div v-if="task.assignee" class="flex items-center">
                <div class="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center mr-2">
                  <span class="text-primary-600 text-xs font-medium">
                    {{ task.assignee.username?.charAt(0).toUpperCase() }}
                  </span>
                </div>
                <span class="text-xs text-gray-500">{{ task.assignee.username }}</span>
              </div>
              <div v-else class="flex items-center">
                <svg class="w-4 h-4 text-gray-300 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                <span class="text-xs text-gray-400">未分配</span>
              </div>
              <div v-if="task.dueDate" class="flex items-center text-xs">
                <svg class="w-4 h-4 text-gray-400 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <span :class="isOverdue(task.dueDate) ? 'text-red-500' : 'text-gray-500'">
                  {{ formatDate(task.dueDate) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import dayjs from 'dayjs';
import { useProjectStore } from '@/stores/project';
import { useTaskStore } from '@/stores/task';
import type { Task, TaskStatus } from '@/types';

const route = useRoute();
const router = useRouter();
const projectStore = useProjectStore();
const taskStore = useTaskStore();

const draggedTask = ref<Task | null>(null);
const draggedFromStatus = ref<string>('');

const showCreateTaskModal = ref(false);
const showTaskDetailModal = ref(false);
const selectedTask = ref<Task | null>(null);

const handleDragStart = (task: Task, status: string) => {
  draggedTask.value = task;
  draggedFromStatus.value = status;
};

const handleDrop = async (targetStatus: string, event: DragEvent) => {
  if (!draggedTask.value) return;

  const statusMap: Record<string, TaskStatus> = {
    todo: 'todo' as TaskStatus,
    inProgress: 'in_progress' as TaskStatus,
    done: 'done' as TaskStatus,
  };

  const newStatus = statusMap[targetStatus];
  const projectId = Number(route.params.id);

  // 计算新的排序位置
  let newOrder = 0;
  const targetTasks = taskStore.kanbanData?.[targetStatus as keyof typeof taskStore.kanbanData] || [];
  newOrder = targetTasks.length > 0 ? targetTasks.length : 0;

  await taskStore.updateTaskStatus(projectId, draggedTask.value.id, {
    status: newStatus,
    order: newOrder,
  });

  draggedTask.value = null;
  draggedFromStatus.value = '';
};

const openCreateTaskModal = () => {
  showCreateTaskModal.value = true;
};

const openTaskDetail = (task: Task) => {
  selectedTask.value = task;
  showTaskDetailModal.value = true;
};

const getPriorityClass = (priority: string) => {
  const classes: Record<string, string> = {
    low: 'badge-priority-low',
    medium: 'badge-priority-medium',
    high: 'badge-priority-high',
    urgent: 'badge-priority-urgent',
  };
  return classes[priority] || 'badge-priority-medium';
};

const getPriorityText = (priority: string) => {
  const texts: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    urgent: '紧急',
  };
  return texts[priority] || '中';
};

const isOverdue = (dueDate: string) => {
  return dayjs(dueDate).isBefore(dayjs(), 'day');
};

const formatDate = (date: string) => {
  return dayjs(date).format('MM-DD');
};

onMounted(async () => {
  const projectId = Number(route.params.id);
  await projectStore.fetchProject(projectId);
  await taskStore.fetchKanban(projectId);
});
</script>
