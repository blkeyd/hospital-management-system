import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Department } from '../entities/department.entity';
import { Doctor } from '../../doctor/entities/doctor.entity';
import { CreateDepartmentDto, UpdateDepartmentDto } from '../dto/department.dto';

@Injectable()
export class DepartmentService {
  constructor(
    @InjectRepository(Department) private deptRepo: Repository<Department>,
    @InjectRepository(Doctor) private doctorRepo: Repository<Doctor>,
  ) {}

  async createDepartment(dto: CreateDepartmentDto): Promise<Department> {
    const existing = await this.deptRepo.findOneBy({ name: dto.name });
    if (existing) {
      throw new ConflictException('This department already exists');
    }
    return this.deptRepo.save(this.deptRepo.create(dto));
  }

  async getDepartments(): Promise<Department[]> {
    return this.deptRepo.find({ order: { name: 'ASC' } });
  }

  async getDepartmentById(id: string): Promise<Department> {
    const department = await this.deptRepo.findOne({
      where: { id },
      relations: { doctors: { user: true } },
    });
    if (!department) {
      throw new NotFoundException('Department not found');
    }
    return department;
  }

  async getPublicDepartmentById(id: string): Promise<any> {
    const department = await this.deptRepo.findOne({
      where: { id },
      relations: { doctors: { user: true } },
    });
    if (!department) {
      throw new NotFoundException('Department not found');
    }

    return {
      id: department.id,
      name: department.name,
      description: department.description,
      doctors: department.doctors.map((doc: any) => ({
        id: doc.id,
        name: doc.user ? doc.user.name : 'Unknown',
        specialization: doc.specialization,
        experience: doc.experience,
        availableTime: doc.availableTime,
      })),
    };
  }

  async updateDepartment(id: string, dto: UpdateDepartmentDto): Promise<Department> {
    const department = await this.deptRepo.findOneBy({ id });
    if (!department) {
      throw new NotFoundException('Department not found');
    }

    if (dto.name && dto.name !== department.name) {
      const taken = await this.deptRepo.findOneBy({ name: dto.name });
      if (taken) {
        throw new ConflictException('This department name is already in use');
      }
    }

    Object.assign(department, dto);
    return this.deptRepo.save(department);
  }

  async deleteDepartment(id: string) {
    const department = await this.deptRepo.findOneBy({ id });
    if (!department) {
      throw new NotFoundException('Department not found');
    }
    await this.deptRepo.remove(department);
    return { message: 'Department deleted successfully' };
  }

  async assignDoctorToDepartment(doctorId: string, departmentId: string): Promise<Doctor> {
    const doctor = await this.doctorRepo.findOneBy({ id: doctorId });
    if (!doctor) {
      throw new NotFoundException('Doctor not found');
    }

    const department = await this.deptRepo.findOneBy({ id: departmentId });
    if (!department) {
      throw new NotFoundException('Department not found');
    }

    doctor.department = department;
    return this.doctorRepo.save(doctor);
  }
}