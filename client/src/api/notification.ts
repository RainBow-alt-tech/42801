import { api } from '@/utils/api';
import type { Notification } from '@/types';

export const notificationApi = {
  getAll(limit?: number): Promise<Notification[]> {
    const params = limit ? { limit } : undefined;
    return api.get<Notification[]>('/notifications', { params });
  },

  getUnreadCount(): Promise<number> {
    return api.get<number>('/notifications/unread-count');
  },

  markAsRead(id: number): Promise<Notification> {
    return api.patch<Notification>(`/notifications/${id}/read`);
  },

  markAllAsRead(): Promise<void> {
    return api.post<void>('/notifications/read-all');
  },
};
