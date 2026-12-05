import type { Request, Response } from 'express';
import { toMedicalRecordResponse } from '../mappers/medical-record-mapper';
import medicalRecordService from '../services/medical-record-service';
import {
  createMedicalRecordSchema,
  listMedicalRecordsQuerySchema,
  medicalRecordIdSchema,
  updateMedicalRecordSchema,
} from '../validation/medical-record-validation';

class MedicalRecordController {
  async getAll(req: Request, res: Response) {
    const filters = listMedicalRecordsQuerySchema.parse(req.query);
    const medicalRecords = await medicalRecordService.getAllMedicalRecords(
      filters,
      req.user!,
    );

    return res
      .status(200)
      .json(
        medicalRecords.map((medicalRecord) =>
          toMedicalRecordResponse(medicalRecord),
        ),
      );
  }

  async getById(req: Request, res: Response) {
    const medicalRecordId = medicalRecordIdSchema.parse(req.params.id);
    const medicalRecord = await medicalRecordService.getMedicalRecordById(
      medicalRecordId,
      req.user!,
    );

    if (!medicalRecord) {
      return res.status(404).json({ message: 'Prontuário não encontrado' });
    }

    return res.status(200).json(toMedicalRecordResponse(medicalRecord));
  }

  async create(req: Request, res: Response) {
    const data = createMedicalRecordSchema.parse(req.body);
    const medicalRecord = await medicalRecordService.createMedicalRecord(
      data,
      req.user!,
    );

    return res.status(201).json(toMedicalRecordResponse(medicalRecord));
  }

  async update(req: Request, res: Response) {
    const medicalRecordId = medicalRecordIdSchema.parse(req.params.id);
    const data = updateMedicalRecordSchema.parse(req.body);

    const medicalRecord = await medicalRecordService.updateMedicalRecord(
      medicalRecordId,
      data,
      req.user!,
    );
    if (!medicalRecord) {
      return res.status(404).json({ message: 'Prontuário não encontrado' });
    }

    return res.status(200).json(toMedicalRecordResponse(medicalRecord));
  }

  async remove(req: Request, res: Response) {
    const medicalRecordId = medicalRecordIdSchema.parse(req.params.id);
    const deleted = await medicalRecordService.deleteMedicalRecord(
      medicalRecordId,
      req.user!,
    );

    if (!deleted) {
      return res.status(404).json({ message: 'Prontuário não encontrado' });
    }

    return res.status(204).send();
  }
}

export default new MedicalRecordController();
