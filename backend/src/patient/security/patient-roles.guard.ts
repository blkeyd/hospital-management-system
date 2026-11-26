import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { BaseRolesGuard } from '../../shared-core/guards/base-roles.guard';
import { Role } from '../../shared-core/enums/role.enum';

@Injectable()
export class PatientRolesGuard extends BaseRolesGuard {
  constructor(jwtService: JwtService) {
    super(jwtService, [Role.PATIENT]);
  }
}

@Injectable()
export class MedicalStaffGuard extends BaseRolesGuard {
  constructor(jwtService: JwtService) {
    super(jwtService, [Role.ADMIN, Role.DOCTOR, Role.RECEPTIONIST]);
  }
}