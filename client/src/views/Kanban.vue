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

    <!-- 创建任务模态框 -->
    <div
      v-if="showCreateTaskModal"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      @click.self="closeCreateTaskModal"
    >
      <div class="card w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-xl font-bold text-gray-900">创建新任务</h2>
          <button class="text-gray-400 hover:text-gray-600" @click="closeCreateTaskModal">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form @submit.prevent="handleCreateTask">
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">任务标题 *</label>
              <input
                v-model="createTaskForm.title"
                type="text"
                class="input"
                :class="{ 'input-error': createTaskErrors.title }"
                placeholder="请输入任务标题"
                required
              />
              <p v-if="createTaskErrors.title" class="text-red-500 text-sm mt-1">
                {{ createTaskErrors.title }}
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">任务描述</label>
              <textarea
                v-model="createTaskForm.description"
                class="input resize-none"
                placeholder="请输入任务描述（可选）"
                rows="3"
              ></textarea>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">状态</label>
                <select v-model="createTaskForm.status" class="input">
                  <option value="todo">待处理</option>
                  <option value="in_progress">进行中</option>
                  <option value="done">已完成</option>
                </select>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">优先级</label>
                <select v-model="createTaskForm.priority" class="input">
                  <option value="low">低</option>
                  <option value="medium">中</option>
                  <option value="high">高</option>
                  <option value="urgent">紧急</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">截止时间</label>
                <input
                  v-model="createTaskForm.dueDate"
                  type="date"
                  class="input"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">负责人</label>
                <select v-model="createTaskForm.assigneeId" class="input">
                  <option value="">未分配</option>
                  <option
                    v-for="member in projectStore.currentProject?.members"
                    :key="member.userId"
                    :value="member.userId"
                  >
                    {{ member.username }}
                  </option>
                </select>
              </div>
            </div>
          </div>

          <div class="flex justify-end space-x-3 mt-6 pt-4 border-t">
            <button type="button" class="btn-secondary" @click="closeCreateTaskModal">
              取消
            </button>
            <button type="submit" class="btn-primary" :disabled="creatingTask">
              <span v-if="creatingTask">创建中...</span>
              <span v-else>创建任务</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- 任务详情模态框 -->
    <div
      v-if="showTaskDetailModal && selectedTask"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      @click.self="closeTaskDetailModal"
    >
      <div class="card w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-xl font-bold text-gray-900">任务详情</h2>
          <button class="text-gray-400 hover:text-gray-600" @click="closeTaskDetailModal">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div v-if="isEditing" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">任务标题 *</label>
            <input
              v-model="editTaskForm.title"
              type="text"
              class="input"
              placeholder="请输入任务标题"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">任务描述</label>
            <textarea
              v-model="editTaskForm.description"
              class="input resize-none"
              placeholder="请输入任务描述"
              rows="3"
            ></textarea>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">状态</label>
              <select v-model="editTaskForm.status" class="input">
                <option value="todo">待处理</option>
                <option value="in_progress">进行中</option>
                <option value="done">已完成</option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">优先级</label>
              <select v-model="editTaskForm.priority" class="input">
                <option value="low">低</option>
                <option value="medium">中</option>
                <option value="high">高</option>
                <option value="urgent">紧急</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">截止时间</label>
              <input
                v-model="editTaskForm.dueDate"
                type="date"
                class="input"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">负责人</label>
              <select v-model="editTaskForm.assigneeId" class="input">
                <option value="">未分配</option>
                <option
                  v-for="member in projectStore.currentProject?.members"
                  :key="member.userId"
                  :value="member.userId"
                >
                  {{ member.username }}
                </option>
              </select>
            </div>
          </div>

          <div class="flex justify-end space-x-3 pt-4 border-t">
            <button type="button" class="btn-secondary" @click="cancelEdit">
              取消
            </button>
            <button type="button" class="btn-primary" :disabled="savingTask" @click="handleSaveTask">
              <span v-if="savingTask">保存中...</span>
              <span v-else>保存更改</span>
            </button>
          </div>
        </div>

        <div v-else class="space-y-4">
          <div>
            <h3 class="text-lg font-semibold text-gray-900">{{ selectedTask.title }}</h3>
            <p v-if="selectedTask.description" class="text-gray-600 mt-2">
              {{ selectedTask.description }}
            </p>
          </div>

          <div class="grid grid-cols-2 gap-4 pt-4 border-t">
            <div>
              <p class="text-sm text-gray-500">状态</p>
              <span class="badge mt-1" :class="getStatusBadgeClass(selectedTask.status)">
                {{ getStatusText(selectedTask.status) }}
              </span>
            </div>

            <div>
              <p class="text-sm text-gray-500">优先级</p>
              <span class="badge mt-1" :class="getPriorityClass(selectedTask.priority)">
                {{ getPriorityText(selectedTask.priority) }}
              </span>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-sm text-gray-500">截止时间</p>
              <p
                class="text-gray-900 mt-1"
                :class="selectedTask.dueDate && isOverdue(selectedTask.dueDate) ? 'text-red-600' : ''"
              >
                {{ selectedTask.dueDate ? formatDate(selectedTask.dueDate) : '未设置' }}
              </p>
            </div>

            <div>
              <p class="text-sm text-gray-500">负责人</p>
              <p class="text-gray-900 mt-1">
                {{ selectedTask.assignee?.username || '未分配' }}
              </p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-sm text-gray-500">创建人</p>
              <p class="text-gray-900 mt-1">
                {{ selectedTask.creator?.username || '未知' }}
              </p>
            </div>

            <div>
              <p class="text-sm text-gray-500">创建时间</p>
              <p class="text-gray-900 mt-1">
                {{ formatDateTime(selectedTask.createdAt) }}
              </p>
            </div>
          </div>

          <div class="flex justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              class="btn-danger"
              :disabled="deletingTask"
              @click="handleDeleteTask"
            >
              <span v-if="deletingTask">删除中...</span>
              <span v-else>删除任务</span>
            </button>
            <button type="button" class="btn-primary" @click="startEdit">
              编辑任务
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import dayjs from 'dayjs';
import { useProjectStore } from '@/stores/project';
import { useTaskStore } from '@/stores/task';
import type { Task, TaskStatus, TaskPriority } from '@/types';

const route = useRoute();
const router = useRouter();
const projectStore = useProjectStore();
const taskStore = useTaskStore();

const draggedTask = ref<Task | null>(null);
const draggedFromStatus = ref<string>('');

const showCreateTaskModal = ref(false);
const showTaskDetailModal = ref(false);
const selectedTask = ref<Task | null>(null);

const isEditing = ref(false);
const creatingTask = ref(false);
const savingTask = ref(false);
const deletingTask = ref(false);

const createTaskForm = reactive({
  title: '',
  description: '',
  status: 'todo' as TaskStatus,
  priority: 'medium' as TaskPriority,
  dueDate: '',
  assigneeId: undefined as number | undefined,
});

const createTaskErrors = reactive({
  title: '',
});

const editTaskForm = reactive({
  title: '',
  description: '',
  status: 'todo' as TaskStatus,
  priority: 'medium' as TaskPriority,
  dueDate: '',
  assigneeId: undefined as number | undefined,
});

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
  createTaskForm.title = '';
  createTaskForm.description = '';
  createTaskForm.status = 'todo' as TaskStatus;
  createTaskForm.priority = 'medium' as TaskPriority;
  createTaskForm.dueDate = '';
  createTaskForm.assigneeId = undefined;
  createTaskErrors.title = '';
  showCreateTaskModal.value = true;
};

const closeCreateTaskModal = () => {
  showCreateTaskModal.value = false;
};

const openTaskDetail = (task: Task) => {
  selectedTask.value = task;
  isEditing.value = false;
  showTaskDetailModal.value = true;
};

const closeTaskDetailModal = () => {
  showTaskDetailModal.value = false;
  selectedTask.value = null;
  isEditing.value = false;
};

const startEdit = () => {
  if (!selectedTask.value) return;

  editTaskForm.title = selectedTask.value.title;
  editTaskForm.description = selectedTask.value.description || '';
  editTaskForm.status = selectedTask.value.status;
  editTaskForm.priority = selectedTask.value.priority;
  editTaskForm.dueDate = selectedTask.value.dueDate ? dayjs(selectedTask.value.dueDate).format('YYYY-MM-DD') : '';
  editTaskForm.assigneeId = selectedTask.value.assigneeId;

  isEditing.value = true;
};

const cancelEdit = () => {
  isEditing.value = false;
};

const handleCreateTask = async () => {
  createTaskErrors.title = '';

  if (!createTaskForm.title.trim()) {
    createTaskErrors.title = '请输入任务标题';
    return;
  }

  const projectId = Number(route.params.id);

  creatingTask.value = true;
  try {
    const todoTasks = taskStore.kanbanData?.todo || [];
    const order = todoTasks.length;

    await taskStore.createTask(projectId, {
      title: createTaskForm.title,
      description: createTaskForm.description || undefined,
      status: createTaskForm.status,
      priority: createTaskForm.priority,
      dueDate: createTaskForm.dueDate || undefined,
      assigneeId: createTaskForm.assigneeId,
      order,
    });

    closeCreateTaskModal();
  } catch (error) {
    console.error('创建任务失败:', error);
  } finally {
    creatingTask.value = false;
  }
};

const handleSaveTask = async () => {
  if (!selectedTask.value) return;

  const projectId = Number(route.params.id);

  savingTask.value = true;
  try {
    await taskStore.updateTask(projectId, selectedTask.value.id, {
      title: editTaskForm.title,
      description: editTaskForm.description || undefined,
      status: editTaskForm.status,
      priority: editTaskForm.priority,
      dueDate: editTaskForm.dueDate || undefined,
      assigneeId: editTaskForm.assigneeId,
    });

    isEditing.value = false;
    await taskStore.fetchKanban(projectId);
  } catch (error) {
    console.error('保存任务失败:', error);
  } finally {
    savingTask.value = false;
  }
};

const handleDeleteTask = async () => {
  if (!selectedTask.value) return;

  if (!confirm('确定要删除这个任务吗？')) return;

  const projectId = Number(route.params.id);

  deletingTask.value = true;
  try {
    await taskStore.deleteTask(projectId, selectedTask.value.id);
    closeTaskDetailModal();
  } catch (error) {
    console.error('删除任务失败:', error);
  } finally {
    deletingTask.value = false;
  }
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

const getStatusBadgeClass = (status: string) => {
  const classes: Record<string, string> = {
    todo: 'badge-todo',
    in_progress: 'badge-in-progress',
    done: 'badge-done',
  };
  return classes[status] || 'badge-todo';
};

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    todo: '待处理',
    in_progress: '进行中',
    done: '已完成',
  };
  return texts[status] || '待处理';
};

const isOverdue = (dueDate: string) => {
  return dayjs(dueDate).isBefore(dayjs(), 'day');
};

const formatDate = (date: string) => {
  return dayjs(date).format('YYYY-MM-DD');
};

const formatDateTime = (date: string) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm');
};

onMounted(async () => {
  const projectId = Number(route.params.id);
  await projectStore.fetchProject(projectId);
  await taskStore.fetchKanban(projectId);
});
</script>
