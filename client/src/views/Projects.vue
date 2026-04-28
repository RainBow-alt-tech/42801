<template>
  <div class="max-w-6xl mx-auto">
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">我的项目</h1>
        <p class="text-gray-500 mt-1">管理您的所有项目和任务</p>
      </div>
      <button class="btn-primary" @click="openCreateModal">
        <span class="flex items-center">
          <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          创建项目
        </span>
      </button>
    </div>

    <div v-if="projectStore.loading && projectStore.projects.length === 0" class="text-center py-16">
      <div class="animate-spin w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full mx-auto"></div>
      <p class="text-gray-500 mt-4">加载中...</p>
    </div>

    <div v-else-if="projectStore.projects.length === 0" class="text-center py-16">
      <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
          />
        </svg>
      </div>
      <h3 class="text-lg font-medium text-gray-900 mb-2">还没有项目</h3>
      <p class="text-gray-500 mb-6">创建一个新项目来开始管理您的任务</p>
      <button class="btn-primary" @click="openCreateModal">创建第一个项目</button>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <router-link
        v-for="project in projectStore.projects"
        :key="project.id"
        :to="`/projects/${project.id}`"
        class="card p-6 hover:shadow-md transition-shadow cursor-pointer group"
      >
        <div class="flex items-start justify-between">
          <div class="flex items-center">
            <span
              class="w-4 h-4 rounded-full mr-3"
              :style="{ backgroundColor: project.color || '#94a3b8' }"
            ></span>
            <h3 class="text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
              {{ project.name }}
            </h3>
          </div>
        </div>
        <p v-if="project.description" class="text-gray-500 text-sm mt-2 line-clamp-2">
          {{ project.description }}
        </p>
        <div class="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
          <span class="text-xs text-gray-400">
            创建于 {{ formatDate(project.createdAt) }}
          </span>
          <svg class="w-5 h-5 text-gray-300 group-hover:text-primary-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </router-link>
    </div>

    <!-- 创建项目模态框 -->
    <div
      v-if="showCreateModal"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      @click.self="closeCreateModal"
    >
      <div class="card w-full max-w-md p-6">
        <h2 class="text-xl font-bold text-gray-900 mb-6">创建新项目</h2>
        <form @submit.prevent="handleCreateProject">
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">项目名称</label>
              <input
                v-model="createForm.name"
                type="text"
                class="input"
                :class="{ 'input-error': createErrors.name }"
                placeholder="请输入项目名称"
                required
              />
              <p v-if="createErrors.name" class="text-red-500 text-sm mt-1">{{ createErrors.name }}</p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">项目描述</label>
              <textarea
                v-model="createForm.description"
                class="input resize-none"
                placeholder="请输入项目描述（可选）"
                rows="3"
              ></textarea>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">项目颜色</label>
              <div class="flex space-x-2">
                <button
                  v-for="color in colors"
                  :key="color"
                  type="button"
                  class="w-8 h-8 rounded-full transition-transform"
                  :class="{ 'ring-2 ring-offset-2 ring-gray-400 scale-110': createForm.color === color }"
                  :style="{ backgroundColor: color }"
                  @click="createForm.color = color"
                ></button>
              </div>
            </div>
          </div>

          <div class="flex justify-end space-x-3 mt-6">
            <button type="button" class="btn-secondary" @click="closeCreateModal">取消</button>
            <button type="submit" class="btn-primary" :disabled="creating">
              <span v-if="creating">创建中...</span>
              <span v-else>创建</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import dayjs from 'dayjs';
import { useProjectStore } from '@/stores/project';

const router = useRouter();
const projectStore = useProjectStore();

const showCreateModal = ref(false);
const creating = ref(false);

const createForm = reactive({
  name: '',
  description: '',
  color: '#3b82f6',
});

const createErrors = reactive({
  name: '',
});

const colors = [
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#ec4899',
  '#06b6d4',
  '#84cc16',
];

const openCreateModal = () => {
  showCreateModal.value = true;
  createForm.name = '';
  createForm.description = '';
  createForm.color = '#3b82f6';
  createErrors.name = '';
};

const closeCreateModal = () => {
  showCreateModal.value = false;
};

const handleCreateProject = async () => {
  createErrors.name = '';

  if (!createForm.name.trim()) {
    createErrors.name = '请输入项目名称';
    return;
  }

  creating.value = true;
  try {
    const project = await projectStore.createProject({
      name: createForm.name,
      description: createForm.description || undefined,
      color: createForm.color,
    });
    closeCreateModal();
    router.push(`/projects/${project.id}`);
  } catch (error) {
    console.error('创建项目失败:', error);
  } finally {
    creating.value = false;
  }
};

const formatDate = (date: string) => {
  return dayjs(date).format('YYYY-MM-DD');
};

onMounted(() => {
  if (projectStore.projects.length === 0) {
    projectStore.fetchProjects();
  }
});
</script>
