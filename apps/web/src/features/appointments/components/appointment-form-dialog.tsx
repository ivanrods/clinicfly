import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useDoctors } from '../../doctors/hooks/use-doctors';
import { usePatients } from '../../patients/hooks/use-patients';
import { useCreateAppointment } from '../hooks/use-create-appointment';
import { useUpdateAppointment } from '../hooks/use-update-appointment';
import type { AppointmentFormValues } from '../schemas/appointment-schema';
import type { Appointment } from '../types/appointment-types';
import { AppointmentForm } from './appointment-form';

interface AppointmentFormDialogProps {
  open: boolean;
  appointment?: Appointment | null;
  onClose: () => void;
  onSaved?: (appointment: Appointment) => void;
}

function toFormValues(
  appointment?: Appointment | null,
): Partial<AppointmentFormValues> {
  if (!appointment) {
    return {};
  }

  return {
    patientId: appointment.patientId,
    doctorId: appointment.doctorId,
    date: appointment.date,
    startTime: appointment.startTime.slice(0, 5),
    endTime: appointment.endTime.slice(0, 5),
    status: appointment.status,
    reason: appointment.reason ?? '',
    notes: appointment.notes ?? '',
  };
}

export function AppointmentFormDialog({
  open,
  appointment = null,
  onClose,
  onSaved,
}: AppointmentFormDialogProps) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const createMutation = useCreateAppointment();
  const updateMutation = useUpdateAppointment();
  const { data: patients = [] } = usePatients();
  const { data: doctors = [] } = useDoctors();

  const isEditing = Boolean(appointment);
  const isPending = createMutation.isPending || updateMutation.isPending;

  const doctorOptions =
    appointment?.doctor &&
    !doctors.some((doctor) => doctor.id === appointment.doctorId)
      ? [appointment.doctor, ...doctors]
      : doctors;

  async function handleSubmit(values: AppointmentFormValues) {
    const saved = appointment
      ? await updateMutation.mutateAsync({
          id: appointment.id,
          payload: values,
        })
      : await createMutation.mutateAsync(values);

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
        {isEditing ? 'Editar agendamento' : 'Novo agendamento'}
      </DialogTitle>

      <DialogContent dividers>
        <Box sx={{ pt: 1 }}>
          <AppointmentForm
            key={appointment?.id ?? 'new'}
            patients={patients}
            doctors={doctorOptions}
            defaultValues={toFormValues(appointment)}
            submitLabel={isEditing ? 'Salvar' : 'Agendar'}
            isSubmitting={isPending}
            onSubmit={handleSubmit}
            onCancel={onClose}
          />
        </Box>
      </DialogContent>
    </Dialog>
  );
}
