import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsInt,
} from 'class-validator';
import { ProjectRole } from '../../common/types';

export class CreateProjectDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  color?: string;
}

export class UpdateProjectDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  color?: string;
}

export class InviteMemberDto {
  @IsString()
  @IsNotEmpty()
  email: string;

  @IsEnum(ProjectRole)
  @IsOptional()
  role?: ProjectRole;
}

export class UpdateMemberRoleDto {
  @IsInt()
  userId: number;

  @IsEnum(ProjectRole)
  role: ProjectRole;
}

export class ProjectResponseDto {
  id: number;
  name: string;
  description: string;
  color: string;
  creatorId: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class ProjectWithMembersDto extends ProjectResponseDto {
  members: Array<{
    userId: number;
    username: string;
    email: string;
    avatar: string;
    role: ProjectRole;
  }>;
}
