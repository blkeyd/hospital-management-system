import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '../../shared-core/entities/user.entity';
import { UserStatus } from '../../shared-core/entities/user-status.entity';
import { Role } from '../../shared-core/enums/role.enum';
import { AuthService } from '../../shared-core/services/auth.service';
import { LoginDto } from '../../shared-core/dto/auth.dto';
import { Patient } from '../entities/patient.entity';
import { PatientRegisterDto } from '../dto/patient-auth.dto';

@Injectable()
export class PatientAuthService {
  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(Patient) private patientRepo: Repository<Patient>,
    @InjectRepository(UserStatus) private statusRepo: Repository<UserStatus>,
    private jwtService: JwtService,
    private authService: AuthService,
  ) {}

  async register(dto: PatientRegisterDto) {
    const existing = await this.userRepo.findOneBy({ email: dto.email });
    if (existing) {
      throw new ConflictException('A user with this email already exists');
    }

    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(dto.password, salt);

    const user = this.userRepo.create({
      name: dto.name,
      email: dto.email,
      phone: dto.phone,
      password: hashedPassword,
      role: Role.PATIENT,
    });
    const savedUser = await this.userRepo.save(user);

    await this.statusRepo.save(
      this.statusRepo.create({ user: savedUser, isActive: true }),
    );

    const patient = this.patientRepo.create({
      user: savedUser,
      dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : undefined,
      gender: dto.gender,
      bloodGroup: dto.bloodGroup,
      address: dto.address,
    });
    await this.patientRepo.save(patient);

    const accessToken = await this.jwtService.signAsync({
      sub: savedUser.id,
      email: savedUser.email,
      role: savedUser.role,
    });

    const { password, ...safeUser } = savedUser;
    return { accessToken, user: safeUser };
  }

  async login(dto: LoginDto) {
    const result = await this.authService.login(dto);

    if (result.user.role !== Role.PATIENT) {
      throw new UnauthorizedException('This login is for patients only');
    }

    return result;
  }
}