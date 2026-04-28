import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authApi, userApi } from '@/api';
import type { User, AuthResponse } from '@/types';

const TOKEN_KEY = 'flownest_token';
const USER_KEY = 'flownest_user';

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem(TOKEN_KEY));
  const user = ref<User | null>(null);

  const isAuthenticated = computed(() => !!token.value);

  const init = async () => {
    const savedUser = localStorage.getItem(USER_KEY);
    if (savedUser) {
      user.value = JSON.parse(savedUser);
    }

    if (token.value && !user.value) {
      try {
        const profile = await userApi.getProfile();
        user.value = profile;
        localStorage.setItem(USER_KEY, JSON.stringify(profile));
      } catch (error) {
        logout();
      }
    }
  };

  const login = async (email: string, password: string): Promise<AuthResponse> => {
    const response = await authApi.login({ email, password });
    token.value = response.accessToken;
    user.value = response.user as User;

    localStorage.setItem(TOKEN_KEY, response.accessToken);
    localStorage.setItem(USER_KEY, JSON.stringify(response.user));

    return response;
  };

  const register = async (
    email: string,
    username: string,
    password: string
  ): Promise<AuthResponse> => {
    const response = await authApi.register({ email, username, password });
    token.value = response.accessToken;
    user.value = response.user as User;

    localStorage.setItem(TOKEN_KEY, response.accessToken);
    localStorage.setItem(USER_KEY, JSON.stringify(response.user));

    return response;
  };

  const logout = () => {
    token.value = null;
    user.value = null;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  };

  const updateUser = (newUser: Partial<User>) => {
    if (user.value) {
      user.value = { ...user.value, ...newUser };
      localStorage.setItem(USER_KEY, JSON.stringify(user.value));
    }
  };

  return {
    token,
    user,
    isAuthenticated,
    init,
    login,
    register,
    logout,
    updateUser,
  };
});
