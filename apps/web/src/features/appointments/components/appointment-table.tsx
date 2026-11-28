import {
  Chip,
  CircularProgress,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
} from '@mui/material';
import DeleteOutlined from '@mui/icons-material/DeleteOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import {
  APPOINTMENT_STATUS_LABELS,
  type Appointment,
  type AppointmentStatus,
} from '../types/appointment-types';

const statusColors: Record<
  AppointmentStatus,
  'default' | 'info' | 'primary' | 'success'
> = {
  scheduled: 'info',
  confirmed: 'success',
  completed: 'primary',
  cancelled: 'default',
};

function formatDate(value: string): string {
  const [year, month, day] = value.split('-');

  return year && month && day ? `${day}/${month}/${year}` : value;
}

function formatTime(value: string): string {
  return value.slice(0, 5);
}

interface AppointmentTableProps {
  appointments: Appointment[];
  onView?: (appointment: Appointment) => void;
  onEdit?: (appointment: Appointment) => void;
  onDelete?: (appointment: Appointment) => void;
  isDeletingId?: number | null;
}

export function AppointmentTable({
  appointments,
  onView,
  onEdit,
  onDelete,
  isDeletingId = null,
}: AppointmentTableProps) {
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table sx={{ minWidth: 1040 }}>
        <TableHead>
          <TableRow>
            <TableCell>Data</TableCell>
            <TableCell>Horário</TableCell>
            <TableCell>Paciente</TableCell>
            <TableCell>Médico</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Motivo</TableCell>
            <TableCell align="right">Ações</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {appointments.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} align="center">
                Nenhum agendamento encontrado.
              </TableCell>
            </TableRow>
          )}

          {appointments.map((appointment) => (
            <TableRow key={appointment.id} hover>
              <TableCell>{formatDate(appointment.date)}</TableCell>

              <TableCell>
                {formatTime(appointment.startTime)} –{' '}
                {formatTime(appointment.endTime)}
              </TableCell>

              <TableCell>
                {appointment.patient?.name ??
                  `Paciente #${appointment.patientId}`}
              </TableCell>

              <TableCell>
                {appointment.doctor?.name ?? `Médico #${appointment.doctorId}`}
              </TableCell>

              <TableCell>
                <Chip
                  size="small"
                  label={APPOINTMENT_STATUS_LABELS[appointment.status]}
                  color={statusColors[appointment.status]}
                  variant={
                    appointment.status === 'cancelled' ? 'outlined' : 'filled'
                  }
                />
              </TableCell>

              <TableCell>{appointment.reason ?? '—'}</TableCell>

              <TableCell align="right">
                <Stack
                  direction="row"
                  spacing={0.5}
                  sx={{ justifyContent: 'flex-end' }}
                >
                  {onView && (
                    <Tooltip title="Ver detalhes">
                      <IconButton
                        aria-label={`Ver detalhes do agendamento ${appointment.id}`}
                        onClick={() => onView(appointment)}
                      >
                        <VisibilityOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}

                  {onEdit && (
                    <Tooltip title="Editar">
                      <IconButton
                        aria-label={`Editar agendamento ${appointment.id}`}
                        onClick={() => onEdit(appointment)}
                      >
                        <EditOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}

                  {onDelete && (
                    <Tooltip title="Excluir">
                      <span>
                        <IconButton
                          aria-label={`Excluir agendamento ${appointment.id}`}
                          color="error"
                          disabled={isDeletingId === appointment.id}
                          onClick={() => onDelete(appointment)}
                        >
                          {isDeletingId === appointment.id ? (
                            <CircularProgress size={18} />
                          ) : (
                            <DeleteOutlined fontSize="small" />
                          )}
                        </IconButton>
                      </span>
                    </Tooltip>
                  )}
                </Stack>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
