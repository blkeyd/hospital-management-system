import {
  Body, Controller, Get, Param, ParseUUIDPipe, Patch, Put, Req,
  UseFilters, UseGuards, UsePipes, ValidationPipe,
} from '@nestjs/common';
import { DoctorService } from '../services/doctor.service';
import { DoctorOrAdminGuard, DoctorRolesGuard } from '../security/doctor-roles.guard';
import { DoctorExceptionFilter } from '../security/doctor-exception.filter';
import { JwtAuthGuard } from '../../shared-core/guards/jwt-auth.guard';
import {
  AssignCoveredDepartmentsDto,
  UpdateAppointmentStatusDto,
  UpdateDoctorProfileDto,
} from '../dto/doctor-form.dto';

@Controller('doctors')
@UseFilters(DoctorExceptionFilter)
@UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))
export class DoctorController {
  constructor(private readonly doctorService: DoctorService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  getDoctors() {
    return this.doctorService.getDoctors();
  }

  @Get('me')
  @UseGuards(DoctorRolesGuard)
  getMyProfile(@Req() req: any) {
    return this.doctorService.getMyProfile(req.user.sub);
  }

  @Put('me')
  @UseGuards(DoctorRolesGuard)
  updateMyProfile(@Req() req: any, @Body() dto: UpdateDoctorProfileDto) {
    return this.doctorService.updateMyProfile(req.user.sub, dto);
  }

  @Get('me/appointments')
  @UseGuards(DoctorRolesGuard)
  getMyAppointments(@Req() req: any) {
    return this.doctorService.getMyAppointments(req.user.sub);
  }

  @Patch('me/appointments/:id')
  @UseGuards(DoctorRolesGuard)
  updateAppointmentStatus(
    @Req() req: any,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAppointmentStatusDto,
  ) {
    return this.doctorService.updateAppointmentStatus(req.user.sub, id, dto);
  }

  @Get('me/patients')
  @UseGuards(DoctorRolesGuard)
  getMyPatients(@Req() req: any) {
    return this.doctorService.getMyPatients(req.user.sub);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  getDoctorById(@Param('id', ParseUUIDPipe) id: string) {
    return this.doctorService.getDoctorById(id);
  }

  @Put(':id/covered-departments')
  @UseGuards(DoctorOrAdminGuard)
  assignCoveredDepartments(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AssignCoveredDepartmentsDto,
    @Req() req: any,
  ) {
    return this.doctorService.assignCoveredDepartments(id, dto, req.user);
  }
}