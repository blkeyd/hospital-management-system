import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MedicalRecord } from '../entities/medical-record.entity';
import { Doctor } from '../entities/doctor.entity';
import { Patient } from '../../patient/entities/patient.entity';
import { CreateMedicalRecordDto, UpdateMedicalRecordDto } from '../dto/medical-record.dto';

@Injectable()
export class MedicalRecordService {
  constructor(
    @InjectRepository(MedicalRecord) private recordRepo: Repository<MedicalRecord>,
    @InjectRepository(Doctor) private doctorRepo: Repository<Doctor>,
    @InjectRepository(Patient) private patientRepo: Repository<Patient>,
  ) {}

  async createRecord(userId: string, dto: CreateMedicalRecordDto) {
    const doctor = await this.findDoctorByUser(userId);

    const patient = await this.patientRepo.findOneBy({ id: dto.patientId });
    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    const record = this.recordRepo.create({
      doctor,
      patient,
      diagnosis: dto.diagnosis,
      prescription: dto.prescription,
      report: dto.report,
    });

    const saved = await this.recordRepo.save(record);
    return this.getRecordById(saved.id);
  }

  async getMyRecords(userId: string): Promise<any[]> {
    const doctor = await this.findDoctorByUser(userId);

    const records = await this.recordRepo.find({
      where: { doctor: { id: doctor.id } },
      relations: { patient: { user: true }, doctor: { user: true } },
      order: { createdAt: 'DESC' },
    });

    return records.map((rec) => this.toSafeRecord(rec));
  }

  async getRecordsForPatient(patientId: string): Promise<any[]> {
    const patient = await this.patientRepo.findOneBy({ id: patientId });
    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    const records = await this.recordRepo.find({
      where: { patient: { id: patientId } },
      relations: { patient: { user: true }, doctor: { user: true } },
      order: { createdAt: 'DESC' },
    });

    return records.map((rec) => this.toSafeRecord(rec));
  }

  async getRecordById(id: string): Promise<any> {
    const record = await this.recordRepo.findOne({
      where: { id },
      relations: { patient: { user: true }, doctor: { user: true } },
    });
    if (!record) {
      throw new NotFoundException('Medical record not found');
    }
    return this.toSafeRecord(record);
  }

  async updateRecord(userId: string, id: string, dto: UpdateMedicalRecordDto) {
    const doctor = await this.findDoctorByUser(userId);

    const record = await this.recordRepo.findOne({
      where: { id },
      relations: { doctor: true },
    });
    if (!record) {
      throw new NotFoundException('Medical record not found');
    }

    if (!record.doctor || record.doctor.id !== doctor.id) {
      throw new ForbiddenException('You can only edit records you wrote');
    }

    Object.assign(record, dto);
    await this.recordRepo.save(record);
    return this.getRecordById(id);
  }

  async deleteRecord(userId: string, id: string) {
    const doctor = await this.findDoctorByUser(userId);

    const record = await this.recordRepo.findOne({
      where: { id },
      relations: { doctor: true },
    });
    if (!record) {
      throw new NotFoundException('Medical record not found');
    }

    if (!record.doctor || record.doctor.id !== doctor.id) {
      throw new ForbiddenException('You can only delete records you wrote');
    }

    await this.recordRepo.remove(record);
    return { message: 'Medical record deleted successfully' };
  }

  private async findDoctorByUser(userId: string): Promise<Doctor> {
    const doctor = await this.doctorRepo.findOne({
      where: { user: { id: userId } },
    });
    if (!doctor) {
      throw new NotFoundException('Doctor profile not found');
    }
    return doctor;
  }

  private toSafeRecord(rec: any) {
    return {
      id: rec.id,
      diagnosis: rec.diagnosis,
      prescription: rec.prescription,
      report: rec.report,
      createdAt: rec.createdAt,
      patientId: rec.patient ? rec.patient.id : null,
      patientName: rec.patient && rec.patient.user ? rec.patient.user.name : 'Unknown',
      doctorId: rec.doctor ? rec.doctor.id : null,
      doctorName: rec.doctor && rec.doctor.user ? rec.doctor.user.name : 'Unknown',
    };
  }
}