import { Box, Button, Chip, Paper, Stack, Typography } from '@mui/material';
import {
  APPOINTMENT_STATUS_COLORS,
  APPOINTMENT_STATUS_LABELS,
  type Appointment,
} from '../types/appointment-types';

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
      <Typography variant="body1">{value}</Typography>
    </Box>
  );
}

interface AppointmentDetailsCardProps {
  appointment: Appointment;
  isDeleting?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function AppointmentDetailsCard({
  appointment,
  isDeleting = false,
  onEdit,
  onDelete,
}: AppointmentDetailsCardProps) {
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
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Typography variant="h5">Agendamento #{appointment.id}</Typography>

          <Chip
            size="small"
            label={APPOINTMENT_STATUS_LABELS[appointment.status]}
            color={APPOINTMENT_STATUS_COLORS[appointment.status]}
            variant={appointment.status === 'cancelled' ? 'outlined' : 'filled'}
          />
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
        <DetailItem label="Data" value={formatDate(appointment.date)} />

        <DetailItem
          label="Horário"
          value={`${formatTime(appointment.startTime)} – ${formatTime(appointment.endTime)}`}
        />

        <DetailItem
          label="Paciente"
          value={
            appointment.patient?.name ?? `Paciente #${appointment.patientId}`
          }
        />

        <DetailItem
          label="Médico"
          value={appointment.doctor?.name ?? `Médico #${appointment.doctorId}`}
        />

        <DetailItem label="Motivo" value={appointment.reason ?? '—'} />
        <DetailItem label="Observações" value={appointment.notes ?? '—'} />

        <DetailItem
          label="Cadastrado em"
          value={formatDateTime(appointment.createdAt)}
        />

        <DetailItem
          label="Atualizado em"
          value={formatDateTime(appointment.updatedAt)}
        />
      </Box>
    </Paper>
  );
}
