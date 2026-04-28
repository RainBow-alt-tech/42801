import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Project } from '../entities/project.entity';
import { ProjectMember } from '../entities/project-member.entity';
import { User } from '../../users/entities/user.entity';
import {
  CreateProjectDto,
  UpdateProjectDto,
  InviteMemberDto,
  UpdateMemberRoleDto,
  ProjectResponseDto,
  ProjectWithMembersDto,
} from '../dto/project.dto';
import { ProjectRole } from '../../common/types';
import { UsersService } from '../../users/users.service';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private projectsRepository: Repository<Project>,
    @InjectRepository(ProjectMember)
    private projectMembersRepository: Repository<ProjectMember>,
    private usersService: UsersService,
  ) {}

  async findByUserId(userId: number): Promise<ProjectResponseDto[]> {
    const projectMembers = await this.projectMembersRepository.find({
      where: { userId, isInvitationPending: false },
      relations: ['project'],
    });

    const projects = projectMembers.map((pm) => pm.project);
    return projects.map(this.toResponseDto);
  }

  async findById(
    projectId: number,
    userId: number,
  ): Promise<ProjectWithMembersDto> {
    await this.ensureProjectMember(projectId, userId);

    const project = await this.projectsRepository.findOne({
      where: { id: projectId },
      relations: ['members', 'members.user'],
    });

    if (!project) {
      throw new NotFoundException(`项目 ID ${projectId} 不存在`);
    }

    return this.toWithMembersDto(project);
  }

  async create(
    createProjectDto: CreateProjectDto,
    creatorId: number,
  ): Promise<ProjectResponseDto> {
    const project = this.projectsRepository.create({
      ...createProjectDto,
      creatorId,
    });

    const savedProject = await this.projectsRepository.save(project);

    const projectMember = this.projectMembersRepository.create({
      projectId: savedProject.id,
      userId: creatorId,
      role: ProjectRole.OWNER,
      isInvitationPending: false,
    });

    await this.projectMembersRepository.save(projectMember);

    return this.toResponseDto(savedProject);
  }

  async update(
    projectId: number,
    updateProjectDto: UpdateProjectDto,
    userId: number,
  ): Promise<ProjectResponseDto> {
    await this.ensureProjectAdmin(projectId, userId);

    const project = await this.projectsRepository.findOne({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundException(`项目 ID ${projectId} 不存在`);
    }

    Object.assign(project, updateProjectDto);
    const updatedProject = await this.projectsRepository.save(project);
    return this.toResponseDto(updatedProject);
  }

  async delete(projectId: number, userId: number): Promise<void> {
    await this.ensureProjectOwner(projectId, userId);

    const project = await this.projectsRepository.findOne({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundException(`项目 ID ${projectId} 不存在`);
    }

    await this.projectsRepository.remove(project);
  }

  async inviteMember(
    projectId: number,
    inviteMemberDto: InviteMemberDto,
    inviterId: number,
  ): Promise<void> {
    await this.ensureProjectAdmin(projectId, inviterId);

    const user = await this.usersService.findByEmail(inviteMemberDto.email);
    if (!user) {
      throw new NotFoundException('该邮箱的用户不存在');
    }

    const existingMember = await this.projectMembersRepository.findOne({
      where: { projectId, userId: user.id },
    });

    if (existingMember) {
      if (existingMember.isInvitationPending) {
        throw new BadRequestException('该用户已被邀请，等待接受');
      }
      throw new BadRequestException('该用户已是项目成员');
    }

    const invitationToken = this.generateInvitationToken();
    const projectMember = this.projectMembersRepository.create({
      projectId,
      userId: user.id,
      role: inviteMemberDto.role || ProjectRole.MEMBER,
      isInvitationPending: true,
      invitationToken,
    });

    await this.projectMembersRepository.save(projectMember);
  }

  async acceptInvitation(
    projectId: number,
    userId: number,
  ): Promise<void> {
    const projectMember = await this.projectMembersRepository.findOne({
      where: { projectId, userId, isInvitationPending: true },
    });

    if (!projectMember) {
      throw new NotFoundException('未找到待处理的邀请');
    }

    projectMember.isInvitationPending = false;
    projectMember.invitationToken = null;
    await this.projectMembersRepository.save(projectMember);
  }

  async removeMember(
    projectId: number,
    targetUserId: number,
    operatorId: number,
  ): Promise<void> {
    const operatorRole = await this.getUserRole(projectId, operatorId);
    const targetRole = await this.getUserRole(projectId, targetUserId);

    if (operatorRole === ProjectRole.VIEWER) {
      throw new ForbiddenException('您没有权限执行此操作');
    }

    if (operatorRole === ProjectRole.MEMBER) {
      throw new ForbiddenException('您没有权限执行此操作');
    }

    if (targetRole === ProjectRole.OWNER) {
      throw new ForbiddenException('不能移除项目所有者');
    }

    if (operatorRole === ProjectRole.ADMIN && targetRole === ProjectRole.ADMIN) {
      throw new ForbiddenException('管理员不能移除其他管理员');
    }

    const projectMember = await this.projectMembersRepository.findOne({
      where: { projectId, userId: targetUserId },
    });

    if (!projectMember) {
      throw new NotFoundException('该用户不是项目成员');
    }

    await this.projectMembersRepository.remove(projectMember);
  }

  async updateMemberRole(
    projectId: number,
    updateMemberRoleDto: UpdateMemberRoleDto,
    operatorId: number,
  ): Promise<void> {
    const operatorRole = await this.getUserRole(projectId, operatorId);
    const targetRole = await this.getUserRole(projectId, updateMemberRoleDto.userId);

    if (operatorRole === ProjectRole.VIEWER || operatorRole === ProjectRole.MEMBER) {
      throw new ForbiddenException('您没有权限执行此操作');
    }

    if (targetRole === ProjectRole.OWNER) {
      throw new ForbiddenException('不能修改项目所有者的角色');
    }

    if (operatorRole === ProjectRole.ADMIN && updateMemberRoleDto.role === ProjectRole.OWNER) {
      throw new ForbiddenException('管理员不能将他人设为所有者');
    }

    const projectMember = await this.projectMembersRepository.findOne({
      where: { projectId, userId: updateMemberRoleDto.userId },
    });

    if (!projectMember) {
      throw new NotFoundException('该用户不是项目成员');
    }

    projectMember.role = updateMemberRoleDto.role;
    await this.projectMembersRepository.save(projectMember);
  }

  async getUserRole(projectId: number, userId: number): Promise<ProjectRole> {
    const projectMember = await this.projectMembersRepository.findOne({
      where: { projectId, userId, isInvitationPending: false },
    });

    if (!projectMember) {
      throw new ForbiddenException('您不是该项目的成员');
    }

    return projectMember.role;
  }

  async isProjectMember(projectId: number, userId: number): Promise<boolean> {
    const count = await this.projectMembersRepository.count({
      where: { projectId, userId, isInvitationPending: false },
    });
    return count > 0;
  }

  async getProjectMembers(projectId: number): Promise<ProjectMember[]> {
    return this.projectMembersRepository.find({
      where: { projectId, isInvitationPending: false },
      relations: ['user'],
    });
  }

  async ensureProjectMember(projectId: number, userId: number): Promise<void> {
    const isMember = await this.isProjectMember(projectId, userId);
    if (!isMember) {
      throw new ForbiddenException('您没有权限访问该项目');
    }
  }

  private async ensureProjectAdmin(projectId: number, userId: number): Promise<void> {
    const role = await this.getUserRole(projectId, userId);
    if (role !== ProjectRole.ADMIN && role !== ProjectRole.OWNER) {
      throw new ForbiddenException('您没有权限执行此操作');
    }
  }

  private async ensureProjectOwner(projectId: number, userId: number): Promise<void> {
    const role = await this.getUserRole(projectId, userId);
    if (role !== ProjectRole.OWNER) {
      throw new ForbiddenException('只有项目所有者可以执行此操作');
    }
  }

  private generateInvitationToken(): string {
    return Math.random().toString(36).substring(2, 15);
  }

  private toResponseDto(project: Project): ProjectResponseDto {
    return {
      id: project.id,
      name: project.name,
      description: project.description,
      color: project.color,
      creatorId: project.creatorId,
      isActive: project.isActive,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
    };
  }

  private toWithMembersDto(project: Project): ProjectWithMembersDto {
    return {
      id: project.id,
      name: project.name,
      description: project.description,
      color: project.color,
      creatorId: project.creatorId,
      isActive: project.isActive,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
      members: project.members
        .filter((m) => !m.isInvitationPending)
        .map((m) => ({
          userId: m.user.id,
          username: m.user.username,
          email: m.user.email,
          avatar: m.user.avatar,
          role: m.role,
        })),
    };
  }
}
