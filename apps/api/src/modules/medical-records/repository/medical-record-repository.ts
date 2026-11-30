import { Op } from 'sequelize';
import type { Includeable, WhereOptions } from 'sequelize';
import MedicalRecord from '../../../shared/database/models/medical-record';
import Appointment from '../../../shared/database/models/appointment';
import Doctor from '../../../shared/database/models/doctor';
import Patient from '../../../shared/database/models/patient';
import type { CreateMedicalRecordDTO } from '../dto/create-medical-record-dto';
import type { UpdateMedicalRecordDTO } from '../dto/update-medical-record-dto';

export interface ListMedicalRecordsFilters {
  appointmentId?: number;
  patientId?: number;
  doctorId?: number;
  startDate?: string; // createdAt >= início do dia
  endDate?: string; // createdAt < início do dia seguinte
}

const medicalRecordIncludes: Includeable[] = [
  { model: Appointment, as: 'appointment' },
  { model: Patient, as: 'patient' },
  { model: Doctor, as: 'doctor' },
];

class MedicalRecordRepository {
  async createMedicalRecord(
    medicalRecordData: CreateMedicalRecordDTO,
  ): Promise<MedicalRecord> {
    return MedicalRecord.create(medicalRecordData);
  }

  async findAllMedicalRecords(
    filters: ListMedicalRecordsFilters = {},
  ): Promise<MedicalRecord[]> {
    const where: WhereOptions = {};

    if (filters.appointmentId) {
      where.appointmentId = filters.appointmentId;
    }
    if (filters.patientId) {
      where.patientId = filters.patientId;
    }
    if (filters.doctorId) {
      where.doctorId = filters.doctorId;
    }

    // createdAt é DATE: o fim do período precisa ser exclusivo para
    // não cortar os registros do próprio endDate
    if (filters.startDate && filters.endDate) {
      const endExclusive = new Date(filters.endDate);
      endExclusive.setUTCDate(endExclusive.getUTCDate() + 1);

      where.createdAt = {
        [Op.gte]: new Date(`${filters.startDate}T00:00:00.000Z`),
        [Op.lt]: endExclusive,
      };
    } else if (filters.startDate) {
      where.createdAt = {
        [Op.gte]: new Date(`${filters.startDate}T00:00:00.000Z`),
      };
    } else if (filters.endDate) {
      const endExclusive = new Date(filters.endDate);
      endExclusive.setUTCDate(endExclusive.getUTCDate() + 1);

      where.createdAt = { [Op.lt]: endExclusive };
    }

    return MedicalRecord.findAll({
      where,
      include: medicalRecordIncludes,
      order: [['createdAt', 'DESC']],
    });
  }

  async findMedicalRecordById(id: number): Promise<MedicalRecord | null> {
    return MedicalRecord.findByPk(id, { include: medicalRecordIncludes });
  }

  async findByAppointmentId(
    appointmentId: number,
  ): Promise<MedicalRecord | null> {
    return MedicalRecord.findOne({ where: { appointmentId } });
  }

  async updateMedicalRecord(
    id: number,
    updateData: UpdateMedicalRecordDTO,
  ): Promise<MedicalRecord | null> {
    const medicalRecord = await this.findMedicalRecordById(id);

    if (!medicalRecord) {
      return null;
    }

    return medicalRecord.update(updateData);
  }

  async deleteMedicalRecord(id: number): Promise<boolean> {
    const deletedCount = await MedicalRecord.destroy({ where: { id } });
    return deletedCount > 0;
  }
}

export default MedicalRecordRepository;
