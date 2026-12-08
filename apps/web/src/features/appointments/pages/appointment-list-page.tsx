import { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { parseApiError } from '../../../shared/api/errors';
import { paths } from '../../../shared/routing/paths';
import { useAuth } from '../../auth/hooks/use-auth';
import { useDoctors } from '../../doctors/hooks/use-doctors';
import { usePatients } from '../../patients/hooks/use-patients';
import { AppointmentDeleteDialog } from '../components/appointment-delete-dialog';
import { AppointmentFormDialog } from '../components/appointment-form-dialog';
import { AppointmentTable } from '../components/appointment-table';
import { useAppointments } from '../hooks/use-appointments';
import { useDeleteAppointment } from '../hooks/use-delete-appointment';
import {
  APPOINTMENT_STATUS_LABELS,
  APPOINTMENT_STATUSES,
  type Appointment,
  type AppointmentFilters,
  type AppointmentStatus,
} from '../types/appointment-types';

export default function AppointmentListPage() {
  const navigate = useNavigate();
  const { isAdmin, isReceptionist, isDoctor } = useAuth();
  const canManageAppointments = isAdmin || isReceptionist;

  const [filters, setFilters] = useState<AppointmentFilters>({});
  const [search, setSearch] = useState('');
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] =
    useState<Appointment | null>(null);
  const [deletingAppointment, setDeletingAppointment] =
    useState<Appointment | null>(null);

  const {
    data: appointments = [],
    isLoading,
    isError,
    error,
  } = useAppointments(filters);
  const { data: doctors = [] } = useDoctors(false, canManageAppointments);
  const { data: patients = [] } = usePatients();
  const deleteMutation = useDeleteAppointment();

  function updateFilters(patch: Partial<AppointmentFilters>) {
    setFilters((current) => ({ ...current, ...patch }));
  }

  const filteredAppointments = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) {
      return appointments;
    }

    return appointments.filter((appointment) =>
      [
        appointment.patient?.name ?? '',
        appointment.doctor?.name ?? '',
        appointment.reason ?? '',
        String(appointment.id),
      ].some((value) => value.toLowerCase().includes(term)),
    );
  }, [appointments, search]);

  const deleteError = deleteMutation.error
    ? parseApiError(deleteMutation.error).message
    : null;

  function closeDeleteDialog() {
    if (deleteMutation.isPending) {
      return;
    }

    deleteMutation.reset();
    setDeletingAppointment(null);
  }

  function confirmDelete() {
    if (!deletingAppointment) {
      return;
    }

    deleteMutation.mutate(deletingAppointment.id, {
      onSuccess: () => setDeletingAppointment(null),
    });
  }

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (isError) {
    return <Alert severity="error">{parseApiError(error).message}</Alert>;
  }

  return (
    <>
      <Stack spacing={2}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{
            justifyContent: 'space-between',
            alignItems: { xs: 'stretch', sm: 'center' },
          }}
        >
          <Typography variant="h4">
            {isDoctor ? 'Minha Agenda' : 'Agendamentos'}
          </Typography>

          <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
            <Button
              onClick={() => {
                setFilters({});
                setSearch('');
              }}
            >
              Limpar filtros
            </Button>

            {canManageAppointments && (
              <Button variant="contained" onClick={() => setCreateOpen(true)}>
                Novo agendamento
              </Button>
            )}
          </Stack>
        </Stack>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(3, 1fr)',
            },
            gap: 2,
          }}
        >
          <TextField
            label="Data"
            type="date"
            fullWidth
            slotProps={{ inputLabel: { shrink: true } }}
            value={filters.date ?? ''}
            onChange={(event) =>
              updateFilters({
                date: event.target.value || undefined,
                startDate: undefined,
                endDate: undefined,
              })
            }
          />

          <TextField
            label="De"
            type="date"
            fullWidth
            slotProps={{ inputLabel: { shrink: true } }}
            value={filters.startDate ?? ''}
            onChange={(event) =>
              updateFilters({
                startDate: event.target.value || undefined,
                date: undefined,
              })
            }
          />

          <TextField
            label="Até"
            type="date"
            fullWidth
            slotProps={{ inputLabel: { shrink: true } }}
            value={filters.endDate ?? ''}
            onChange={(event) =>
              updateFilters({
                endDate: event.target.value || undefined,
                date: undefined,
              })
            }
          />

          {canManageAppointments && (
            <TextField
              select
              label="Médico"
              fullWidth
              value={filters.doctorId ?? ''}
              onChange={(event) =>
                updateFilters({
                  doctorId: event.target.value
                    ? Number(event.target.value)
                    : undefined,
                })
              }
            >
              <MenuItem value="">Todos</MenuItem>
              {doctors.map((doctor) => (
                <MenuItem key={doctor.id} value={doctor.id}>
                  {doctor.name}
                </MenuItem>
              ))}
            </TextField>
          )}

          <TextField
            select
            label="Paciente"
            fullWidth
            value={filters.patientId ?? ''}
            onChange={(event) =>
              updateFilters({
                patientId: event.target.value
                  ? Number(event.target.value)
                  : undefined,
              })
            }
          >
            <MenuItem value="">Todos</MenuItem>
            {patients.map((patient) => (
              <MenuItem key={patient.id} value={patient.id}>
                {patient.name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Status"
            fullWidth
            value={filters.status ?? ''}
            onChange={(event) =>
              updateFilters({
                status: (event.target.value || undefined) as
                  AppointmentStatus | undefined,
              })
            }
          >
            <MenuItem value="">Todos</MenuItem>
            {APPOINTMENT_STATUSES.map((status) => (
              <MenuItem key={status} value={status}>
                {APPOINTMENT_STATUS_LABELS[status]}
              </MenuItem>
            ))}
          </TextField>
        </Box>

        <TextField
          label="Buscar por paciente, médico, motivo ou número"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          fullWidth
        />

        <AppointmentTable
          appointments={filteredAppointments}
          onView={(appointment) =>
            navigate(paths.appointmentDetails(appointment.id))
          }
          onEdit={(appointment) => setEditingAppointment(appointment)}
          onDelete={
            canManageAppointments
              ? (appointment) => setDeletingAppointment(appointment)
              : undefined
          }
          isDeletingId={
            deleteMutation.isPending ? (deleteMutation.variables ?? null) : null
          }
        />
      </Stack>

      {canManageAppointments && (
        <AppointmentFormDialog
          open={isCreateOpen}
          onClose={() => setCreateOpen(false)}
          onSaved={(appointment) =>
            navigate(paths.appointmentDetails(appointment.id))
          }
        />
      )}

      <AppointmentFormDialog
        open={Boolean(editingAppointment)}
        appointment={editingAppointment}
        onClose={() => setEditingAppointment(null)}
      />

      {canManageAppointments && (
        <AppointmentDeleteDialog
          open={Boolean(deletingAppointment)}
          appointmentId={deletingAppointment?.id}
          isPending={deleteMutation.isPending}
          error={deleteError}
          onClose={closeDeleteDialog}
          onConfirm={confirmDelete}
        />
      )}
    </>
  );
}
