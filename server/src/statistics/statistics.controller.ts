import { Controller, Get, Param, Request } from '@nestjs/common';
import { StatisticsService, ProjectStatistics, UserStatistics } from './statistics.service';

@Controller('statistics')
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Get('user')
  getUserStatistics(@Request() req): Promise<UserStatistics> {
    return this.statisticsService.getUserStatistics(req.user.userId);
  }

  @Get('projects/:projectId')
  getProjectStatistics(
    @Param('projectId') projectId: string,
    @Request() req,
  ): Promise<ProjectStatistics> {
    return this.statisticsService.getProjectStatistics(+projectId, req.user.userId);
  }
}
