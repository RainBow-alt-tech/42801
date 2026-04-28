<template>
  <div class="max-w-2xl mx-auto">
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-gray-900">个人设置</h1>
      <p class="text-gray-500 mt-1">管理您的个人信息</p>
    </div>

    <div class="card p-6 mb-6">
      <h2 class="text-lg font-semibold text-gray-900 mb-4">个人信息</h2>

      <div class="flex items-center mb-6">
        <div class="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mr-6">
          <span class="text-primary-600 text-3xl font-bold">
            {{ authStore.user?.username?.charAt(0).toUpperCase() }}
          </span>
        </div>
        <div>
          <h3 class="text-lg font-medium text-gray-900">{{ authStore.user?.username }}</h3>
          <p class="text-gray-500">{{ authStore.user?.email }}</p>
        </div>
      </div>

      <form @submit.prevent="handleUpdateProfile">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">用户名</label>
            <input
              v-model="form.username"
              type="text"
              class="input"
              placeholder="请输入用户名"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">邮箱地址</label>
            <input
              v-model="form.email"
              type="email"
              class="input bg-gray-50"
              disabled
            />
            <p class="text-xs text-gray-400 mt-1">邮箱地址不可修改</p>
          </div>
        </div>

        <div class="flex justify-end mt-6">
          <button type="submit" class="btn-primary" :disabled="saving">
            <span v-if="saving">保存中...</span>
            <span v-else>保存更改</span>
          </button>
        </div>
      </form>
    </div>

    <div class="card p-6">
      <h2 class="text-lg font-semibold text-gray-900 mb-4">危险操作</h2>
      <p class="text-gray-500 text-sm mb-4">退出登录后，您需要重新登录才能访问您的项目和任务。</p>
      <button class="btn-danger" @click="handleLogout">退出登录</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { userApi } from '@/api';

const router = useRouter();
const authStore = useAuthStore();

const form = reactive({
  username: '',
  email: '',
});

const saving = ref(false);

const handleUpdateProfile = async () => {
  if (!form.username.trim()) return;

  saving.value = true;
  try {
    const updatedUser = await userApi.updateProfile({
      username: form.username,
    });
    authStore.updateUser(updatedUser);
  } catch (error) {
    console.error('更新个人信息失败:', error);
  } finally {
    saving.value = false;
  }
};

const handleLogout = () => {
  authStore.logout();
  router.push('/login');
};

onMounted(() => {
  if (authStore.user) {
    form.username = authStore.user.username;
    form.email = authStore.user.email;
  }
});
</script>
