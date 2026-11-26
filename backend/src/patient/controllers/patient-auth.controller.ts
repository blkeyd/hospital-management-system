import {
  Body, Controller, HttpCode, HttpStatus, Post,
  UseFilters, UsePipes, ValidationPipe,
} from '@nestjs/common';
import { PatientAuthService } from '../services/patient-auth.service';
import { PatientExceptionFilter } from '../security/patient-exception.filter';
import { PatientRegisterDto } from '../dto/patient-auth.dto';
import { LoginDto } from '../../shared-core/dto/auth.dto';

@Controller('patient/auth')
@UseFilters(PatientExceptionFilter)
@UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))
export class PatientAuthController {
  constructor(private readonly patientAuthService: PatientAuthService) {}

  @Post('register')
  register(@Body() dto: PatientRegisterDto) {
    return this.patientAuthService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto) {
    return this.patientAuthService.login(dto);
  }
}