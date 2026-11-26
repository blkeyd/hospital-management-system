import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SharedCoreModule } from '../shared-core/shared-core.module';
import { Patient } from './entities/patient.entity';
import { User } from '../shared-core/entities/user.entity';
import { UserStatus } from '../shared-core/entities/user-status.entity';
import { Appointment } from '../receptionist/entities/appointment.entity';
import { MedicalRecord } from '../doctor/entities/medical-record.entity';
import { PatientController } from './controllers/patient.controller';
import { PatientAuthController } from './controllers/patient-auth.controller';
import { PatientService } from './services/patient.service';
import { PatientAuthService } from './services/patient-auth.service';
import { MedicalStaffGuard, PatientRolesGuard } from './security/patient-roles.guard';

@Module({
  imports: [
    SharedCoreModule,
    TypeOrmModule.forFeature([Patient, User, UserStatus, Appointment, MedicalRecord]),
  ],
  controllers: [PatientController, PatientAuthController],
  providers: [PatientService, PatientAuthService, PatientRolesGuard, MedicalStaffGuard],
  exports: [TypeOrmModule],
})
export class PatientModule {}