import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from '../../tasks/entities/task.entity';
import { ProjectMember } from '../../projects/entities/project-member.entity';
import { TaskStatus, ProjectRole } from '../../common/types';
import { ProjectsService } from '../../projects/projects.service';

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

@Injectable()
export class StatisticsService {
  constructor(
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    @InjectRepository(ProjectMember)
    private projectMembersRepository: Repository<ProjectMember>,
    private projectsService: ProjectsService,
  ) {}

  async getProjectStatistics(
    projectId: number,
    userId: number,
  ): Promise<ProjectStatistics> {
    await this.projectsService.ensureProjectMember(projectId, userId);

    const tasks = await this.tasksRepository.find({
      where: { projectId, isActive: true },
      relations: ['assignee'],
    });

    const projectMembers = await this.projectsService.getProjectMembers(projectId);

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === TaskStatus.DONE).length;
    const inProgressTasks = tasks.filter((t) => t.status === TaskStatus.IN_PROGRESS).length;
    const todoTasks = tasks.filter((t) => t.status === TaskStatus.TODO).length;

    const now = new Date();
    const overdueTasks = tasks.filter(
      (t) => t.dueDate && t.dueDate < now && t.status !== TaskStatus.DONE,
    ).length;

    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const memberTaskDistribution = projectMembers.map((member) => {
      const userTasks = tasks.filter((t) => t.assigneeId === member.userId);
      const userCompletedTasks = userTasks.filter((t) => t.status === TaskStatus.DONE).length;

      return {
        userId: member.userId,
        username: member.user.username,
        totalTasks: userTasks.length,
        completedTasks: userCompletedTasks,
        role: member.role,
      };
    });

    const project = await this.projectsService.findById(projectId, userId);

    return {
      projectId,
      projectName: project.name,
      totalTasks,
      completedTasks,
      inProgressTasks,
      todoTasks,
      overdueTasks,
      completionRate,
      memberTaskDistribution,
    };
  }

  async getUserStatistics(userId: number): Promise<UserStatistics> {
    const projectMemberships = await this.projectMembersRepository.find({
      where: { userId, isInvitationPending: false },
    });

    const projectIds = projectMemberships.map((pm) => pm.projectId);

    const tasks = await this.tasksRepository.find({
      where: { assigneeId: userId, isActive: true },
    });

    const totalProjects = projectIds.length;
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === TaskStatus.DONE).length;

    const now = new Date();
    const overdueTasks = tasks.filter(
      (t) => t.dueDate && t.dueDate < now && t.status !== TaskStatus.DONE,
    ).length;

    const tasksByPriority = {
      urgent: tasks.filter((t) => t.priority === 'urgent').length,
      high: tasks.filter((t) => t.priority === 'high').length,
      medium: tasks.filter((t) => t.priority === 'medium').length,
      low: tasks.filter((t) => t.priority === 'low').length,
    };

    return {
      userId,
      totalProjects,
      totalTasks,
      completedTasks,
      overdueTasks,
      tasksByPriority,
    };
  }
}
