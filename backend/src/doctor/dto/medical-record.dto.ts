import { IsNotEmpty, IsOptional, IsString, IsUUID, Length } from 'class-validator';

export class CreateMedicalRecordDto {
  @IsUUID('4', { message: 'patientId must be a valid UUID' })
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