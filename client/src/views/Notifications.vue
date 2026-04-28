<template>
  <div class="max-w-3xl mx-auto">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">通知中心</h1>
        <p class="text-gray-500 mt-1">管理您的所有通知</p>
      </div>
      <button
        v-if="notificationStore.unreadCount > 0"
        class="btn-secondary"
        @click="handleMarkAllAsRead"
      >
        全部已读
      </button>
    </div>

    <div v-if="notificationStore.loading && notificationStore.notifications.length === 0" class="text-center py-16">
      <div class="animate-spin w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full mx-auto"></div>
      <p class="text-gray-500 mt-4">加载中...</p>
    </div>

    <div v-else-if="notificationStore.notifications.length === 0" class="text-center py-16">
      <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>
      </div>
      <h3 class="text-lg font-medium text-gray-900 mb-2">暂无通知</h3>
      <p class="text-gray-500">您还没有收到任何通知</p>
    </div>

    <div v-else class="space-y-3">
      <div
        v-for="notification in notificationStore.notifications"
        :key="notification.id"
        class="card p-4 cursor-pointer transition-colors"
        :class="{
          'bg-primary-50 border-primary-200': !notification.isRead,
          'hover:bg-gray-50': notification.isRead,
        }"
        @click="handleMarkAsRead(notification)"
      >
        <div class="flex items-start">
          <div
            class="w-10 h-10 rounded-full flex items-center justify-center mr-4 flex-shrink-0"
            :class="getNotificationIconBg(notification.type)"
          >
            <component
              :is="getNotificationIcon(notification.type)"
              class="w-5 h-5"
              :class="getNotificationIconColor(notification.type)"
            />
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-gray-900">
              {{ getNotificationTitle(notification) }}
            </p>
            <p class="text-sm text-gray-500 mt-1 line-clamp-2">
              {{ getNotificationDescription(notification) }}
            </p>
            <p class="text-xs text-gray-400 mt-2">
              {{ formatDate(notification.createdAt) }}
            </p>
          </div>
          <div v-if="!notification.isRead" class="ml-4">
            <span class="w-2 h-2 bg-primary-500 rounded-full"></span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { h, onMounted } from 'vue';
import dayjs from 'dayjs';
import { useNotificationStore } from '@/stores/notification';
import type { Notification, NotificationType } from '@/types';

const notificationStore = useNotificationStore();

const getNotificationIconBg = (type: NotificationType) => {
  const classes: Record<NotificationType, string> = {
    task_assigned: 'bg-blue-100',
    task_status_changed: 'bg-yellow-100',
    task_due_date: 'bg-red-100',
    project_invitation: 'bg-green-100',
    project_role_changed: 'bg-purple-100',
  };
  return classes[type] || 'bg-gray-100';
};

const getNotificationIconColor = (type: NotificationType) => {
  const classes: Record<NotificationType, string> = {
    task_assigned: 'text-blue-600',
    task_status_changed: 'text-yellow-600',
    task_due_date: 'text-red-600',
    project_invitation: 'text-green-600',
    project_role_changed: 'text-purple-600',
  };
  return classes[type] || 'text-gray-600';
};

const getNotificationIcon = (type: NotificationType) => {
  const icons: Record<NotificationType, any> = {
    task_assigned: {
      render: () => h('svg', {
        fill: 'none',
        stroke: 'currentColor',
        viewBox: '0 0 24 24',
      }, [
        h('path', {
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          'stroke-width': '2',
          d: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
        }),
      ]),
    },
    task_status_changed: {
      render: () => h('svg', {
        fill: 'none',
        stroke: 'currentColor',
        viewBox: '0 0 24 24',
      }, [
        h('path', {
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          'stroke-width': '2',
          d: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15',
        }),
      ]),
    },
    task_due_date: {
      render: () => h('svg', {
        fill: 'none',
        stroke: 'currentColor',
        viewBox: '0 0 24 24',
      }, [
        h('path', {
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          'stroke-width': '2',
          d: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
        }),
      ]),
    },
    project_invitation: {
      render: () => h('svg', {
        fill: 'none',
        stroke: 'currentColor',
        viewBox: '0 0 24 24',
      }, [
        h('path', {
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          'stroke-width': '2',
          d: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
        }),
      ]),
    },
    project_role_changed: {
      render: () => h('svg', {
        fill: 'none',
        stroke: 'currentColor',
        viewBox: '0 0 24 24',
      }, [
        h('path', {
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          'stroke-width': '2',
          d: 'M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z',
        }),
      ]),
    },
  };
  return icons[type] || icons.task_assigned;
};

const getNotificationTitle = (notification: Notification) => {
  const titles: Record<NotificationType, string> = {
    task_assigned: '新任务分配',
    task_status_changed: '任务状态更新',
    task_due_date: '任务即将到期',
    project_invitation: '项目邀请',
    project_role_changed: '角色变更',
  };
  return titles[notification.type] || '系统通知';
};

const getNotificationDescription = (notification: Notification) => {
  const data = notification.data;
  switch (notification.type) {
    case 'task_assigned':
      return `您被分配了新任务：${data.taskTitle || '未知任务'}`;
    case 'task_status_changed':
      return `任务 ${data.taskTitle || '未知任务'} 状态已从 ${data.oldStatus} 变为 ${data.newStatus}`;
    case 'task_due_date':
      return `任务 ${data.taskTitle || '未知任务'} 即将到期`;
    case 'project_invitation':
      return '您被邀请加入新项目';
    case 'project_role_changed':
      return '您在项目中的角色已变更';
    default:
      return '您有一条新通知';
  }
};

const handleMarkAsRead = async (notification: Notification) => {
  if (notification.isRead) return;
  try {
    await notificationStore.markAsRead(notification.id);
  } catch (error) {
    console.error('标记已读失败:', error);
  }
};

const handleMarkAllAsRead = async () => {
  try {
    await notificationStore.markAllAsRead();
  } catch (error) {
    console.error('全部已读失败:', error);
  }
};

const formatDate = (date: string) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm');
};

onMounted(() => {
  notificationStore.fetchNotifications();
});
</script>
