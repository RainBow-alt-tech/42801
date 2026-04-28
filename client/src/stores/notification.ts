import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { notificationApi } from '@/api';
import type { Notification } from '@/types';

export const useNotificationStore = defineStore('notification', () => {
  const notifications = ref<Notification[]>([]);
  const unreadCount = ref(0);
  const loading = ref(false);

  const unreadNotifications = computed(() =>
    notifications.value.filter((n) => !n.isRead)
  );

  const fetchNotifications = async (limit: number = 20) => {
    loading.value = true;
    try {
      const data = await notificationApi.getAll(limit);
      notifications.value = data;
      return data;
    } finally {
      loading.value = false;
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const count = await notificationApi.getUnreadCount();
      unreadCount.value = count;
      return count;
    } catch (error) {
      return 0;
    }
  };

  const markAsRead = async (id: number) => {
    try {
      const updatedNotification = await notificationApi.markAsRead(id);
      const index = notifications.value.findIndex((n) => n.id === id);
      if (index !== -1) {
        notifications.value[index] = updatedNotification;
      }
      if (unreadCount.value > 0) {
        unreadCount.value--;
      }
      return updatedNotification;
    } catch (error) {
      throw error;
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      notifications.value.forEach((n) => {
        n.isRead = true;
      });
      unreadCount.value = 0;
    } catch (error) {
      throw error;
    }
  };

  const addNotification = (notification: Notification) => {
    notifications.value.unshift(notification);
    if (!notification.isRead) {
      unreadCount.value++;
    }
  };

  const clearNotifications = () => {
    notifications.value = [];
  };

  return {
    notifications,
    unreadCount,
    loading,
    unreadNotifications,
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    addNotification,
    clearNotifications,
  };
});
