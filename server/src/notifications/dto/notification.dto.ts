import { IsEnum, IsOptional, IsInt } from 'class-validator';
import { NotificationType } from '../../common/types';

export class NotificationResponseDto {
  id: number;
  userId: number;
  type: NotificationType;
  data: Record<string, any>;
  isRead: boolean;
  readAt: Date;
  createdAt: Date;
}

export class MarkAsReadDto {
  @IsInt()
  @IsOptional()
  notificationId?: number;
}
