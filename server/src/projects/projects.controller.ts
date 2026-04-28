import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ProjectsService } from './projects.service';
import {
  CreateProjectDto,
  UpdateProjectDto,
  InviteMemberDto,
  UpdateMemberRoleDto,
  ProjectResponseDto,
  ProjectWithMembersDto,
} from './dto/project.dto';

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  findAll(@Request() req): Promise<ProjectResponseDto[]> {
    return this.projectsService.findByUserId(req.user.userId);
  }

  @Get(':id')
  findOne(
    @Param('id') id: string,
    @Request() req,
  ): Promise<ProjectWithMembersDto> {
    return this.projectsService.findById(+id, req.user.userId);
  }

  @Post()
  create(
    @Body() createProjectDto: CreateProjectDto,
    @Request() req,
  ): Promise<ProjectResponseDto> {
    return this.projectsService.create(createProjectDto, req.user.userId);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateProjectDto: UpdateProjectDto,
    @Request() req,
  ): Promise<ProjectResponseDto> {
    return this.projectsService.update(+id, updateProjectDto, req.user.userId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string, @Request() req): Promise<void> {
    return this.projectsService.delete(+id, req.user.userId);
  }

  @Post(':id/members/invite')
  @HttpCode(HttpStatus.NO_CONTENT)
  inviteMember(
    @Param('id') id: string,
    @Body() inviteMemberDto: InviteMemberDto,
    @Request() req,
  ): Promise<void> {
    return this.projectsService.inviteMember(
      +id,
      inviteMemberDto,
      req.user.userId,
    );
  }

  @Post(':id/members/accept')
  @HttpCode(HttpStatus.NO_CONTENT)
  acceptInvitation(
    @Param('id') id: string,
    @Request() req,
  ): Promise<void> {
    return this.projectsService.acceptInvitation(+id, req.user.userId);
  }

  @Delete(':id/members/:userId')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeMember(
    @Param('id') projectId: string,
    @Param('userId') targetUserId: string,
    @Request() req,
  ): Promise<void> {
    return this.projectsService.removeMember(
      +projectId,
      +targetUserId,
      req.user.userId,
    );
  }

  @Patch(':id/members/role')
  @HttpCode(HttpStatus.NO_CONTENT)
  updateMemberRole(
    @Param('id') projectId: string,
    @Body() updateMemberRoleDto: UpdateMemberRoleDto,
    @Request() req,
  ): Promise<void> {
    return this.projectsService.updateMemberRole(
      +projectId,
      updateMemberRoleDto,
      req.user.userId,
    );
  }
}
