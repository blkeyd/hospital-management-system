import {
  CanActivate, ExecutionContext, ForbiddenException, UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Role } from '../enums/role.enum';

export class BaseRolesGuard implements CanActivate {
  constructor(
    protected readonly jwtService: JwtService,
    protected readonly allowedRoles: Role[],
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    const authHeader = request.headers.authorization;
    if (!authHeader) {
      throw new UnauthorizedException('Access token is missing');
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      throw new UnauthorizedException('Access token is missing');
    }

    let payload;
    try {
      payload = await this.jwtService.verifyAsync(token);
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }

    if (this.allowedRoles.length > 0 && !this.allowedRoles.includes(payload.role)) {
      throw new ForbiddenException('You do not have access to this resource');
    }

    request.user = payload;
    return true;
  }
}