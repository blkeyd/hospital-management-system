import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../shared-core/entities/user.entity';
import { Appointment } from '../../receptionist/entities/appointment.entity';
import { MedicalRecord } from '../../doctor/entities/medical-record.entity';
import { Patient } from '../entities/patient.entity';
import { UpdatePatientProfileDto } from '../dto/patient-form.dto';

@Injectable()
export class PatientService {
  constructor(
    @InjectRepository(Patient) private patientRepo: Repository<Patient>,
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(Appointment) private appointmentRepo: Repository<Appointment>,
    @InjectRepository(MedicalRecord) private recordRepo: Repository<MedicalRecord>,
  ) {}

  // ---------------- STAFF VIEWS ----------------

  async getPatients(): Promise<any[]> {
    const patients = await this.patientRepo.find({
      relations: { user: true },
    });
    return patients.map((p) => this.toSafePatient(p));
  }

  async getPatientById(id: string): Promise<any> {
    const patient = await this.patientRepo.findOne({
      where: { id },
      relations: { user: true },
    });
    if (!patient) {
      throw new NotFoundException('Patient not found');
    }
    return this.toSafePatient(patient);
  }

  async getPatientRecords(patientId: string): Promise<any[]> {
    const patient = await this.patientRepo.findOneBy({ id: patientId });
    if (!patient) {
      throw new NotFoundException('Patient not found');
    }
    return this.loadRecords(patientId);
  }

  // ---------------- OWN VIEWS ----------------

  async getMyProfile(userId: string): Promise<any> {
    const patient = await this.patientRepo.findOne({
      where: { user: { id: userId } },
      relations: { user: true },
    });
    if (!patient) {
      throw new NotFoundException('Patient profile not found');
    }
    return this.toSafePatient(patient);
  }

  async updateMyProfile(userId: string, dto: UpdatePatientProfileDto): Promise<any> {
    const patient = await this.findPatientByUser(userId);

    if (dto.name !== undefined || dto.phone !== undefined) {
      const user = await this.userRepo.findOneBy({ id: userId });
      if (!user) {
        throw new NotFoundException('User not found');
      }
      if (dto.name !== undefined) user.name = dto.name;
      if (dto.phone !== undefined) user.phone = dto.phone;
      await this.userRepo.save(user);
    }

    if (dto.dateOfBirth !== undefined) patient.dateOfBirth = new Date(dto.dateOfBirth);
    if (dto.gender !== undefined) patient.gender = dto.gender;
    if (dto.bloodGroup !== undefined) patient.bloodGroup = dto.bloodGroup;
    if (dto.address !== undefined) patient.address = dto.address;
    await this.patientRepo.save(patient);

    return this.getMyProfile(userId);
  }

  async getMyAppointments(userId: string): Promise<any[]> {
    const patient = await this.findPatientByUser(userId);

    const appointments = await this.appointmentRepo.find({
      where: { patient: { id: patient.id } },
      relations: { doctor: { user: true, department: true } },
      order: { appointmentDate: 'DESC' },
    });

    return appointments.map((appt) => ({
      id: appt.id,
      appointmentDate: appt.appointmentDate,
      status: appt.status,
      reason: appt.reason,
      doctorName: appt.doctor && appt.doctor.user ? appt.doctor.user.name : 'Unassigned',
      specialization: appt.doctor ? appt.doctor.specialization : null,
      department:
        appt.doctor && appt.doctor.department ? appt.doctor.department.name : null,
    }));
  }

  async getMyRecords(userId: string): Promise<any[]> {
    const patient = await this.findPatientByUser(userId);
    return this.loadRecords(patient.id);
  }

  // ---------------- HELPERS ----------------

  private async loadRecords(patientId: string): Promise<any[]> {
    const records = await this.recordRepo.find({
      where: { patient: { id: patientId } },
      relations: { doctor: { user: true } },
      order: { createdAt: 'DESC' },
    });

    return records.map((rec) => ({
      id: rec.id,
      diagnosis: rec.diagnosis,
      prescription: rec.prescription,
      report: rec.report,
      createdAt: rec.createdAt,
      doctorName: rec.doctor && rec.doctor.user ? rec.doctor.user.name : 'Unknown',
    }));
  }

  private async findPatientByUser(userId: string): Promise<Patient> {
    const patient = await this.patientRepo.findOne({
      where: { user: { id: userId } },
      relations: { user: true },
    });
    if (!patient) {
      throw new NotFoundException('Patient profile not found');
    }
    return patient;
  }

  private toSafePatient(p: any) {
    return {
      id: p.id,
      userId: p.user ? p.user.id : null,
      name: p.user ? p.user.name : 'Unknown',
      email: p.user ? p.user.email : null,
      phone: p.user ? p.user.phone : null,
      dateOfBirth: p.dateOfBirth,
      gender: p.gender,
      bloodGroup: p.bloodGroup,
      address: p.address,
    };
  }
}