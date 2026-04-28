<template>
  <aside class="fixed left-0 top-16 bottom-0 w-64 bg-white border-r border-gray-200 z-40 overflow-y-auto">
    <div class="p-4">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-sm font-semibold text-gray-500 uppercase tracking-wider">项目</h2>
        <button
          class="p-1 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded transition-colors"
          @click="openCreateModal"
          title="创建新项目"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      <nav class="space-y-1">
        <router-link
          v-for="project in projectStore.projects"
          :key="project.id"
          :to="`/projects/${project.id}`"
          class="flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors"
          :class="[
            isActiveProject(project.id)
              ? 'bg-primary-50 text-primary-700'
              : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
          ]"
        >
          <span
            class="w-3 h-3 rounded-full mr-3"
            :style="{ backgroundColor: project.color || '#94a3b8' }"
          ></span>
          <span class="truncate">{{ project.name }}</span>
        </router-link>

        <div
          v-if="projectStore.projects.length === 0 && !projectStore.loading"
          class="text-center py-8 text-gray-400 text-sm"
        >
          <p>暂无项目</p>
          <button
            class="mt-2 text-primary-600 hover:text-primary-700"
            @click="openCreateModal"
          >
            创建第一个项目
          </button>
        </div>

        <div v-if="projectStore.loading" class="text-center py-8 text-gray-400 text-sm">
          加载中...
        </div>
      </nav>
    </div>

    <div class="px-4 py-3 border-t border-gray-200">
      <nav class="space-y-1">
        <router-link
          to="/notifications"
          class="flex items-center px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
        >
          <svg class="w-5 h-5 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
            />
          </svg>
          通知中心
          <span
            v-if="notificationStore.unreadCount > 0"
            class="ml-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full"
          >
            {{ notificationStore.unreadCount }}
          </span>
        </router-link>
        <router-link
          to="/profile"
          class="flex items-center px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
        >
          <svg class="w-5 h-5 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
          个人设置
        </router-link>
      </nav>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useProjectStore } from '@/stores/project';
import { useNotificationStore } from '@/stores/notification';

const route = useRoute();
const router = useRouter();
const projectStore = useProjectStore();
const notificationStore = useNotificationStore();

const showCreateModal = ref(false);

const isActiveProject = (projectId: number) => {
  const currentProjectId = route.params.id;
  return currentProjectId && Number(currentProjectId) === projectId;
};

const openCreateModal = () => {
  showCreateModal.value = true;
};

onMounted(() => {
  projectStore.fetchProjects();
  notificationStore.fetchUnreadCount();
});
</script>
