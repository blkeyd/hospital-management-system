import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { BaseRolesGuard } from './base-roles.guard';

@Injectable()
export class JwtAuthGuard extends BaseRolesGuard {
  constructor(jwtService: JwtService) {
    super(jwtService, []);
  }
}