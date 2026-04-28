<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50">
    <div class="text-center">
      <div class="text-8xl font-bold text-primary-600 mb-4">404</div>
      <h1 class="text-2xl font-bold text-gray-900 mb-2">页面不存在</h1>
      <p class="text-gray-500 mb-8">您访问的页面不存在或已被移除</p>
      <router-link to="/projects" class="btn-primary">
        返回首页
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
</script>
