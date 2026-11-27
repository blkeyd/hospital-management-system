import { IsNotEmpty, IsOptional, IsString, Length, Matches } from 'class-validator';
import { UUID_PATTERN } from '../../shared-core/dto/uuid.validator';

export class CreateMedicalRecordDto {
  @Matches(UUID_PATTERN, { message: 'patientId must be a valid UUID' })
  patientId: string;

  @IsString()
  @IsNotEmpty({ message: 'Diagnosis is required' })
  @Length(3, 200, { message: 'Diagnosis must be 3 to 200 characters' })
  diagnosis: string;

  @IsOptional()
  @IsString()
  prescription?: string;

  @IsOptional()
  @IsString()
  report?: string;
}

export class UpdateMedicalRecordDto {
  @IsOptional()
  @IsString()
  @Length(3, 200)
  diagnosis?: string;

  @IsOptional()
  @IsString()
  prescription?: string;

  @IsOptional()
  @IsString()
  report?: string;
}