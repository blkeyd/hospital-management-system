import { IsArray, IsBoolean, IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, Length, Matches, MinLength } from 'class-validator';
import { Role } from '../../shared-core/enums/role.enum';
import { UUID_PATTERN } from '../../shared-core/dto/uuid.validator';

export class AdminLoginDto {
  @IsEmail({}, { message: 'A valid email is required' })
  email: string;

  @IsNotEmpty({ message: 'Password is required' })
  @MinLength(6, { message: 'Password must be at least 6 characters' })
  password: string;
}

export class CreateUserDto {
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

  @IsEnum(Role, { message: 'Role must be admin, doctor, patient or receptionist' })
  role: Role;
}

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @Length(3, 100)
  name?: string;

  @IsOptional()
  @IsEmail({}, { message: 'A valid email is required' })
  email?: string;

  @IsOptional()
  @IsString()
  @Length(6, 20)
  phone?: string;
}

export class UpdateStatusDto {
  @IsBoolean({ message: 'isActive must be true or false' })
  isActive: boolean;
}

export class ResetPasswordDto {
  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters' })
  password: string;
}

export class CreatePermissionDto {
  @IsString()
  @IsNotEmpty({ message: 'Permission name is required' })
  name: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class AssignPermissionsDto {
  @IsArray({ message: 'permissionIds must be an array' })
  @Matches(UUID_PATTERN, { each: true, message: 'Each permissionId must be a valid UUID' })
  permissionIds: string[];
}