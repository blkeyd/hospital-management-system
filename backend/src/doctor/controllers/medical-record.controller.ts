import {
  Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Put, Req,
  UseFilters, UseGuards, UsePipes, ValidationPipe,
} from '@nestjs/common';
import { MedicalRecordService } from '../services/medical-record.service';
import { DoctorRolesGuard } from '../security/doctor-roles.guard';
import { DoctorExceptionFilter } from '../security/doctor-exception.filter';
import { CreateMedicalRecordDto, UpdateMedicalRecordDto } from '../dto/medical-record.dto';

@Controller('medical-records')
@UseFilters(DoctorExceptionFilter)
@UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))
@UseGuards(DoctorRolesGuard)
export class MedicalRecordController {
  constructor(private readonly recordService: MedicalRecordService) {}

  @Post()
  createRecord(@Req() req: any, @Body() dto: CreateMedicalRecordDto) {
    return this.recordService.createRecord(req.user.sub, dto);
  }

  @Get()
  getMyRecords(@Req() req: any) {
    return this.recordService.getMyRecords(req.user.sub);
  }

  @Get('patient/:patientId')
  getRecordsForPatient(@Param('patientId', ParseUUIDPipe) patientId: string) {
    return this.recordService.getRecordsForPatient(patientId);
  }

  @Get(':id')
  getRecordById(@Param('id', ParseUUIDPipe) id: string) {
    return this.recordService.getRecordById(id);
  }

  @Put(':id')
  updateRecord(
    @Req() req: any,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateMedicalRecordDto,
  ) {
    return this.recordService.updateRecord(req.user.sub, id, dto);
  }

  @Delete(':id')
  deleteRecord(@Req() req: any, @Param('id', ParseUUIDPipe) id: string) {
    return this.recordService.deleteRecord(req.user.sub, id);
  }
}