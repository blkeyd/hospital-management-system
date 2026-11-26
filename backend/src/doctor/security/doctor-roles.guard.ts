import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { BaseRolesGuard } from '../../shared-core/guards/base-roles.guard';
import { Role } from '../../shared-core/enums/role.enum';

@Injectable()
export class DoctorRolesGuard extends BaseRolesGuard {
  constructor(jwtService: JwtService) {
    super(jwtService, [Role.DOCTOR]);
  }
}

@Injectable()
export class DoctorOrAdminGuard extends BaseRolesGuard {
  constructor(jwtService: JwtService) {
    super(jwtService, [Role.DOCTOR, Role.ADMIN]);
  }
}