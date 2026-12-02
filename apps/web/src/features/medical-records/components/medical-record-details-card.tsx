import { Box, Button, Chip, Paper, Stack, Typography } from '@mui/material';
import {
  APPOINTMENT_STATUS_COLORS,
  APPOINTMENT_STATUS_LABELS,
} from '../../appointments/types/appointment-types';
import type { MedicalRecord } from '../types/medical-record-types';

function formatDate(value: string): string {
  const [year, month, day] = value.split('-');

  return year && month && day ? `${day}/${month}/${year}` : value;
}

function formatTime(value: string): string {
  return value.slice(0, 5);
}

function formatDateTime(value: string): string {
  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('pt-BR');
}

interface DetailItemProps {
  label: string;
  value: string;
}

function DetailItem({ label, value }: DetailItemProps) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
        {value}
      </Typography>
    </Box>
  );
}

interface MedicalRecordDetailsCardProps {
  medicalRecord: MedicalRecord;
  isDeleting?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function MedicalRecordDetailsCard({
  medicalRecord,
  isDeleting = false,
  onEdit,
  onDelete,
}: MedicalRecordDetailsCardProps) {
  const appointment = medicalRecord.appointment;

  return (
    <Paper variant="outlined" sx={{ p: 3 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          mb: 3,
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
        }}
      >
        <Stack
          direction="row"
          spacing={1.5}
          sx={{ alignItems: 'center', flexWrap: 'wrap' }}
        >
          <Typography variant="h5">Prontuário #{medicalRecord.id}</Typography>

          {appointment && (
            <Chip
              size="small"
              label={APPOINTMENT_STATUS_LABELS[appointment.status]}
              color={APPOINTMENT_STATUS_COLORS[appointment.status]}
              variant={
                appointment.status === 'cancelled' ? 'outlined' : 'filled'
              }
            />
          )}
        </Stack>

        <Stack direction="row" spacing={1}>
          {onEdit && (
            <Button variant="contained" onClick={onEdit} disabled={isDeleting}>
              Editar
            </Button>
          )}

          {onDelete && (
            <Button
              variant="outlined"
              color="error"
              onClick={onDelete}
              disabled={isDeleting}
            >
              {isDeleting ? 'Excluindo...' : 'Excluir'}
            </Button>
          )}
        </Stack>
      </Stack>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
          gap: 2,
        }}
      >
        <DetailItem
          label="Atendimento"
          value={
            appointment
              ? formatDate(appointment.date)
              : `Agendamento #${medicalRecord.appointmentId}`
          }
        />

        <DetailItem
          label="Horário"
          value={
            appointment
              ? `${formatTime(appointment.startTime)} – ${formatTime(
                  appointment.endTime,
                )}`
              : '—'
          }
        />

        <DetailItem
          label="Paciente"
          value={
            medicalRecord.patient?.name ??
            `Paciente #${medicalRecord.patientId}`
          }
        />

        <DetailItem
          label="Médico"
          value={
            medicalRecord.doctor?.name ?? `Médico #${medicalRecord.doctorId}`
          }
        />

        <DetailItem
          label="Cadastrado em"
          value={formatDateTime(medicalRecord.createdAt)}
        />

        <DetailItem
          label="Atualizado em"
          value={formatDateTime(medicalRecord.updatedAt)}
        />
      </Box>

      <Stack spacing={2} sx={{ mt: 3 }}>
        <DetailItem
          label="Queixa principal"
          value={medicalRecord.chiefComplaint}
        />

        <DetailItem label="Diagnóstico" value={medicalRecord.diagnosis} />

        <DetailItem label="Observações" value={medicalRecord.notes ?? '—'} />
      </Stack>
    </Paper>
  );
}
