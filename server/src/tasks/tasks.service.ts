import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Task } from '../entities/task.entity';
import { User } from '../../users/entities/user.entity';
import {
  CreateTaskDto,
  UpdateTaskDto,
  UpdateTaskStatusDto,
  TaskResponseDto,
  KanbanResponseDto,
} from '../dto/task.dto';
import { TaskStatus, TaskPriority, NotificationType } from '../../common/types';
import { ProjectsService } from '../../projects/projects.service';
import { NotificationsService } from '../../notifications/notifications.service';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private projectsService: ProjectsService,
    private notificationsService: NotificationsService,
  ) {}

  async findByProjectId(
    projectId: number,
    userId: number,
  ): Promise<TaskResponseDto[]> {
    await this.projectsService.ensureProjectMember(projectId, userId);

    const tasks = await this.tasksRepository.find({
      where: { projectId, isActive: true },
      relations: ['assignee', 'creator'],
      order: { order: 'ASC' },
    });

    return tasks.map(this.toResponseDto);
  }

  async getKanban(
    projectId: number,
    userId: number,
  ): Promise<KanbanResponseDto> {
    await this.projectsService.ensureProjectMember(projectId, userId);

    const tasks = await this.tasksRepository.find({
      where: { projectId, isActive: true },
      relations: ['assignee', 'creator'],
      order: { order: 'ASC' },
    });

    const taskDtos = tasks.map(this.toResponseDto);

    return {
      todo: taskDtos.filter((t) => t.status === TaskStatus.TODO),
      inProgress: taskDtos.filter((t) => t.status === TaskStatus.IN_PROGRESS),
      done: taskDtos.filter((t) => t.status === TaskStatus.DONE),
    };
  }

  async findById(
    taskId: number,
    userId: number,
  ): Promise<TaskResponseDto> {
    const task = await this.tasksRepository.findOne({
      where: { id: taskId, isActive: true },
      relations: ['assignee', 'creator'],
    });

    if (!task) {
      throw new NotFoundException(`任务 ID ${taskId} 不存在`);
    }

    await this.projectsService.ensureProjectMember(task.projectId, userId);

    return this.toResponseDto(task);
  }

  async create(
    projectId: number,
    createTaskDto: CreateTaskDto,
    creatorId: number,
  ): Promise<TaskResponseDto> {
    await this.projectsService.ensureProjectMember(projectId, creatorId);

    const task = this.tasksRepository.create({
      ...createTaskDto,
      projectId,
      creatorId,
      status: createTaskDto.status || TaskStatus.TODO,
      priority: createTaskDto.priority || TaskPriority.MEDIUM,
    });

    const savedTask = await this.tasksRepository.save(task);

    const taskWithRelations = await this.tasksRepository.findOne({
      where: { id: savedTask.id },
      relations: ['assignee', 'creator'],
    });

    if (createTaskDto.assigneeId && createTaskDto.assigneeId !== creatorId) {
      await this.notificationsService.create(
        createTaskDto.assigneeId,
        NotificationType.TASK_ASSIGNED,
        {
          taskId: savedTask.id,
          taskTitle: savedTask.title,
          projectId,
          assignedBy: creatorId,
        },
      );
    }

    return this.toResponseDto(taskWithRelations);
  }

  async update(
    taskId: number,
    updateTaskDto: UpdateTaskDto,
    userId: number,
  ): Promise<TaskResponseDto> {
    const task = await this.tasksRepository.findOne({
      where: { id: taskId, isActive: true },
      relations: ['assignee', 'creator'],
    });

    if (!task) {
      throw new NotFoundException(`任务 ID ${taskId} 不存在`);
    }

    await this.projectsService.ensureProjectMember(task.projectId, userId);

    const oldStatus = task.status;
    const oldAssigneeId = task.assigneeId;

    Object.assign(task, updateTaskDto);
    const updatedTask = await this.tasksRepository.save(task);

    if (updateTaskDto.status && updateTaskDto.status !== oldStatus) {
      const projectMembers = await this.projectsService.getProjectMembers(
        task.projectId,
      );

      const recipientIds = projectMembers
        .filter((m) => m.userId !== userId)
        .map((m) => m.userId);

      for (const recipientId of recipientIds) {
        await this.notificationsService.create(
          recipientId,
          NotificationType.TASK_STATUS_CHANGED,
          {
            taskId: task.id,
            taskTitle: task.title,
            projectId: task.projectId,
            oldStatus,
            newStatus: updateTaskDto.status,
            changedBy: userId,
          },
        );
      }
    }

    if (
      updateTaskDto.assigneeId &&
      updateTaskDto.assigneeId !== oldAssigneeId &&
      updateTaskDto.assigneeId !== userId
    ) {
      await this.notificationsService.create(
        updateTaskDto.assigneeId,
        NotificationType.TASK_ASSIGNED,
        {
          taskId: task.id,
          taskTitle: task.title,
          projectId: task.projectId,
          assignedBy: userId,
        },
      );
    }

    const taskWithRelations = await this.tasksRepository.findOne({
      where: { id: updatedTask.id },
      relations: ['assignee', 'creator'],
    });

    return this.toResponseDto(taskWithRelations);
  }

  async updateStatus(
    taskId: number,
    updateTaskStatusDto: UpdateTaskStatusDto,
    userId: number,
  ): Promise<TaskResponseDto> {
    const task = await this.tasksRepository.findOne({
      where: { id: taskId, isActive: true },
    });

    if (!task) {
      throw new NotFoundException(`任务 ID ${taskId} 不存在`);
    }

    await this.projectsService.ensureProjectMember(task.projectId, userId);

    const oldStatus = task.status;
    task.status = updateTaskStatusDto.status;
    task.order = updateTaskStatusDto.order;

    const updatedTask = await this.tasksRepository.save(task);

    if (updateTaskStatusDto.status !== oldStatus) {
      const projectMembers = await this.projectsService.getProjectMembers(
        task.projectId,
      );

      const recipientIds = projectMembers
        .filter((m) => m.userId !== userId)
        .map((m) => m.userId);

      for (const recipientId of recipientIds) {
        await this.notificationsService.create(
          recipientId,
          NotificationType.TASK_STATUS_CHANGED,
          {
            taskId: task.id,
            taskTitle: task.title,
            projectId: task.projectId,
            oldStatus,
            newStatus: updateTaskStatusDto.status,
            changedBy: userId,
          },
        );
      }
    }

    const taskWithRelations = await this.tasksRepository.findOne({
      where: { id: updatedTask.id },
      relations: ['assignee', 'creator'],
    });

    return this.toResponseDto(taskWithRelations);
  }

  async delete(taskId: number, userId: number): Promise<void> {
    const task = await this.tasksRepository.findOne({
      where: { id: taskId, isActive: true },
    });

    if (!task) {
      throw new NotFoundException(`任务 ID ${taskId} 不存在`);
    }

    await this.projectsService.ensureProjectMember(task.projectId, userId);

    task.isActive = false;
    await this.tasksRepository.save(task);
  }

  private toResponseDto(task: Task): TaskResponseDto {
    return {
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate,
      projectId: task.projectId,
      assigneeId: task.assigneeId,
      assignee: task.assignee
        ? {
            id: task.assignee.id,
            username: task.assignee.username,
            avatar: task.assignee.avatar,
          }
        : undefined,
      creatorId: task.creatorId,
      creator: task.creator
        ? {
            id: task.creator.id,
            username: task.creator.username,
            avatar: task.creator.avatar,
          }
        : undefined,
      order: task.order,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    };
  }
}
