import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SharedCoreModule } from '../shared-core/shared-core.module';
import { Doctor } from './entities/doctor.entity';
import { MedicalRecord } from './entities/medical-record.entity';
import { Appointment } from '../receptionist/entities/appointment.entity';
import { Department } from '../admin/entities/department.entity';
import { Patient } from '../patient/entities/patient.entity';
import { DoctorController } from './controllers/doctor.controller';
import { MedicalRecordController } from './controllers/medical-record.controller';
import { DoctorService } from './services/doctor.service';
import { MedicalRecordService } from './services/medical-record.service';
import { DoctorOrAdminGuard, DoctorRolesGuard } from './security/doctor-roles.guard';

@Module({
  imports: [
    SharedCoreModule,
    TypeOrmModule.forFeature([Doctor, MedicalRecord, Appointment, Department, Patient]),
  ],
  controllers: [DoctorController, MedicalRecordController],
  providers: [DoctorService, MedicalRecordService, DoctorRolesGuard, DoctorOrAdminGuard],
  exports: [TypeOrmModule],
})
export class DoctorModule {}