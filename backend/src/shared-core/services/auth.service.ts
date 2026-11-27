import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '../entities/user.entity';
import { UserStatus } from '../entities/user-status.entity';
import { LoginDto } from '../dto/auth.dto';
import { UpdateMeDto } from '../dto/update-me.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(UserStatus) private statusRepo: Repository<UserStatus>,
    private jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.userRepo
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.email = :email', { email: dto.email })
      .getOne();

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(dto.password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid email or password');
    }

    await this.assertActive(user.id);

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    const { password, ...safeUser } = user;
    return { accessToken, user: safeUser };
  }

  async getProfile(userId: string) {
    const user = await this.userRepo.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const status = await this.statusRepo.findOne({
      where: { user: { id: userId } },
    });

    return { ...user, isActive: status ? status.isActive : true };
  }

  async assertActive(userId: string) {
    const status = await this.statusRepo.findOne({
      where: { user: { id: userId } },
    });
    if (status && !status.isActive) {
      throw new UnauthorizedException('This account has been deactivated');
    }
  }

    async getMe(userId: string) {
    const user = await this.userRepo.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async updateMe(userId: string, dto: UpdateMeDto) {
    const user = await this.userRepo.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    await this.userRepo.update(userId, dto);
    return this.getMe(userId);
  }
}