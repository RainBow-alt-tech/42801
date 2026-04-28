import { api } from '@/utils/api';
import type { User } from '@/types';

interface UpdateUserRequest {
  username?: string;
  avatar?: string;
}

export const userApi = {
  getProfile(): Promise<User> {
    return api.get<User>('/users/profile');
  },

  getById(id: number): Promise<User> {
    return api.get<User>(`/users/${id}`);
  },

  updateProfile(data: UpdateUserRequest): Promise<User> {
    return api.patch<User>('/users/profile', data);
  },
};
