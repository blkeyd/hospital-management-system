import {
  Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Put, Query,
  UseFilters, UseGuards, UsePipes, ValidationPipe,
} from '@nestjs/common';
import { AppointmentService } from '../services/appointment.service';
import {
  AppointmentManagerGuard, AppointmentViewerGuard,
} from '../security/receptionist-roles.guard';
import { ReceptionistExceptionFilter } from '../security/receptionist-exception.filter';
import {
  AppointmentQueryDto,
  CreateAppointmentDto,
  UpdateAppointmentDto,
  UpdateAppointmentStatusDto,
} from '../dto/appointment-form.dto';

@Controller('appointments')
@UseFilters(ReceptionistExceptionFilter)
@UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))
export class AppointmentController {
  constructor(private readonly appointmentService: AppointmentService) {}

  @Post()
  @UseGuards(AppointmentManagerGuard)
  createAppointment(@Body() dto: CreateAppointmentDto) {
    return this.appointmentService.createAppointment(dto);
  }

  @Get()
  @UseGuards(AppointmentViewerGuard)
  getAppointments(@Query() query: AppointmentQueryDto) {
    return this.appointmentService.getAppointments(query);
  }

  @Get('today')
  @UseGuards(AppointmentViewerGuard)
  getTodaysAppointments() {
    return this.appointmentService.getTodaysAppointments();
  }

  @Get(':id')
  @UseGuards(AppointmentViewerGuard)
  getAppointmentById(@Param('id', ParseUUIDPipe) id: string) {
    return this.appointmentService.getAppointmentById(id);
  }

  @Put(':id')
  @UseGuards(AppointmentManagerGuard)
  updateAppointment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAppointmentDto,
  ) {
    return this.appointmentService.updateAppointment(id, dto);
  }

  @Patch(':id/status')
  @UseGuards(AppointmentManagerGuard)
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAppointmentStatusDto,
  ) {
    return this.appointmentService.updateStatus(id, dto);
  }

  @Delete(':id')
  @UseGuards(AppointmentManagerGuard)
  deleteAppointment(@Param('id', ParseUUIDPipe) id: string) {
    return this.appointmentService.deleteAppointment(id);
  }
}