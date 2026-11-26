import { IsOptional, IsString, Length } from 'class-validator';

export class UpdateReceptionistProfileDto {
  @IsOptional()
  @IsString()
  @Length(3, 100, { message: 'Name must be 3 to 100 characters' })
  name?: string;

  @IsOptional()
  @IsString()
  @Length(6, 20, { message: 'Phone must be 6 to 20 characters' })
  phone?: string;
}