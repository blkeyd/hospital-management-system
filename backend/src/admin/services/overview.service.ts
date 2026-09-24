import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { Appointment } from '../../receptionist/entities/appointment.entity';
import { Doctor } from '../../doctor/entities/doctor.entity';

@Injectable()
export class OverviewService {
  constructor(
    @InjectRepository(Appointment) private appointmentRepo: Repository<Appointment>,
    @InjectRepository(Doctor) private doctorRepo: Repository<Doctor>,
  ) {}

  async getTodaysAppointments() {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const appointments = await this.appointmentRepo.find({
      where: { appointmentDate: Between(start, end) },
      relations: { doctor: { user: true }, patient: { user: true } },
      order: { appointmentDate: 'ASC' },
    });

    return appointments.map((a) => ({
      id: a.id,
      time: a.appointmentDate,
      status: a.status,
      reason: a.reason,
      doctorName: a.doctor && a.doctor.user ? a.doctor.user.name : 'Unassigned',
      patientName: a.patient && a.patient.user ? a.patient.user.name : 'Unknown',
    }));
  }

  async getDoctorsOnDuty() {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const doctors = await this.doctorRepo.find({
      relations: { user: true, department: true },
    });

    const result: any[] = [];
    for (const doctor of doctors) {
      const count = await this.appointmentRepo.count({
        where: {
          doctor: { id: doctor.id },
          appointmentDate: Between(start, end),
        },
      });
      result.push({
        id: doctor.id,
        name: doctor.user ? doctor.user.name : 'Unknown',
        specialization: doctor.specialization,
        department: doctor.department ? doctor.department.name : null,
        availableTime: doctor.availableTime,
        appointmentsToday: count,
      });
    }

    return result.sort((a, b) => b.appointmentsToday - a.appointmentsToday);
  }
}