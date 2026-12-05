import type Appointment from '../../../shared/database/models/appointment';
import { AppError } from '../../../shared/errors/app-error';
import type { AuthUser } from '../../../shared/types/auth';
import DoctorRepository from '../../doctors/repository/doctor-repository';
import PatientRepository from '../../patients/repository/patient-repository';
import type { CreateAppointmentDTO } from '../dto/create-appointment-dto';
import type { UpdateAppointmentDTO } from '../dto/update-appointment-dto';
import AppointmentRepository, {
  type ListAppointmentsFilters,
} from '../repository/appointment-repository';

class AppointmentService {
  constructor(
    private readonly appointmentRepository: AppointmentRepository,
    private readonly patientRepository: PatientRepository,
    private readonly doctorRepository: DoctorRepository,
  ) {}

  async getAppointmentById(
    appointmentId: number,
    actor: AuthUser,
  ): Promise<Appointment | null> {
    const appointment =
      await this.appointmentRepository.findAppointmentById(appointmentId);

    if (!appointment) {
      return null;
    }

    this.ensureActorCanAccessAppointment(actor, appointment.doctorId);

    return appointment;
  }

  async getAllAppointments(
    filters: ListAppointmentsFilters,
    actor: AuthUser,
  ): Promise<Appointment[]> {
    const scopedFilters = { ...filters };

    if (actor.role === 'DOCTOR') {
      scopedFilters.doctorId = this.requireDoctorId(actor);
    }

    return this.appointmentRepository.findAllAppointments(scopedFilters);
  }

  async createAppointment(
    appointmentData: CreateAppointmentDTO,
  ): Promise<Appointment> {
    await Promise.all([
      this.ensurePatientExists(appointmentData.patientId),
      this.ensureDoctorExists(appointmentData.doctorId),
    ]);

    await this.ensureNoConflict({
      doctorId: appointmentData.doctorId,
      date: appointmentData.date,
      startTime: appointmentData.startTime,
      endTime: appointmentData.endTime,
    });

    return this.appointmentRepository.createAppointment(appointmentData);
  }

  async updateAppointment(
    appointmentId: number,
    updateData: UpdateAppointmentDTO,
    actor: AuthUser,
  ): Promise<Appointment | null> {
    const appointment =
      await this.appointmentRepository.findAppointmentById(appointmentId);

    if (!appointment) {
      return null;
    }

    this.ensureActorCanAccessAppointment(actor, appointment.doctorId);

    const dataToUpdate =
      actor.role === 'DOCTOR'
        ? this.filterDoctorUpdateData(updateData)
        : updateData;

    if (
      dataToUpdate.patientId !== undefined &&
      dataToUpdate.patientId !== appointment.patientId
    ) {
      await this.ensurePatientExists(dataToUpdate.patientId);
    }

    if (
      dataToUpdate.doctorId !== undefined &&
      dataToUpdate.doctorId !== appointment.doctorId
    ) {
      await this.ensureDoctorExists(dataToUpdate.doctorId);
    }

    await this.ensureNoConflict({
      doctorId: dataToUpdate.doctorId ?? appointment.doctorId,
      date: dataToUpdate.date ?? appointment.date,
      startTime: dataToUpdate.startTime ?? appointment.startTime,
      endTime: dataToUpdate.endTime ?? appointment.endTime,
      ignoreId: appointmentId,
    });

    return this.appointmentRepository.updateAppointment(
      appointmentId,
      dataToUpdate,
    );
  }

  async deleteAppointment(appointmentId: number): Promise<boolean> {
    return this.appointmentRepository.deleteAppointment(appointmentId);
  }

  private requireDoctorId(actor: AuthUser): number {
    if (actor.doctorId === undefined) {
      throw new AppError(
        'Usuário médico sem vínculo com cadastro de médico',
        403,
      );
    }

    return actor.doctorId;
  }

  private ensureActorCanAccessAppointment(
    actor: AuthUser,
    appointmentDoctorId: number,
  ): void {
    if (actor.role !== 'DOCTOR') {
      return;
    }

    if (appointmentDoctorId !== this.requireDoctorId(actor)) {
      throw new AppError('Acesso negado a agendamento de outro médico', 403);
    }
  }

  private filterDoctorUpdateData(
    updateData: UpdateAppointmentDTO,
  ): UpdateAppointmentDTO {
    const allowedFields: (keyof UpdateAppointmentDTO)[] = ['status', 'notes'];
    const disallowedFields = Object.keys(updateData).filter(
      (field) => !allowedFields.includes(field as keyof UpdateAppointmentDTO),
    );

    if (disallowedFields.length > 0) {
      throw new AppError(
        'Médico só pode atualizar status e observações do agendamento',
        403,
      );
    }

    return {
      ...(updateData.status !== undefined && { status: updateData.status }),
      ...(updateData.notes !== undefined && { notes: updateData.notes }),
    };
  }

  private async ensurePatientExists(patientId: number): Promise<void> {
    const patient = await this.patientRepository.findPatientById(patientId);

    if (!patient) {
      throw new AppError('Paciente não encontrado', 404);
    }
  }

  private async ensureDoctorExists(doctorId: number): Promise<void> {
    const doctor = await this.doctorRepository.findDoctorById(doctorId);

    if (!doctor) {
      throw new AppError('Médico não encontrado', 404);
    }
    if (!doctor.isActive) {
      throw new AppError('Médico inativo', 409);
    }
  }

  private async ensureNoConflict({
    doctorId,
    date,
    startTime,
    endTime,
    ignoreId,
  }: {
    doctorId: number;
    date: string;
    startTime: string;
    endTime: string;
    ignoreId?: number;
  }): Promise<void> {
    const conflict =
      await this.appointmentRepository.findOverlappingAppointment({
        doctorId,
        date,
        startTime,
        endTime,
        ignoreId,
      });

    if (conflict) {
      throw new AppError('Horário já ocupado para este médico', 409);
    }
  }
}

export { AppointmentService };
export default new AppointmentService(
  new AppointmentRepository(),
  new PatientRepository(),
  new DoctorRepository(),
);
