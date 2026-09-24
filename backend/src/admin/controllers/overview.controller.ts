import { Controller, Get, UseFilters, UseGuards } from '@nestjs/common';
import { OverviewService } from '../services/overview.service';
import { AdminRolesGuard } from '../security/admin-roles.guard';
import { AdminExceptionFilter } from '../security/admin-exception.filter';

@Controller('admin/overview')
@UseFilters(AdminExceptionFilter)
@UseGuards(AdminRolesGuard)
export class OverviewController {
  constructor(private readonly overviewService: OverviewService) {}

  @Get('appointments-today')
  getTodaysAppointments() {
    return this.overviewService.getTodaysAppointments();
  }

  @Get('doctors-on-duty')
  getDoctorsOnDuty() {
    return this.overviewService.getDoctorsOnDuty();
  }
}