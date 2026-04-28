import { api } from '@/utils/api';
import type { ProjectStatistics, UserStatistics } from '@/types';

export const statisticsApi = {
  getUserStatistics(): Promise<UserStatistics> {
    return api.get<UserStatistics>('/statistics/user');
  },

  getProjectStatistics(projectId: number): Promise<ProjectStatistics> {
    return api.get<ProjectStatistics>(`/statistics/projects/${projectId}`);
  },
};
