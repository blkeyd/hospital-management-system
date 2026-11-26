import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../shared-core/entities/user.entity';
import { Receptionist } from '../entities/receptionist.entity';
import { UpdateReceptionistProfileDto } from '../dto/receptionist-form.dto';

@Injectable()
export class ReceptionistService {
  constructor(
    @InjectRepository(Receptionist) private receptionistRepo: Repository<Receptionist>,
    @InjectRepository(User) private userRepo: Repository<User>,
  ) {}

  async getReceptionists(): Promise<any[]> {
    const receptionists = await this.receptionistRepo.find({
      relations: { user: true },
    });
    return receptionists.map((r) => this.toSafe(r));
  }

  async getReceptionistById(id: string): Promise<any> {
    const receptionist = await this.receptionistRepo.findOne({
      where: { id },
      relations: { user: true },
    });
    if (!receptionist) {
      throw new NotFoundException('Receptionist not found');
    }
    return this.toSafe(receptionist);
  }

  async getMyProfile(userId: string): Promise<any> {
    const receptionist = await this.receptionistRepo.findOne({
      where: { user: { id: userId } },
      relations: { user: true },
    });
    if (!receptionist) {
      throw new NotFoundException('Receptionist profile not found');
    }
    return this.toSafe(receptionist);
  }

  async updateMyProfile(
    userId: string,
    dto: UpdateReceptionistProfileDto,
  ): Promise<any> {
    const user = await this.userRepo.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (dto.name !== undefined) user.name = dto.name;
    if (dto.phone !== undefined) user.phone = dto.phone;
    await this.userRepo.save(user);

    return this.getMyProfile(userId);
  }

  private toSafe(r: any) {
    return {
      id: r.id,
      userId: r.user ? r.user.id : null,
      name: r.user ? r.user.name : 'Unknown',
      email: r.user ? r.user.email : null,
      phone: r.user ? r.user.phone : null,
    };
  }
}