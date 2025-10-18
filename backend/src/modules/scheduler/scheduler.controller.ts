import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { SchedulerService } from './scheduler.service';
import { CreateScheduleDto } from '../../dtos/scheduler/create-schedule.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('scheduler')
@UseGuards(JwtAuthGuard)
export class SchedulerController {
  constructor(private readonly schedulerService: SchedulerService) {}

  @Post()
  async createSchedule(@Body() createScheduleDto: CreateScheduleDto, @Request() req) {
    return this.schedulerService.createSchedule(createScheduleDto, req.user.id);
  }

  @Get()
  async getAllSchedules(
    @Request() req,
    @Query('skip') skip?: number,
    @Query('take') take?: number,
  ) {
    return this.schedulerService.getAllSchedules(req.user.id, skip, take);
  }

  @Get(':id')
  async getScheduleById(@Param('id') id: string) {
    return this.schedulerService.getScheduleById(id);
  }

  @Delete(':id')
  async deleteSchedule(@Param('id') id: string) {
    return this.schedulerService.deleteSchedule(id);
  }
}