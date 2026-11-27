import {
  IsArray, IsEnum, IsInt, IsOptional, IsString, Length, Matches, Max, MaxLength, Min,
} from 'class-validator';
import { UUID_PATTERN } from '../../shared-core/dto/uuid.validator';
import { AppointmentStatus } from '../../shared-core/enums/appointment-status.enum';

export class UpdateDoctorProfileDto {
  @IsOptional()
  @IsString()
  @Length(2, 100, { message: 'Specialization must be 2 to 100 characters' })
  specialization?: string;

  @IsOptional()
  @IsInt({ message: 'Experience must be a whole number' })
  @Min(0, { message: 'Experience cannot be negative' })
  @Max(70, { message: 'Experience cannot exceed 70 years' })
  experience?: number;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  availableTime?: string;
}

export class AssignCoveredDepartmentsDto {
  @IsArray({ message: 'departmentIds must be an array' })
  @Matches(UUID_PATTERN, { each: true, message: 'Each departmentId must be a valid UUID' })
  departmentIds: string[];
}

export class UpdateAppointmentStatusDto {
  @IsEnum(AppointmentStatus, {
    message: 'Status must be pending, confirmed, cancelled or completed',
  })
  status: AppointmentStatus;
}