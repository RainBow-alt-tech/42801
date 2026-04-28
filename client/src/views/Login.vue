<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100">
    <div class="max-w-md w-full mx-4">
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-2xl mb-4">
          <span class="text-white font-bold text-2xl">FN</span>
        </div>
        <h1 class="text-3xl font-bold text-gray-900">欢迎回来</h1>
        <p class="text-gray-500 mt-2">登录您的 FlowNest 账户</p>
      </div>

      <div class="card p-8">
        <form @submit.prevent="handleLogin">
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">邮箱地址</label>
              <input
                v-model="form.email"
                type="email"
                class="input"
                :class="{ 'input-error': errors.email }"
                placeholder="请输入邮箱"
                required
              />
              <p v-if="errors.email" class="text-red-500 text-sm mt-1">{{ errors.email }}</p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">密码</label>
              <input
                v-model="form.password"
                type="password"
                class="input"
                :class="{ 'input-error': errors.password }"
                placeholder="请输入密码"
                required
              />
              <p v-if="errors.password" class="text-red-500 text-sm mt-1">
                {{ errors.password }}
              </p>
            </div>

            <div v-if="error" class="text-red-500 text-sm text-center">
              {{ error }}
            </div>

            <button
              type="submit"
              class="btn-primary w-full"
              :disabled="loading"
            >
              <span v-if="loading">登录中...</span>
              <span v-else>登录</span>
            </button>
          </div>
        </form>

        <div class="mt-6 text-center">
          <p class="text-sm text-gray-500">
            还没有账户？
            <router-link to="/register" class="text-primary-600 hover:text-primary-700 font-medium">
              立即注册
            </router-link>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const authStore = useAuthStore();

const form = reactive({
  email: '',
  password: '',
});

const errors = reactive({
  email: '',
  password: '',
});

const error = ref('');
const loading = ref(false);

const validate = () => {
  errors.email = '';
  errors.password = '';
  error.value = '';

  let isValid = true;

  if (!form.email) {
    errors.email = '请输入邮箱';
    isValid = false;
  }

  if (!form.password) {
    errors.password = '请输入密码';
    isValid = false;
  }

  return isValid;
};

const handleLogin = async () => {
  if (!validate()) return;

  loading.value = true;
  try {
    await authStore.login(form.email, form.password);
    router.push('/projects');
  } catch (e: any) {
    error.value = e.message || '登录失败，请重试';
  } finally {
    loading.value = false;
  }
};
</script>
