<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100">
    <div class="max-w-md w-full mx-4">
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-2xl mb-4">
          <span class="text-white font-bold text-2xl">FN</span>
        </div>
        <h1 class="text-3xl font-bold text-gray-900">创建账户</h1>
        <p class="text-gray-500 mt-2">注册您的 FlowNest 账户</p>
      </div>

      <div class="card p-8">
        <form @submit.prevent="handleRegister">
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">用户名</label>
              <input
                v-model="form.username"
                type="text"
                class="input"
                :class="{ 'input-error': errors.username }"
                placeholder="请输入用户名"
                required
              />
              <p v-if="errors.username" class="text-red-500 text-sm mt-1">
                {{ errors.username }}
              </p>
            </div>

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
                placeholder="请输入密码（至少6位）"
                required
              />
              <p v-if="errors.password" class="text-red-500 text-sm mt-1">
                {{ errors.password }}
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">确认密码</label>
              <input
                v-model="form.confirmPassword"
                type="password"
                class="input"
                :class="{ 'input-error': errors.confirmPassword }"
                placeholder="请再次输入密码"
                required
              />
              <p v-if="errors.confirmPassword" class="text-red-500 text-sm mt-1">
                {{ errors.confirmPassword }}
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
              <span v-if="loading">注册中...</span>
              <span v-else>注册</span>
            </button>
          </div>
        </form>

        <div class="mt-6 text-center">
          <p class="text-sm text-gray-500">
            已有账户？
            <router-link to="/login" class="text-primary-600 hover:text-primary-700 font-medium">
              立即登录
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
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
});

const errors = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
});

const error = ref('');
const loading = ref(false);

const validate = () => {
  errors.username = '';
  errors.email = '';
  errors.password = '';
  errors.confirmPassword = '';
  error.value = '';

  let isValid = true;

  if (!form.username || form.username.length < 3) {
    errors.username = '用户名至少3个字符';
    isValid = false;
  }

  if (!form.email) {
    errors.email = '请输入邮箱';
    isValid = false;
  }

  if (!form.password || form.password.length < 6) {
    errors.password = '密码至少6个字符';
    isValid = false;
  }

  if (form.password !== form.confirmPassword) {
    errors.confirmPassword = '两次输入的密码不一致';
    isValid = false;
  }

  return isValid;
};

const handleRegister = async () => {
  if (!validate()) return;

  loading.value = true;
  try {
    await authStore.register(form.email, form.username, form.password);
    router.push('/projects');
  } catch (e: any) {
    error.value = e.message || '注册失败，请重试';
  } finally {
    loading.value = false;
  }
};
</script>
