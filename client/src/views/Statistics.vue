<template>
  <div class="max-w-6xl mx-auto">
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-gray-900">数据统计</h1>
      <p class="text-gray-500 mt-1">查看项目的详细统计数据</p>
    </div>

    <div v-if="loading" class="text-center py-16">
      <div class="animate-spin w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full mx-auto"></div>
      <p class="text-gray-500 mt-4">加载中...</p>
    </div>

    <div v-else-if="statistics" class="space-y-6">
      <!-- 统计卡片 -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div class="card p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">总任务数</p>
              <p class="text-3xl font-bold text-gray-900 mt-1">{{ statistics.totalTasks }}</p>
            </div>
            <div class="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
            </div>
          </div>
        </div>

        <div class="card p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">已完成</p>
              <p class="text-3xl font-bold text-green-600 mt-1">{{ statistics.completedTasks }}</p>
            </div>
            <div class="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div class="card p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">进行中</p>
              <p class="text-3xl font-bold text-yellow-600 mt-1">{{ statistics.inProgressTasks }}</p>
            </div>
            <div class="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
              <svg class="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div class="card p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">逾期任务</p>
              <p class="text-3xl font-bold text-red-600 mt-1">{{ statistics.overdueTasks }}</p>
            </div>
            <div class="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
              <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- 完成率 -->
      <div class="card p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">完成率</h2>
        <div class="flex items-center justify-between mb-2">
          <span class="text-sm text-gray-600">总体进度</span>
          <span class="text-sm font-semibold text-gray-900">{{ statistics.completionRate }}%</span>
        </div>
        <div class="w-full bg-gray-200 rounded-full h-4">
          <div
            class="bg-primary-600 h-4 rounded-full transition-all duration-500"
            :style="{ width: statistics.completionRate + '%' }"
          ></div>
        </div>
      </div>

      <!-- 成员任务分布 -->
      <div class="card p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">成员任务分布</h2>
        <div v-if="statistics.memberTaskDistribution.length > 0" class="space-y-4">
          <div
            v-for="member in statistics.memberTaskDistribution"
            :key="member.userId"
            class="flex items-center"
          >
            <div class="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center mr-4">
              <span class="text-primary-600 font-medium">
                {{ member.username?.charAt(0).toUpperCase() }}
              </span>
            </div>
            <div class="flex-1 mr-4">
              <div class="flex items-center justify-between mb-1">
                <span class="text-sm font-medium text-gray-900">{{ member.username }}</span>
                <span class="text-sm text-gray-500">
                  {{ member.completedTasks }} / {{ member.totalTasks }}
                </span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-2">
                <div
                  class="bg-green-500 h-2 rounded-full transition-all duration-500"
                  :style="{ width: member.totalTasks > 0 ? (member.completedTasks / member.totalTasks) * 100 + '%' : '0%' }"
                ></div>
              </div>
            </div>
            <span class="badge" :class="getRoleBadgeClass(member.role)">
              {{ getRoleText(member.role) }}
            </span>
          </div>
        </div>
        <div v-else class="text-center py-8 text-gray-500">
          暂无成员数据
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { statisticsApi } from '@/api';
import type { ProjectStatistics, ProjectRole } from '@/types';

const route = useRoute();

const statistics = ref<ProjectStatistics | null>(null);
const loading = ref(true);

const getRoleText = (role: ProjectRole) => {
  const texts: Record<ProjectRole, string> = {
    owner: '所有者',
    admin: '管理员',
    member: '成员',
    viewer: '只读',
  };
  return texts[role] || '成员';
};

const getRoleBadgeClass = (role: ProjectRole) => {
  const classes: Record<ProjectRole, string> = {
    owner: 'bg-purple-100 text-purple-700',
    admin: 'bg-blue-100 text-blue-700',
    member: 'bg-green-100 text-green-700',
    viewer: 'bg-gray-100 text-gray-700',
  };
  return classes[role] || 'bg-gray-100 text-gray-700';
};

onMounted(async () => {
  const projectId = Number(route.params.id);
  try {
    loading.value = true;
    statistics.value = await statisticsApi.getProjectStatistics(projectId);
  } catch (error) {
    console.error('获取统计数据失败:', error);
  } finally {
    loading.value = false;
  }
});
</script>
