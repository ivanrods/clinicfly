import { useMemo } from 'react';
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useAppointments } from '../../appointments/hooks/use-appointments';
import type { Appointment } from '../../appointments/types/appointment-types';
import { useCreateMedicalRecord } from '../hooks/use-create-medical-record';
import { useMedicalRecords } from '../hooks/use-medical-records';
import { useUpdateMedicalRecord } from '../hooks/use-update-medical-record';
import type { MedicalRecordFormValues } from '../schemas/medical-record-schema';
import type { MedicalRecord } from '../types/medical-record-types';
import { MedicalRecordForm } from './medical-record-form';

interface MedicalRecordFormDialogProps {
  open: boolean;
  medicalRecord?: MedicalRecord | null;
  appointment?: Appointment | null;
  onClose: () => void;
  onSaved?: (medicalRecord: MedicalRecord) => void;
}

function toFormValues(
  medicalRecord?: MedicalRecord | null,
  appointment?: Appointment | null,
): Partial<MedicalRecordFormValues> {
  if (medicalRecord) {
    return {
      appointmentId: medicalRecord.appointmentId,
      chiefComplaint: medicalRecord.chiefComplaint,
      diagnosis: medicalRecord.diagnosis,
      notes: medicalRecord.notes ?? '',
    };
  }

  if (appointment) {
    return {
      appointmentId: appointment.id,
    };
  }

  return {};
}

export function MedicalRecordFormDialog({
  open,
  medicalRecord = null,
  appointment = null,
  onClose,
  onSaved,
}: MedicalRecordFormDialogProps) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const createMutation = useCreateMedicalRecord();
  const updateMutation = useUpdateMedicalRecord();
  const { data: appointments = [] } = useAppointments();
  const { data: medicalRecords = [] } = useMedicalRecords();

  const isEditing = Boolean(medicalRecord);
  const isPending = createMutation.isPending || updateMutation.isPending;

  const appointmentOptions = useMemo(() => {
    if (medicalRecord) {
      const appointmentFromRecord = medicalRecord.appointment
        ? {
            ...medicalRecord.appointment,
            patient: medicalRecord.appointment.patient ?? medicalRecord.patient,
            doctor: medicalRecord.appointment.doctor ?? medicalRecord.doctor,
          }
        : null;

      const currentAppointment =
        appointmentFromRecord ??
        appointments.find((item) => item.id === medicalRecord.appointmentId) ??
        null;

      return currentAppointment ? [currentAppointment] : [];
    }

    const appointmentsWithRecord = new Set(
      medicalRecords.map((item) => item.appointmentId),
    );

    const candidates = [appointment, ...appointments].filter(
      (item): item is Appointment => Boolean(item),
    );

    return candidates
      .filter(
        (item, index) =>
          candidates.findIndex((candidate) => candidate.id === item.id) ===
          index,
      )
      .filter((item) => !appointmentsWithRecord.has(item.id));
  }, [appointment, appointments, medicalRecord, medicalRecords]);

  async function handleSubmit(values: MedicalRecordFormValues) {
    if (medicalRecord) {
      const saved = await updateMutation.mutateAsync({
        id: medicalRecord.id,
        payload: {
          chiefComplaint: values.chiefComplaint,
          diagnosis: values.diagnosis,
          notes: values.notes,
        },
      });

      onSaved?.(saved);
      onClose();
      return;
    }

    const selectedAppointment = appointmentOptions.find(
      (item) => item.id === values.appointmentId,
    );

    if (!selectedAppointment) {
      throw new Error('Selecione um agendamento válido');
    }

    const saved = await createMutation.mutateAsync({
      appointmentId: selectedAppointment.id,
      patientId: selectedAppointment.patientId,
      doctorId: selectedAppointment.doctorId,
      chiefComplaint: values.chiefComplaint,
      diagnosis: values.diagnosis,
      notes: values.notes,
    });

    onSaved?.(saved);
    onClose();
  }

  return (
    <Dialog
      open={open}
      onClose={isPending ? undefined : onClose}
      maxWidth="sm"
      fullWidth
      fullScreen={fullScreen}
    >
      <DialogTitle>
        {isEditing ? 'Editar prontuário' : 'Novo prontuário'}
      </DialogTitle>

      <DialogContent dividers>
        <Box sx={{ pt: 1 }}>
          <MedicalRecordForm
            key={medicalRecord?.id ?? appointment?.id ?? 'new'}
            appointments={appointmentOptions}
            isEditing={isEditing}
            defaultValues={toFormValues(medicalRecord, appointment)}
            submitLabel={isEditing ? 'Salvar' : 'Criar prontuário'}
            isSubmitting={isPending}
            onSubmit={handleSubmit}
            onCancel={onClose}
          />
        </Box>
      </DialogContent>
    </Dialog>
  );
}
