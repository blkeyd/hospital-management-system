import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SharedCoreModule } from '../shared-core/shared-core.module';
import { Receptionist } from './entities/receptionist.entity';
import { Appointment } from './entities/appointment.entity';
import { User } from '../shared-core/entities/user.entity';
import { Patient } from '../patient/entities/patient.entity';
import { Doctor } from '../doctor/entities/doctor.entity';
import { ReceptionistController } from './controllers/receptionist.controller';
import { AppointmentController } from './controllers/appointment.controller';
import { ReceptionistService } from './services/receptionist.service';
import { AppointmentService } from './services/appointment.service';
import {
  AppointmentManagerGuard,
  AppointmentViewerGuard,
  ReceptionistRolesGuard,
} from './security/receptionist-roles.guard';

@Module({
  imports: [
    SharedCoreModule,
    TypeOrmModule.forFeature([Receptionist, Appointment, User, Patient, Doctor]),
  ],
  controllers: [ReceptionistController, AppointmentController],
  providers: [
    ReceptionistService,
    AppointmentService,
    ReceptionistRolesGuard,
    AppointmentManagerGuard,
    AppointmentViewerGuard,
  ],
  exports: [TypeOrmModule],
})
export class ReceptionistModule {}