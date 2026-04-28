<template>
  <div class="min-h-screen bg-gray-50">
    <TheHeader v-if="authStore.isAuthenticated" />
    <TheSidebar v-if="authStore.isAuthenticated" />
    <main
      :class="[
        'min-h-screen transition-all duration-300',
        authStore.isAuthenticated ? 'ml-64 mt-16 p-6' : '',
      ]"
    >
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth';
import TheHeader from '@/components/layout/TheHeader.vue';
import TheSidebar from '@/components/layout/TheSidebar.vue';

const authStore = useAuthStore();
</script>
