import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { BaseRolesGuard } from '../../shared-core/guards/base-roles.guard';
import { Role } from '../../shared-core/enums/role.enum';

@Injectable()
export class ReceptionistRolesGuard extends BaseRolesGuard {
  constructor(jwtService: JwtService) {
    super(jwtService, [Role.RECEPTIONIST]);
  }
}

@Injectable()
export class AppointmentManagerGuard extends BaseRolesGuard {
  constructor(jwtService: JwtService) {
    super(jwtService, [Role.RECEPTIONIST, Role.ADMIN]);
  }
}

@Injectable()
export class AppointmentViewerGuard extends BaseRolesGuard {
  constructor(jwtService: JwtService) {
    super(jwtService, [Role.ADMIN, Role.DOCTOR, Role.RECEPTIONIST]);
  }
}