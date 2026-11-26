import {
  Body, Controller, Get, Param, ParseUUIDPipe, Put, Req,
  UseFilters, UseGuards, UsePipes, ValidationPipe,
} from '@nestjs/common';
import { PatientService } from '../services/patient.service';
import { MedicalStaffGuard, PatientRolesGuard } from '../security/patient-roles.guard';
import { PatientExceptionFilter } from '../security/patient-exception.filter';
import { UpdatePatientProfileDto } from '../dto/patient-form.dto';

@Controller('patients')
@UseFilters(PatientExceptionFilter)
@UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))
export class PatientController {
  constructor(private readonly patientService: PatientService) {}

  @Get()
  @UseGuards(MedicalStaffGuard)
  getPatients() {
    return this.patientService.getPatients();
  }

  @Get('me')
  @UseGuards(PatientRolesGuard)
  getMyProfile(@Req() req: any) {
    return this.patientService.getMyProfile(req.user.sub);
  }

  @Put('me')
  @UseGuards(PatientRolesGuard)
  updateMyProfile(@Req() req: any, @Body() dto: UpdatePatientProfileDto) {
    return this.patientService.updateMyProfile(req.user.sub, dto);
  }

  @Get('me/appointments')
  @UseGuards(PatientRolesGuard)
  getMyAppointments(@Req() req: any) {
    return this.patientService.getMyAppointments(req.user.sub);
  }

  @Get('me/records')
  @UseGuards(PatientRolesGuard)
  getMyRecords(@Req() req: any) {
    return this.patientService.getMyRecords(req.user.sub);
  }

  @Get(':id')
  @UseGuards(MedicalStaffGuard)
  getPatientById(@Param('id', ParseUUIDPipe) id: string) {
    return this.patientService.getPatientById(id);
  }

  @Get(':id/records')
  @UseGuards(MedicalStaffGuard)
  getPatientRecords(@Param('id', ParseUUIDPipe) id: string) {
    return this.patientService.getPatientRecords(id);
  }
}