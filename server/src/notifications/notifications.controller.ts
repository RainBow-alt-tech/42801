import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Request,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { NotificationResponseDto } from '../dto/notification.dto';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  findAll(
    @Request() req,
    @Query('limit') limit?: number,
  ): Promise<NotificationResponseDto[]> {
    return this.notificationsService.findByUserId(req.user.userId, limit || 20);
  }

  @Get('unread-count')
  getUnreadCount(@Request() req): Promise<number> {
    return this.notificationsService.getUnreadCount(req.user.userId);
  }

  @Patch(':id/read')
  markAsRead(
    @Param('id') id: string,
    @Request() req,
  ): Promise<NotificationResponseDto> {
    return this.notificationsService.markAsRead(+id, req.user.userId);
  }

  @Post('read-all')
  @HttpCode(HttpStatus.NO_CONTENT)
  markAllAsRead(@Request() req): Promise<void> {
    return this.notificationsService.markAllAsRead(req.user.userId);
  }
}
