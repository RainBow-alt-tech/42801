import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Request,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import {
  CreateTaskDto,
  UpdateTaskDto,
  UpdateTaskStatusDto,
  TaskResponseDto,
  KanbanResponseDto,
} from '../dto/task.dto';

@Controller('projects/:projectId/tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get('kanban')
  getKanban(
    @Param('projectId') projectId: string,
    @Request() req,
  ): Promise<KanbanResponseDto> {
    return this.tasksService.getKanban(+projectId, req.user.userId);
  }

  @Get()
  findAll(
    @Param('projectId') projectId: string,
    @Request() req,
  ): Promise<TaskResponseDto[]> {
    return this.tasksService.findByProjectId(+projectId, req.user.userId);
  }

  @Get(':id')
  findOne(
    @Param('projectId') projectId: string,
    @Param('id') id: string,
    @Request() req,
  ): Promise<TaskResponseDto> {
    return this.tasksService.findById(+id, req.user.userId);
  }

  @Post()
  create(
    @Param('projectId') projectId: string,
    @Body() createTaskDto: CreateTaskDto,
    @Request() req,
  ): Promise<TaskResponseDto> {
    return this.tasksService.create(+projectId, createTaskDto, req.user.userId);
  }

  @Patch(':id')
  update(
    @Param('projectId') projectId: string,
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDto,
    @Request() req,
  ): Promise<TaskResponseDto> {
    return this.tasksService.update(+id, updateTaskDto, req.user.userId);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('projectId') projectId: string,
    @Param('id') id: string,
    @Body() updateTaskStatusDto: UpdateTaskStatusDto,
    @Request() req,
  ): Promise<TaskResponseDto> {
    return this.tasksService.updateStatus(+id, updateTaskStatusDto, req.user.userId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param('projectId') projectId: string,
    @Param('id') id: string,
    @Request() req,
  ): Promise<void> {
    return this.tasksService.delete(+id, req.user.userId);
  }
}
