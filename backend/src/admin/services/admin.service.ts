import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as nodemailer from 'nodemailer';
import Pusher from 'pusher';
import { User } from '../../shared-core/entities/user.entity';
import { Role } from '../../shared-core/enums/role.enum';
import { Admin } from '../entities/admin.entity';
import { Permission } from '../entities/permission.entity';
import { UserStatus } from '../../shared-core/entities/user-status.entity';
import { AdminLoginDto, AssignPermissionsDto, CreatePermissionDto, CreateUserDto, ResetPasswordDto, UpdateStatusDto, UpdateUserDto } from '../dto/admin-form.dto';
import { Doctor } from '../../doctor/entities/doctor.entity';
import { Patient } from '../../patient/entities/patient.entity';
import { Receptionist } from '../../receptionist/entities/receptionist.entity';

@Injectable()
export class AdminService {
  private transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  });

  private pusher = new Pusher({
    appId: process.env.PUSHER_APP_ID as string,
    key: process.env.PUSHER_KEY as string,
    secret: process.env.PUSHER_SECRET as string,
    cluster: process.env.PUSHER_CLUSTER as string,
    useTLS: true,
  });

  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(Admin) private adminRepo: Repository<Admin>,
    @InjectRepository(Permission) private permRepo: Repository<Permission>,
    @InjectRepository(UserStatus) private statusRepo: Repository<UserStatus>,
    @InjectRepository(Doctor) private doctorRepo: Repository<Doctor>,
    @InjectRepository(Patient) private patientRepo: Repository<Patient>,
    @InjectRepository(Receptionist) private receptionistRepo: Repository<Receptionist>,
    private jwtService: JwtService,
  ) {}



  async login(dto: AdminLoginDto) {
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

    if (user.role !== Role.ADMIN) {
      throw new UnauthorizedException('This login is for admins only');
    }

    const status = await this.statusRepo.findOne({
      where: { user: { id: user.id } },
      relations: { user: true },
    });
    if (status && !status.isActive) {
      throw new UnauthorizedException('This account has been deactivated');
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    const { password, ...safeUser } = user;
    return { accessToken, user: safeUser };
  }



  async createUser(dto: CreateUserDto): Promise<User> {
    const existing = await this.userRepo.findOneBy({ email: dto.email });
    if (existing) {
      throw new ConflictException('A user with this email already exists');
    }

    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(dto.password, salt);

    const user = this.userRepo.create({ ...dto, password: hashedPassword });
    const saved = await this.userRepo.save(user);

    await this.statusRepo.save(this.statusRepo.create({ user: saved, isActive: true }));

    if (saved.role === Role.ADMIN) {
      await this.adminRepo.save(this.adminRepo.create({ user: saved }));
    } else if (saved.role === Role.DOCTOR) {
      await this.doctorRepo.save(
        this.doctorRepo.create({ user: saved, specialization: 'General', experience: 0 }),
      );
    } else if (saved.role === Role.PATIENT) {
      await this.patientRepo.save(this.patientRepo.create({ user: saved }));
    } else if (saved.role === Role.RECEPTIONIST) {
      await this.receptionistRepo.save(this.receptionistRepo.create({ user: saved }));
    }

    await this.sendEmail(
      saved.email,
      'Your HMS account has been created',
      `<h2>Welcome to the Hospital Management System</h2>
       <p>Hello ${saved.name},</p>
       <p>An administrator has created an account for you.</p>
       <p><b>Email:</b> ${saved.email}<br><b>Role:</b> ${saved.role}</p>`,
    );

    await this.notify(`New ${saved.role} account created: ${saved.name}`, 'success');

    const { password, ...result } = saved;
    return result as User;
  }

  async getUsers(): Promise<any[]> {
    const users = await this.userRepo.find({ order: { createdAt: 'DESC' } });

    const result: any[] = [];
    for (const user of users) {
      const status = await this.statusRepo.findOne({
        where: { user: { id: user.id } },
      });
      result.push({ ...user, isActive: status ? status.isActive : true });
    }
    return result;
  }

  async getUserById(id: string): Promise<any> {
    const user = await this.userRepo.findOneBy({ id });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const status = await this.statusRepo.findOne({ where: { user: { id: user.id } } });
    return { ...user, isActive: status ? status.isActive : true };
  }

  async updateUser(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.userRepo.findOneBy({ id });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (dto.email && dto.email !== user.email) {
      const taken = await this.userRepo.findOneBy({ email: dto.email });
      if (taken) {
        throw new ConflictException('A user with this email already exists');
      }
    }

    Object.assign(user, dto);
    return this.userRepo.save(user);
  }

  async updateUserStatus(id: string, dto: UpdateStatusDto) {
    const user = await this.userRepo.findOneBy({ id });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    let status = await this.statusRepo.findOne({ where: { user: { id: user.id } } });
    if (!status) {
      status = this.statusRepo.create({ user, isActive: dto.isActive });
    } else {
      status.isActive = dto.isActive;
    }
    await this.statusRepo.save(status);

    await this.sendEmail(
      user.email,
      dto.isActive ? 'Your HMS account is active' : 'Your HMS account has been deactivated',
      `<p>Hello ${user.name},</p>
       <p>Your account has been ${dto.isActive ? 'activated' : 'deactivated'} by an administrator.</p>`,
    );

    await this.notify(
      `${user.name} was ${dto.isActive ? 'activated' : 'deactivated'}`,
      dto.isActive ? 'success' : 'warning',
    );

    return { ...user, isActive: dto.isActive };
  }

  async deleteUser(id: string) {
    const user = await this.userRepo.findOneBy({ id });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    await this.userRepo.remove(user);

    await this.notify(`User deleted: ${user.name}`, 'error');

    return { message: 'User deleted successfully' };
  }

    async resetPassword(id: string, dto: ResetPasswordDto) {
    const user = await this.userRepo.findOneBy({ id });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const hashed = await bcrypt.hash(dto.password, 10);
    await this.userRepo.update(id, { password: hashed });

    await this.sendEmail(
      user.email,
      'Your HMS password was reset',
      `<p>Hello ${user.name},</p>
       <p>An administrator reset your password.</p>
       <p><b>New password:</b> ${dto.password}</p>`,
    );

    await this.notify(`Password reset for ${user.name}`, 'warning');

    return { message: 'Password reset for ' + user.email };
  }



  async createPermission(dto: CreatePermissionDto): Promise<Permission> {
    const existing = await this.permRepo.findOneBy({ name: dto.name });
    if (existing) {
      throw new ConflictException('This permission already exists');
    }

    const saved = await this.permRepo.save(this.permRepo.create(dto));
    await this.notify(`New permission created: ${saved.name}`, 'info');
    return saved;
  }

  async getPermissions(): Promise<Permission[]> {
    return this.permRepo.find({ order: { name: 'ASC' } });
  }

  async assignPermissions(userId: string, dto: AssignPermissionsDto) {
    const user = await this.userRepo.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const permissions = await this.permRepo.find({
      where: { id: In(dto.permissionIds) },
      relations: { users: true },
    });

    if (permissions.length !== dto.permissionIds.length) {
      throw new NotFoundException('One or more permissions were not found');
    }

    const all = await this.permRepo.find({ relations: { users: true } });
    for (const perm of all) {
      perm.users = perm.users.filter((u) => u.id !== userId);
      if (dto.permissionIds.includes(perm.id)) {
        perm.users.push(user);
      }
      await this.permRepo.save(perm);
    }

    await this.notify(`Permissions updated for ${user.name}`, 'info');

    return { message: 'Permissions assigned successfully', permissions };
  }

  async getUserPermissions(userId: string): Promise<Permission[]> {
    const user = await this.userRepo.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const all = await this.permRepo.find({ relations: { users: true } });
    return all.filter((perm) => perm.users.some((u) => u.id === userId));
  }



  private async sendEmail(to: string, subject: string, html: string) {
    try {
      await this.transporter.sendMail({
        from: process.env.MAIL_FROM,
        to,
        subject,
        html,
      });
      console.log('Email sent to ' + to);
    } catch (err) {
      console.log('Email failed: ' + err.message);
    }
  }



  private async notify(message: string, type: string) {
    try {
      await this.pusher.trigger('admin-channel', 'admin-event', {
        message,
        type,
        time: new Date().toISOString(),
      });
      console.log('Notification sent: ' + message);
    } catch (err) {
      console.log('Notification failed: ' + err.message);
    }
  }
}
