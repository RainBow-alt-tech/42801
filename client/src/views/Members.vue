<template>
  <div class="max-w-4xl mx-auto">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">成员管理</h1>
        <p class="text-gray-500 mt-1">管理项目成员和权限</p>
      </div>
      <button class="btn-primary" @click="openInviteModal">
        <span class="flex items-center">
          <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
            />
          </svg>
          邀请成员
        </span>
      </button>
    </div>

    <div v-if="!projectStore.currentProject" class="text-center py-16">
      <h3 class="text-lg font-medium text-gray-900 mb-2">加载中...</h3>
    </div>

    <div v-else class="card">
      <div class="divide-y divide-gray-200">
        <div
          v-for="member in projectStore.currentProject.members"
          :key="member.userId"
          class="p-4 flex items-center justify-between"
        >
          <div class="flex items-center">
            <div class="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center mr-4">
              <span class="text-primary-600 font-medium">
                {{ member.username?.charAt(0).toUpperCase() }}
              </span>
            </div>
            <div>
              <div class="flex items-center">
                <p class="font-medium text-gray-900">{{ member.username }}</p>
                <span
                  class="ml-2 badge"
                  :class="getRoleBadgeClass(member.role)"
                >
                  {{ getRoleText(member.role) }}
                </span>
              </div>
              <p class="text-sm text-gray-500">{{ member.email }}</p>
            </div>
          </div>

          <div class="flex items-center space-x-2">
            <select
              v-model="selectedRole[member.userId]"
              class="input text-sm py-1.5"
              :disabled="member.role === 'owner' || !canManageRoles"
              @change="handleUpdateRole(member.userId)"
            >
              <option value="viewer">只读</option>
              <option value="member">成员</option>
              <option value="admin">管理员</option>
              <option value="owner" v-if="member.role === 'owner'">所有者</option>
            </select>
            <button
              v-if="member.role !== 'owner' && canRemoveMembers"
              class="btn-ghost p-2 text-red-500 hover:text-red-600 hover:bg-red-50"
              @click="handleRemoveMember(member.userId)"
              title="移除成员"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useProjectStore } from '@/stores/project';
import { useAuthStore } from '@/stores/auth';
import type { ProjectRole } from '@/types';

const route = useRoute();
const projectStore = useProjectStore();
const authStore = useAuthStore();

const showInviteModal = ref(false);
const selectedRole = reactive<Record<number, ProjectRole>>({});

const currentUserRole = computed(() => {
  if (!projectStore.currentProject) return null;
  const member = projectStore.currentProject.members.find(
    (m) => m.userId === authStore.user?.id
  );
  return member?.role || null;
});

const canManageRoles = computed(() => {
  return currentUserRole.value === 'owner' || currentUserRole.value === 'admin';
});

const canRemoveMembers = computed(() => {
  return currentUserRole.value === 'owner' || currentUserRole.value === 'admin';
});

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

const openInviteModal = () => {
  showInviteModal.value = true;
};

const handleUpdateRole = async (userId: number) => {
  const projectId = Number(route.params.id);
  const role = selectedRole[userId];

  if (!role) return;

  try {
    await projectStore.updateMemberRole(projectId, {
      userId,
      role,
    });
  } catch (error) {
    console.error('更新角色失败:', error);
  }
};

const handleRemoveMember = async (userId: number) => {
  if (!confirm('确定要移除该成员吗？')) return;

  const projectId = Number(route.params.id);
  try {
    await projectStore.removeMember(projectId, userId);
  } catch (error) {
    console.error('移除成员失败:', error);
  }
};

onMounted(async () => {
  const projectId = Number(route.params.id);
  await projectStore.fetchProject(projectId);

  // 初始化选中的角色
  if (projectStore.currentProject) {
    projectStore.currentProject.members.forEach((member) => {
      selectedRole[member.userId] = member.role;
    });
  }
});
</script>
