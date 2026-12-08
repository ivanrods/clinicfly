import { useState } from 'react';
import { Alert, Box, Button, CircularProgress, Stack } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { parseApiError } from '../../../shared/api/errors';
import { paths } from '../../../shared/routing/paths';
import { useAuth } from '../../auth/hooks/use-auth';
import { AppointmentDeleteDialog } from '../components/appointment-delete-dialog';
import { AppointmentDetailsCard } from '../components/appointment-details-card';
import { AppointmentFormDialog } from '../components/appointment-form-dialog';
import { useAppointment } from '../hooks/use-appointment';
import { useDeleteAppointment } from '../hooks/use-delete-appointment';

export default function AppointmentDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin, isReceptionist, isDoctor } = useAuth();
  const canManageAppointments = isAdmin || isReceptionist;

  const appointmentId = Number(id);
  const isValidId = Number.isInteger(appointmentId) && appointmentId > 0;

  const {
    data: appointment,
    isLoading,
    isError,
    error,
  } = useAppointment(isValidId ? appointmentId : undefined);

  const [isEditOpen, setEditOpen] = useState(false);
  const [isDeleteOpen, setDeleteOpen] = useState(false);

  const deleteMutation = useDeleteAppointment();

  const deleteError = deleteMutation.error
    ? parseApiError(deleteMutation.error).message
    : null;

  function closeDeleteDialog() {
    if (deleteMutation.isPending) {
      return;
    }

    deleteMutation.reset();
    setDeleteOpen(false);
  }

  function confirmDelete() {
    if (!appointment) {
      return;
    }

    deleteMutation.mutate(appointment.id, {
      onSuccess: () => {
        setDeleteOpen(false);
        navigate(paths.appointments, { replace: true });
      },
    });
  }

  if (!isValidId) {
    return <Alert severity="error">Agendamento inválido.</Alert>;
  }

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (isError) {
    return (
      <Stack spacing={2} sx={{ maxWidth: 560 }}>
        <Alert severity="error">{parseApiError(error).message}</Alert>
        <Button
          sx={{ alignSelf: 'flex-start' }}
          onClick={() => navigate(paths.appointments)}
        >
          Voltar para agendamentos
        </Button>
      </Stack>
    );
  }

  if (!appointment) {
    return (
      <Stack spacing={2} sx={{ maxWidth: 560 }}>
        <Alert severity="warning">Agendamento não encontrado.</Alert>
        <Button
          sx={{ alignSelf: 'flex-start' }}
          onClick={() => navigate(paths.appointments)}
        >
          Voltar para agendamentos
        </Button>
      </Stack>
    );
  }

  return (
    <>
      <Stack spacing={2}>
        <Button
          sx={{ alignSelf: 'flex-start' }}
          onClick={() => navigate(paths.appointments)}
        >
          {isDoctor ? 'Voltar para minha agenda' : 'Voltar para agendamentos'}
        </Button>

        <AppointmentDetailsCard
          appointment={appointment}
          isDeleting={deleteMutation.isPending}
          onEdit={() => setEditOpen(true)}
          onDelete={canManageAppointments ? () => setDeleteOpen(true) : undefined}
        />
      </Stack>

      <AppointmentFormDialog
        open={isEditOpen}
        appointment={appointment}
        onClose={() => setEditOpen(false)}
      />

      {canManageAppointments && (
        <AppointmentDeleteDialog
          open={isDeleteOpen}
          appointmentId={appointment.id}
          isPending={deleteMutation.isPending}
          error={deleteError}
          onClose={closeDeleteDialog}
          onConfirm={confirmDelete}
        />
      )}
    </>
  );
}
