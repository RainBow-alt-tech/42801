import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from '../entities/notification.entity';
import { NotificationType } from '../../common/types';
import { NotificationResponseDto } from '../dto/notification.dto';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private notificationsRepository: Repository<Notification>,
  ) {}

  async findByUserId(
    userId: number,
    limit: number = 20,
  ): Promise<NotificationResponseDto[]> {
    const notifications = await this.notificationsRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: limit,
    });

    return notifications.map(this.toResponseDto);
  }

  async getUnreadCount(userId: number): Promise<number> {
    return this.notificationsRepository.count({
      where: { userId, isRead: false },
    });
  }

  async create(
    userId: number,
    type: NotificationType,
    data: Record<string, any>,
  ): Promise<NotificationResponseDto> {
    const notification = this.notificationsRepository.create({
      userId,
      type,
      data,
      isRead: false,
    });

    const savedNotification = await this.notificationsRepository.save(notification);
    return this.toResponseDto(savedNotification);
  }

  async markAsRead(
    notificationId: number,
    userId: number,
  ): Promise<NotificationResponseDto> {
    const notification = await this.notificationsRepository.findOne({
      where: { id: notificationId, userId },
    });

    if (!notification) {
      throw new NotFoundException(`通知 ID ${notificationId} 不存在`);
    }

    notification.isRead = true;
    notification.readAt = new Date();

    const updatedNotification = await this.notificationsRepository.save(notification);
    return this.toResponseDto(updatedNotification);
  }

  async markAllAsRead(userId: number): Promise<void> {
    await this.notificationsRepository.update(
      { userId, isRead: false },
      { isRead: true, readAt: new Date() },
    );
  }

  private toResponseDto(notification: Notification): NotificationResponseDto {
    return {
      id: notification.id,
      userId: notification.userId,
      type: notification.type,
      data: notification.data,
      isRead: notification.isRead,
      readAt: notification.readAt,
      createdAt: notification.createdAt,
    };
  }
}
