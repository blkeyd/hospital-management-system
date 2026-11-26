import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Admin } from './entities/admin.entity';
import { Department } from './entities/department.entity';
import { Permission } from './entities/permission.entity';
import { UserStatus } from '../shared-core/entities/user-status.entity';
import { Patient } from '../patient/entities/patient.entity';
import { Receptionist } from '../receptionist/entities/receptionist.entity';
import { User } from '../shared-core/entities/user.entity';
import { Doctor } from '../doctor/entities/doctor.entity';
import { Appointment } from '../receptionist/entities/appointment.entity';
import { AdminController } from './controllers/admin.controller';
import { DepartmentController } from './controllers/department.controller';
import { OverviewController } from './controllers/overview.controller';
import { PublicController } from './controllers/public.controller';
import { AdminService } from './services/admin.service';
import { DepartmentService } from './services/department.service';
import { OverviewService } from './services/overview.service';
import { AdminRolesGuard } from './security/admin-roles.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Admin,
      Department,
      Permission,
      UserStatus,
      User,
      Doctor,
      Appointment,
      Patient,
      Receptionist,
    ]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: configService.get<string>('JWT_EXPIRES') as any },
      }),
    }),
  ],
  controllers: [
    AdminController,
    DepartmentController,
    OverviewController,
    PublicController,
  ],
  providers: [AdminService, DepartmentService, OverviewService, AdminRolesGuard],
  exports: [TypeOrmModule],
})
export class AdminModule {}