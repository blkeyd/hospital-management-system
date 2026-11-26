import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { SharedCoreModule } from './shared-core/shared-core.module';
import { AdminModule } from './admin/admin.module';
import { DoctorModule } from './doctor/doctor.module';
import { PatientModule } from './patient/patient.module';
import { ReceptionistModule } from './receptionist/receptionist.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    DatabaseModule,
    SharedCoreModule,
    AdminModule,
    DoctorModule,
    PatientModule,
    ReceptionistModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}