export enum TaskStatus {
  TODO = 'todo',
  IN_PROGRESS = 'in_progress',
  DONE = 'done',
}

export enum TaskPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum ProjectRole {
  OWNER = 'owner',
  ADMIN = 'admin',
  MEMBER = 'member',
  VIEWER = 'viewer',
}

export enum NotificationType {
  TASK_ASSIGNED = 'task_assigned',
  TASK_STATUS_CHANGED = 'task_status_changed',
  TASK_DUE_DATE = 'task_due_date',
  PROJECT_INVITATION = 'project_invitation',
  PROJECT_ROLE_CHANGED = 'project_role_changed',
}

export interface User {
  id: number;
  email: string;
  username: string;
  avatar?: string;
  isActive: boolean;
  createdAt: string;
}

export interface Task {
  id: number;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  projectId: number;
  assigneeId?: number;
  assignee?: User;
  creatorId: number;
  creator?: User;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: number;
  name: string;
  description?: string;
  color?: string;
  creatorId: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectWithMembers extends Project {
  members: Array<{
    userId: number;
    username: string;
    email: string;
    avatar?: string;
    role: ProjectRole;
  }>;
}

export interface KanbanData {
  todo: Task[];
  inProgress: Task[];
  done: Task[];
}

export interface Notification {
  id: number;
  userId: number;
  type: NotificationType;
  data: Record<string, any>;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

export interface ProjectStatistics {
  projectId: number;
  projectName: string;
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  todoTasks: number;
  overdueTasks: number;
  completionRate: number;
  memberTaskDistribution: Array<{
    userId: number;
    username: string;
    totalTasks: number;
    completedTasks: number;
    role: ProjectRole;
  }>;
}

export interface UserStatistics {
  userId: number;
  totalProjects: number;
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
  tasksByPriority: {
    urgent: number;
    high: number;
    medium: number;
    low: number;
  };
}

export interface AuthResponse {
  accessToken: string;
  user: {
    id: number;
    email: string;
    username: string;
    avatar?: string;
  };
}

export interface ApiError {
  message: string;
  statusCode: number;
  error?: string;
}
