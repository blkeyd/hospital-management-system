import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Doctor } from '../entities/doctor.entity';
import { Appointment } from '../../receptionist/entities/appointment.entity';
import { Department } from '../../admin/entities/department.entity';
import { Role } from '../../shared-core/enums/role.enum';
import {
  AssignCoveredDepartmentsDto,
  UpdateAppointmentStatusDto,
  UpdateDoctorProfileDto,
} from '../dto/doctor-form.dto';

@Injectable()
export class DoctorService {
  constructor(
    @InjectRepository(Doctor) private doctorRepo: Repository<Doctor>,
    @InjectRepository(Appointment) private appointmentRepo: Repository<Appointment>,
    @InjectRepository(Department) private deptRepo: Repository<Department>,
  ) {}

  // ---------------- LISTING ----------------

  async getDoctors(): Promise<any[]> {
    const doctors = await this.doctorRepo.find({
      relations: { user: true, department: true, coveredDepartments: true },
    });
    return doctors.map((doc) => this.toSafeDoctor(doc));
  }

  async getDoctorById(id: string): Promise<any> {
    const doctor = await this.doctorRepo.findOne({
      where: { id },
      relations: { user: true, department: true, coveredDepartments: true },
    });
    if (!doctor) {
      throw new NotFoundException('Doctor not found');
    }
    return this.toSafeDoctor(doctor);
  }

  // ---------------- OWN PROFILE ----------------

  async getMyProfile(userId: string): Promise<any> {
    const doctor = await this.doctorRepo.findOne({
      where: { user: { id: userId } },
      relations: { user: true, department: true, coveredDepartments: true },
    });
    if (!doctor) {
      throw new NotFoundException('Doctor profile not found');
    }
    return this.toSafeDoctor(doctor);
  }

  async updateMyProfile(userId: string, dto: UpdateDoctorProfileDto): Promise<any> {
    const doctor = await this.findDoctorByUser(userId);
    Object.assign(doctor, dto);
    await this.doctorRepo.save(doctor);
    return this.getMyProfile(userId);
  }

  // ---------------- OWN APPOINTMENTS ----------------

  async getMyAppointments(userId: string): Promise<any[]> {
    const doctor = await this.findDoctorByUser(userId);

    const appointments = await this.appointmentRepo.find({
      where: { doctor: { id: doctor.id } },
      relations: { patient: { user: true } },
      order: { appointmentDate: 'ASC' },
    });

    return appointments.map((appt) => ({
      id: appt.id,
      appointmentDate: appt.appointmentDate,
      status: appt.status,
      reason: appt.reason,
      patientId: appt.patient ? appt.patient.id : null,
      patientName: appt.patient && appt.patient.user ? appt.patient.user.name : 'Unknown',
    }));
  }

  async updateAppointmentStatus(
    userId: string,
    appointmentId: string,
    dto: UpdateAppointmentStatusDto,
  ) {
    const doctor = await this.findDoctorByUser(userId);

    const appointment = await this.appointmentRepo.findOne({
      where: { id: appointmentId },
      relations: { doctor: true, patient: { user: true } },
    });
    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    if (!appointment.doctor || appointment.doctor.id !== doctor.id) {
      throw new ForbiddenException('This appointment does not belong to you');
    }

    appointment.status = dto.status;
    await this.appointmentRepo.save(appointment);

    return {
      id: appointment.id,
      appointmentDate: appointment.appointmentDate,
      status: appointment.status,
      patientName:
        appointment.patient && appointment.patient.user
          ? appointment.patient.user.name
          : 'Unknown',
    };
  }

  // ---------------- OWN PATIENTS ----------------

  async getMyPatients(userId: string): Promise<any[]> {
    const doctor = await this.findDoctorByUser(userId);

    const appointments = await this.appointmentRepo.find({
      where: { doctor: { id: doctor.id } },
      relations: { patient: { user: true } },
      order: { appointmentDate: 'DESC' },
    });

    const seen = new Set<string>();
    const patients: any[] = [];

    for (const appt of appointments) {
      if (appt.patient && !seen.has(appt.patient.id)) {
        seen.add(appt.patient.id);
        patients.push({
          id: appt.patient.id,
          name: appt.patient.user ? appt.patient.user.name : 'Unknown',
          email: appt.patient.user ? appt.patient.user.email : null,
          phone: appt.patient.user ? appt.patient.user.phone : null,
          gender: appt.patient.gender,
          bloodGroup: appt.patient.bloodGroup,
          lastVisit: appt.appointmentDate,
        });
      }
    }

    return patients;
  }

  // ---------------- COVERED DEPARTMENTS (many-to-many) ----------------

  async assignCoveredDepartments(
    doctorId: string,
    dto: AssignCoveredDepartmentsDto,
    requester: any,
  ) {
    const doctor = await this.doctorRepo.findOne({
      where: { id: doctorId },
      relations: { user: true, coveredDepartments: true },
    });
    if (!doctor) {
      throw new NotFoundException('Doctor not found');
    }

    if (requester.role === Role.DOCTOR && doctor.user.id !== requester.sub) {
      throw new ForbiddenException('You can only change your own departments');
    }

    const departments = await this.deptRepo.find({
      where: { id: In(dto.departmentIds) },
    });
    if (departments.length !== dto.departmentIds.length) {
      throw new NotFoundException('One or more departments were not found');
    }

    doctor.coveredDepartments = departments;
    await this.doctorRepo.save(doctor);

    return {
      message: 'Covered departments updated',
      coveredDepartments: departments.map((d) => ({ id: d.id, name: d.name })),
    };
  }

  // ---------------- HELPERS ----------------

  private async findDoctorByUser(userId: string): Promise<Doctor> {
    const doctor = await this.doctorRepo.findOne({
      where: { user: { id: userId } },
      relations: { user: true },
    });
    if (!doctor) {
      throw new NotFoundException('Doctor profile not found');
    }
    return doctor;
  }

  private toSafeDoctor(doc: any) {
    return {
      id: doc.id,
      userId: doc.user ? doc.user.id : null,
      name: doc.user ? doc.user.name : 'Unknown',
      email: doc.user ? doc.user.email : null,
      phone: doc.user ? doc.user.phone : null,
      specialization: doc.specialization,
      experience: doc.experience,
      availableTime: doc.availableTime,
      department: doc.department ? { id: doc.department.id, name: doc.department.name } : null,
      coveredDepartments: doc.coveredDepartments
        ? doc.coveredDepartments.map((d: any) => ({ id: d.id, name: d.name }))
        : undefined,
    };
  }
}