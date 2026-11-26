import {
  IsDateString, IsEmail, IsIn, IsNotEmpty, IsOptional, IsString, Length, MaxLength, MinLength,
} from 'class-validator';

export class PatientRegisterDto {
  @IsString()
  @IsNotEmpty({ message: 'Name is required' })
  @Length(3, 100, { message: 'Name must be 3 to 100 characters' })
  name: string;

  @IsEmail({}, { message: 'A valid email is required' })
  email: string;

  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters' })
  password: string;

  @IsOptional()
  @IsString()
  @Length(6, 20, { message: 'Phone must be 6 to 20 characters' })
  phone?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Date of birth must be a valid date, e.g. 1995-04-18' })
  dateOfBirth?: string;

  @IsOptional()
  @IsIn(['male', 'female', 'other'], { message: 'Gender must be male, female or other' })
  gender?: string;

  @IsOptional()
  @IsIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], {
    message: 'Blood group must be a valid type such as O+',
  })
  bloodGroup?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  address?: string;
}