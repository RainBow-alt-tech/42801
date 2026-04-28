<template>
  <div class="max-w-6xl mx-auto">
    <div v-if="projectStore.loading && !projectStore.currentProject" class="text-center py-16">
      <div class="animate-spin w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full mx-auto"></div>
      <p class="text-gray-500 mt-4">加载中...</p>
    </div>

    <div v-else-if="!projectStore.currentProject" class="text-center py-16">
      <h3 class="text-lg font-medium text-gray-900 mb-2">项目不存在</h3>
      <router-link to="/projects" class="text-primary-600 hover:text-primary-700">
        返回项目列表
      </router-link>
    </div>

    <div v-else>
      <!-- 项目头部 -->
      <div class="flex items-start justify-between mb-8">
        <div class="flex items-start">
          <span
            class="w-12 h-12 rounded-xl mr-4 flex-shrink-0"
            :style="{ backgroundColor: projectStore.currentProject.color || '#94a3b8' }"
          ></span>
          <div>
            <h1 class="text-2xl font-bold text-gray-900">{{ projectStore.currentProject.name }}</h1>
            <p v-if="projectStore.currentProject.description" class="text-gray-500 mt-1">
              {{ projectStore.currentProject.description }}
            </p>
          </div>
        </div>
        <div class="flex items-center space-x-3">
          <router-link
            :to="`/projects/${route.params.id}/kanban`"
            class="btn-secondary"
          >
            <span class="flex items-center">
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2"
                />
              </svg>
              看板
            </span>
          </router-link>
        </div>
      </div>

      <!-- 快捷导航 -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <router-link
          :to="`/projects/${route.params.id}/kanban`"
          class="card p-4 hover:shadow-md transition-shadow cursor-pointer"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">任务统计</p>
              <p class="text-2xl font-bold text-gray-900 mt-1">--</p>
            </div>
            <div class="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
            </div>
          </div>
        </router-link>

        <router-link
          :to="`/projects/${route.params.id}/statistics`"
          class="card p-4 hover:shadow-md transition-shadow cursor-pointer"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">数据统计</p>
              <p class="text-2xl font-bold text-gray-900 mt-1">--</p>
            </div>
            <div class="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
          </div>
        </router-link>

        <router-link
          :to="`/projects/${route.params.id}/members`"
          class="card p-4 hover:shadow-md transition-shadow cursor-pointer"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">成员数量</p>
              <p class="text-2xl font-bold text-gray-900 mt-1">
                {{ projectStore.currentProject.members?.length || 0 }}
              </p>
            </div>
            <div class="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            </div>
          </div>
        </router-link>

        <router-link
          :to="`/projects/${route.params.id}/kanban`"
          class="card p-4 hover:shadow-md transition-shadow cursor-pointer"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">完成率</p>
              <p class="text-2xl font-bold text-gray-900 mt-1">--</p>
            </div>
            <div class="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
          </div>
        </router-link>
      </div>

      <!-- 成员列表 -->
      <div class="card p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-900">项目成员</h2>
          <router-link
            :to="`/projects/${route.params.id}/members`"
            class="text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            管理成员
          </router-link>
        </div>
        <div class="flex flex-wrap gap-3">
          <div
            v-for="member in projectStore.currentProject.members"
            :key="member.userId"
            class="flex items-center space-x-2 bg-gray-50 px-3 py-2 rounded-lg"
          >
            <div class="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
              <span class="text-primary-600 text-sm font-medium">
                {{ member.username?.charAt(0).toUpperCase() }}
              </span>
            </div>
            <div>
              <p class="text-sm font-medium text-gray-900">{{ member.username }}</p>
              <p class="text-xs text-gray-500">{{ getRoleText(member.role) }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useProjectStore } from '@/stores/project';
import type { ProjectRole } from '@/types';

const route = useRoute();
const projectStore = useProjectStore();

const getRoleText = (role: ProjectRole) => {
  const texts: Record<ProjectRole, string> = {
    owner: '所有者',
    admin: '管理员',
    member: '成员',
    viewer: '只读',
  };
  return texts[role] || '成员';
};

onMounted(async () => {
  const projectId = Number(route.params.id);
  if (!projectStore.currentProject || projectStore.currentProject.id !== projectId) {
    await projectStore.fetchProject(projectId);
  }
});
</script>
