import type Appointment from '../../../shared/database/models/appointment';
import type MedicalRecord from '../../../shared/database/models/medical-record';
import { AppError } from '../../../shared/errors/app-error';
import type { AuthUser } from '../../../shared/types/auth';
import AppointmentRepository from '../../appointments/repository/appointment-repository';
import DoctorRepository from '../../doctors/repository/doctor-repository';
import PatientRepository from '../../patients/repository/patient-repository';
import type {
  CreateMedicalRecordDTO,
  CreateMedicalRecordInputDTO,
} from '../dto/create-medical-record-dto';
import type { UpdateMedicalRecordDTO } from '../dto/update-medical-record-dto';
import MedicalRecordRepository, {
  type ListMedicalRecordsFilters,
} from '../repository/medical-record-repository';

class MedicalRecordService {
  constructor(
    private readonly medicalRecordRepository: MedicalRecordRepository,
    private readonly appointmentRepository: AppointmentRepository,
    private readonly patientRepository: PatientRepository,
    private readonly doctorRepository: DoctorRepository,
  ) {}

  async getMedicalRecordById(
    id: number,
    actor: AuthUser,
  ): Promise<MedicalRecord | null> {
    const medicalRecord =
      await this.medicalRecordRepository.findMedicalRecordById(id);

    if (!medicalRecord) {
      return null;
    }

    this.ensureDoctorOwnsMedicalRecord(actor, medicalRecord.doctorId);

    return medicalRecord;
  }

  async getAllMedicalRecords(
    filters: ListMedicalRecordsFilters,
    actor: AuthUser,
  ): Promise<MedicalRecord[]> {
    return this.medicalRecordRepository.findAllMedicalRecords({
      ...filters,
      doctorId: this.requireDoctorId(actor),
    });
  }

  async createMedicalRecord(
    medicalRecordInput: CreateMedicalRecordInputDTO,
    actor: AuthUser,
  ): Promise<MedicalRecord> {
    const actorDoctorId = this.requireDoctorId(actor);

    if (
      medicalRecordInput.doctorId !== undefined &&
      medicalRecordInput.doctorId !== actorDoctorId
    ) {
      throw new AppError(
        'Médico não corresponde ao usuário autenticado',
        403,
      );
    }

    const medicalRecordData: CreateMedicalRecordDTO = {
      ...medicalRecordInput,
      doctorId: actorDoctorId,
    };

    const appointment = await this.ensureAppointmentExists(
      medicalRecordData.appointmentId,
    );

    await this.ensureNoRecordForAppointment(medicalRecordData.appointmentId);

    this.ensureAppointmentMatches(
      appointment,
      medicalRecordData.patientId,
      medicalRecordData.doctorId,
    );

    await Promise.all([
      this.ensurePatientExists(medicalRecordData.patientId),
      this.ensureDoctorExists(medicalRecordData.doctorId),
    ]);

    return this.medicalRecordRepository.createMedicalRecord(medicalRecordData);
  }

  async updateMedicalRecord(
    id: number,
    updateData: UpdateMedicalRecordDTO,
    actor: AuthUser,
  ): Promise<MedicalRecord | null> {
    const medicalRecord =
      await this.medicalRecordRepository.findMedicalRecordById(id);

    if (!medicalRecord) {
      return null;
    }

    this.ensureDoctorOwnsMedicalRecord(actor, medicalRecord.doctorId);

    // Apenas texto é editável; FKs são imutáveis por decisão de negócio
    return this.medicalRecordRepository.updateMedicalRecord(id, updateData);
  }

  async deleteMedicalRecord(id: number, actor: AuthUser): Promise<boolean> {
    const medicalRecord =
      await this.medicalRecordRepository.findMedicalRecordById(id);

    if (!medicalRecord) {
      return false;
    }

    this.ensureDoctorOwnsMedicalRecord(actor, medicalRecord.doctorId);

    return this.medicalRecordRepository.deleteMedicalRecord(id);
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

  private ensureDoctorOwnsMedicalRecord(
    actor: AuthUser,
    recordDoctorId: number,
  ): void {
    if (recordDoctorId !== this.requireDoctorId(actor)) {
      throw new AppError('Acesso negado a prontuário de outro médico', 403);
    }
  }

  private async ensureAppointmentExists(
    appointmentId: number,
  ): Promise<Appointment> {
    const appointment =
      await this.appointmentRepository.findAppointmentById(appointmentId);

    if (!appointment) {
      throw new AppError('Agendamento não encontrado', 404);
    }

    return appointment;
  }

  private async ensureNoRecordForAppointment(
    appointmentId: number,
  ): Promise<void> {
    const existing =
      await this.medicalRecordRepository.findByAppointmentId(appointmentId);

    if (existing) {
      throw new AppError('Já existe prontuário para este agendamento', 409);
    }
  }

  private ensureAppointmentMatches(
    appointment: Appointment,
    patientId: number,
    doctorId: number,
  ): void {
    if (appointment.patientId !== patientId) {
      throw new AppError('Paciente não corresponde ao agendamento', 409);
    }

    if (appointment.doctorId !== doctorId) {
      throw new AppError('Médico não corresponde ao agendamento', 409);
    }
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
  }
}

export { MedicalRecordService };
export default new MedicalRecordService(
  new MedicalRecordRepository(),
  new AppointmentRepository(),
  new PatientRepository(),
  new DoctorRepository(),
);
