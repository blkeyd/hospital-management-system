import {
  IsDateString, IsEnum, IsOptional, IsString, Matches, MaxLength,
} from 'class-validator';
import { UUID_PATTERN } from '../../shared-core/dto/uuid.validator';
import { AppointmentStatus } from '../../shared-core/enums/appointment-status.enum';

export class CreateAppointmentDto {
  @Matches(UUID_PATTERN, { message: 'patientId must be a valid UUID' })
  patientId: string;

  @Matches(UUID_PATTERN, { message: 'doctorId must be a valid UUID' })
  doctorId: string;

  @IsDateString({}, { message: 'appointmentDate must be a valid date and time' })
  appointmentDate: string;

  @IsOptional()
  @IsString()
  @MaxLength(200, { message: 'Reason cannot exceed 200 characters' })
  reason?: string;
}

export class UpdateAppointmentDto {
  @IsOptional()
  @IsDateString({}, { message: 'appointmentDate must be a valid date and time' })
  appointmentDate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  reason?: string;
}

export class UpdateAppointmentStatusDto {
  @IsEnum(AppointmentStatus, {
    message: 'Status must be pending, confirmed, cancelled or completed',
  })
  status: AppointmentStatus;
}

export class AppointmentQueryDto {
  @IsOptional()
  @Matches(UUID_PATTERN, { message: 'doctorId must be a valid UUID' })
  doctorId?: string;

  @IsOptional()
  @Matches(UUID_PATTERN, { message: 'patientId must be a valid UUID' })
  patientId?: string;

  @IsOptional()
  @IsEnum(AppointmentStatus, { message: 'Invalid status filter' })
  status?: AppointmentStatus;

  @IsOptional()
  @IsDateString({}, { message: 'date must be a valid date, e.g. 2026-11-27' })
  date?: string;
}