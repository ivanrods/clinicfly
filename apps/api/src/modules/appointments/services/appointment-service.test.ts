import { describe, expect, it, vi } from 'vitest';
import { AppError } from '../../../shared/errors/app-error';
import type { AuthUser } from '../../../shared/types/auth';
import type DoctorRepository from '../../doctors/repository/doctor-repository';
import type PatientRepository from '../../patients/repository/patient-repository';
import type AppointmentRepository from '../repository/appointment-repository';
import { AppointmentService } from './appointment-service';

const doctorActor: AuthUser = {
  id: 1,
  email: 'doctor@clinicfly.test',
  role: 'DOCTOR',
  doctorId: 10,
};

function createService() {
  const appointmentRepository = {
    findAllAppointments: vi.fn().mockResolvedValue([]),
    findAppointmentById: vi.fn().mockResolvedValue(null),
    findOverlappingAppointment: vi.fn().mockResolvedValue(null),
    createAppointment: vi.fn(),
    updateAppointment: vi.fn(),
    deleteAppointment: vi.fn(),
  };
  const patientRepository = {
    findPatientById: vi.fn().mockResolvedValue({ id: 1 }),
  };
  const doctorRepository = {
    findDoctorById: vi.fn().mockResolvedValue({ id: 10, isActive: true }),
  };

  const service = new AppointmentService(
    appointmentRepository as unknown as AppointmentRepository,
    patientRepository as unknown as PatientRepository,
    doctorRepository as unknown as DoctorRepository,
  );

  return { service, appointmentRepository };
}

describe('AppointmentService', () => {
  it('restringe a listagem ao médico autenticado', async () => {
    const { service, appointmentRepository } = createService();

    await service.getAllAppointments({ status: 'scheduled' }, doctorActor);

    expect(appointmentRepository.findAllAppointments).toHaveBeenCalledWith({
      status: 'scheduled',
      doctorId: 10,
    });
  });

  it('impede médico de acessar agendamento de outro médico', async () => {
    const { service, appointmentRepository } = createService();
    appointmentRepository.findAppointmentById.mockResolvedValue({
      doctorId: 99,
    });

    await expect(
      service.getAppointmentById(1, doctorActor),
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  it('impede médico de alterar campos fora de status e observações', async () => {
    const { service, appointmentRepository } = createService();
    appointmentRepository.findAppointmentById.mockResolvedValue({
      id: 1,
      patientId: 1,
      doctorId: 10,
      date: '2026-01-01',
      startTime: '10:00:00',
      endTime: '11:00:00',
    });

    await expect(
      service.updateAppointment(1, { reason: 'outro motivo' }, doctorActor),
    ).rejects.toBeInstanceOf(AppError);
  });

  it('bloqueia criação de consulta com horário sobreposto', async () => {
    const { service, appointmentRepository } = createService();
    appointmentRepository.findOverlappingAppointment.mockResolvedValue({
      id: 99,
    });

    await expect(
      service.createAppointment({
        patientId: 1,
        doctorId: 10,
        date: '2026-01-01',
        startTime: '10:00',
        endTime: '11:00',
      }),
    ).rejects.toMatchObject({ statusCode: 409 });

    expect(appointmentRepository.createAppointment).not.toHaveBeenCalled();
  });
});
