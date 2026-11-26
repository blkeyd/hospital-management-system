import {
  BadRequestException, ConflictException, Injectable, NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, FindOptionsWhere, Not, Repository } from 'typeorm';
import { Appointment } from '../entities/appointment.entity';
import { Patient } from '../../patient/entities/patient.entity';
import { Doctor } from '../../doctor/entities/doctor.entity';
import { AppointmentStatus } from '../../shared-core/enums/appointment-status.enum';
import { NotificationService } from '../../shared-core/services/notification.service';
import {
  AppointmentQueryDto,
  CreateAppointmentDto,
  UpdateAppointmentDto,
  UpdateAppointmentStatusDto,
} from '../dto/appointment-form.dto';

const SLOT_MINUTES = 30;

@Injectable()
export class AppointmentService {
  constructor(
    @InjectRepository(Appointment) private appointmentRepo: Repository<Appointment>,
    @InjectRepository(Patient) private patientRepo: Repository<Patient>,
    @InjectRepository(Doctor) private doctorRepo: Repository<Doctor>,
    private notificationService: NotificationService,
  ) {}

  // ---------------- BOOKING ----------------

  async createAppointment(dto: CreateAppointmentDto) {
    const when = new Date(dto.appointmentDate);
    if (when.getTime() < Date.now()) {
      throw new BadRequestException('Appointment date must be in the future');
    }

    const patient = await this.patientRepo.findOne({
      where: { id: dto.patientId },
      relations: { user: true },
    });
    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    const doctor = await this.doctorRepo.findOne({
      where: { id: dto.doctorId },
      relations: { user: true },
    });
    if (!doctor) {
      throw new NotFoundException('Doctor not found');
    }

    await this.assertSlotFree(doctor.id, when);

    const appointment = this.appointmentRepo.create({
      patient,
      doctor,
      appointmentDate: when,
      reason: dto.reason,
      status: AppointmentStatus.PENDING,
    });
    const saved = await this.appointmentRepo.save(appointment);

    if (patient.user) {
      await this.notificationService.sendEmail(
        patient.user.email,
        'Your appointment has been booked',
        `<h2>Appointment confirmed</h2>
         <p>Hello ${patient.user.name},</p>
         <p>Your appointment has been scheduled.</p>
         <p><b>Doctor:</b> ${doctor.user ? doctor.user.name : 'To be assigned'}<br>
            <b>When:</b> ${when.toLocaleString()}<br>
            <b>Status:</b> ${saved.status}</p>`,
      );
    }

    await this.notificationService.notify(
      `New appointment booked for ${patient.user ? patient.user.name : 'a patient'}`,
      'info',
    );

    return this.getAppointmentById(saved.id);
  }

  // ---------------- READING ----------------

  async getAppointments(query: AppointmentQueryDto): Promise<any[]> {
    const where: FindOptionsWhere<Appointment> = {};

    if (query.doctorId) where.doctor = { id: query.doctorId };
    if (query.patientId) where.patient = { id: query.patientId };
    if (query.status) where.status = query.status;

    if (query.date) {
      const start = new Date(query.date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(query.date);
      end.setHours(23, 59, 59, 999);
      where.appointmentDate = Between(start, end);
    }

    const appointments = await this.appointmentRepo.find({
      where,
      relations: { patient: { user: true }, doctor: { user: true, department: true } },
      order: { appointmentDate: 'ASC' },
    });

    return appointments.map((appt) => this.toSafeAppointment(appt));
  }

  async getTodaysAppointments(): Promise<any[]> {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const appointments = await this.appointmentRepo.find({
      where: { appointmentDate: Between(start, end) },
      relations: { patient: { user: true }, doctor: { user: true, department: true } },
      order: { appointmentDate: 'ASC' },
    });

    return appointments.map((appt) => this.toSafeAppointment(appt));
  }

  async getAppointmentById(id: string): Promise<any> {
    const appointment = await this.appointmentRepo.findOne({
      where: { id },
      relations: { patient: { user: true }, doctor: { user: true, department: true } },
    });
    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }
    return this.toSafeAppointment(appointment);
  }

  // ---------------- CHANGING ----------------

  async updateAppointment(id: string, dto: UpdateAppointmentDto) {
    const appointment = await this.appointmentRepo.findOne({
      where: { id },
      relations: { doctor: true, patient: { user: true } },
    });
    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    if (dto.appointmentDate !== undefined) {
      const when = new Date(dto.appointmentDate);
      if (when.getTime() < Date.now()) {
        throw new BadRequestException('Appointment date must be in the future');
      }
      if (appointment.doctor) {
        await this.assertSlotFree(appointment.doctor.id, when, id);
      }
      appointment.appointmentDate = when;
    }

    if (dto.reason !== undefined) appointment.reason = dto.reason;

    await this.appointmentRepo.save(appointment);

    if (dto.appointmentDate !== undefined && appointment.patient?.user) {
      await this.notificationService.sendEmail(
        appointment.patient.user.email,
        'Your appointment has been rescheduled',
        `<p>Hello ${appointment.patient.user.name},</p>
         <p>Your appointment has been moved to
            <b>${appointment.appointmentDate.toLocaleString()}</b>.</p>`,
      );
    }

    return this.getAppointmentById(id);
  }

  async updateStatus(id: string, dto: UpdateAppointmentStatusDto) {
    const appointment = await this.appointmentRepo.findOne({
      where: { id },
      relations: { patient: { user: true } },
    });
    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    appointment.status = dto.status;
    await this.appointmentRepo.save(appointment);

    if (appointment.patient?.user) {
      await this.notificationService.sendEmail(
        appointment.patient.user.email,
        'Your appointment status has changed',
        `<p>Hello ${appointment.patient.user.name},</p>
         <p>Your appointment is now marked as <b>${dto.status}</b>.</p>`,
      );
    }

    await this.notificationService.notify(
      `Appointment ${dto.status} for ${appointment.patient?.user?.name ?? 'a patient'}`,
      dto.status === AppointmentStatus.CANCELLED ? 'warning' : 'success',
    );

    return this.getAppointmentById(id);
  }

  async deleteAppointment(id: string) {
    const appointment = await this.appointmentRepo.findOneBy({ id });
    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }
    await this.appointmentRepo.remove(appointment);
    return { message: 'Appointment deleted successfully' };
  }

  // ---------------- HELPERS ----------------

  private async assertSlotFree(doctorId: string, when: Date, ignoreId?: string) {
    const gap = (SLOT_MINUTES - 1) * 60 * 1000;
    const slotStart = new Date(when.getTime() - gap);
    const slotEnd = new Date(when.getTime() + gap);

    const where: FindOptionsWhere<Appointment> = {
      doctor: { id: doctorId },
      appointmentDate: Between(slotStart, slotEnd),
      status: Not(AppointmentStatus.CANCELLED),
    };
    if (ignoreId) {
      where.id = Not(ignoreId);
    }

    const clash = await this.appointmentRepo.findOne({ where });
    if (clash) {
      throw new ConflictException(
        'This doctor already has an appointment within 30 minutes of that time',
      );
    }
  }

  private toSafeAppointment(appt: any) {
    return {
      id: appt.id,
      appointmentDate: appt.appointmentDate,
      status: appt.status,
      reason: appt.reason,
      patientId: appt.patient ? appt.patient.id : null,
      patientName: appt.patient?.user ? appt.patient.user.name : 'Unknown',
      patientPhone: appt.patient?.user ? appt.patient.user.phone : null,
      doctorId: appt.doctor ? appt.doctor.id : null,
      doctorName: appt.doctor?.user ? appt.doctor.user.name : 'Unassigned',
      specialization: appt.doctor ? appt.doctor.specialization : null,
      department: appt.doctor?.department ? appt.doctor.department.name : null,
    };
  }
}