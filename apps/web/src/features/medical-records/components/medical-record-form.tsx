import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Box,
  Button,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { parseApiError } from '../../../shared/api/errors';
import type { Appointment } from '../../appointments/types/appointment-types';
import {
  createMedicalRecordSchema,
  medicalRecordFormFields,
  type MedicalRecordFormValues,
} from '../schemas/medical-record-schema';

function formatDate(value: string): string {
  const [year, month, day] = value.split('-');

  return year && month && day ? `${day}/${month}/${year}` : value;
}

function formatTime(value: string): string {
  return value.slice(0, 5);
}

function formatAppointmentLabel(appointment: Appointment): string {
  const patientName =
    appointment.patient?.name ?? `Paciente #${appointment.patientId}`;
  const doctorName =
    appointment.doctor?.name ?? `Médico #${appointment.doctorId}`;

  return `${formatDate(appointment.date)} ${formatTime(
    appointment.startTime,
  )} — ${patientName} / ${doctorName}`;
}

function AppointmentSummary({ appointment }: { appointment: Appointment }) {
  return (
    <Box
      sx={{
        border: 1,
        borderColor: 'divider',
        borderRadius: 1,
        p: 2,
      }}
    >
      <Stack spacing={0.5}>
        <Typography variant="subtitle2">Agendamento</Typography>

        <Typography variant="body2">
          {formatDate(appointment.date)} · {formatTime(appointment.startTime)} –{' '}
          {formatTime(appointment.endTime)}
        </Typography>

        <Typography variant="body2">
          Paciente:{' '}
          {appointment.patient?.name ?? `Paciente #${appointment.patientId}`}
        </Typography>

        <Typography variant="body2">
          Médico:{' '}
          {appointment.doctor?.name ?? `Médico #${appointment.doctorId}`}
        </Typography>
      </Stack>
    </Box>
  );
}

interface MedicalRecordFormProps {
  appointments: Appointment[];
  isEditing?: boolean;
  defaultValues?: Partial<MedicalRecordFormValues>;
  submitLabel?: string;
  isSubmitting?: boolean;
  onSubmit: (values: MedicalRecordFormValues) => void | Promise<void>;
  onCancel?: () => void;
}

export function MedicalRecordForm({
  appointments,
  isEditing = false,
  defaultValues,
  submitLabel = 'Salvar',
  isSubmitting = false,
  onSubmit,
  onCancel,
}: MedicalRecordFormProps) {
  const {
    register,
    control,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting: isFormSubmitting },
  } = useForm<MedicalRecordFormValues>({
    resolver: zodResolver(createMedicalRecordSchema),
    defaultValues: {
      appointmentId: 0,
      chiefComplaint: '',
      diagnosis: '',
      notes: '',
      ...defaultValues,
    },
  });

  const isBusy = isSubmitting || isFormSubmitting;
  const selectedAppointmentId = watch('appointmentId');
  const selectedAppointment =
    appointments.find(
      (appointment) => appointment.id === selectedAppointmentId,
    ) ?? null;

  async function handleFormSubmit(values: MedicalRecordFormValues) {
    try {
      await onSubmit(values);
    } catch (error) {
      const { message, fieldErrors } = parseApiError(error);
      const fieldNames = Object.keys(medicalRecordFormFields.shape);
      let hasMappedError = false;

      for (const [field, fieldMessage] of Object.entries(fieldErrors)) {
        if (fieldNames.includes(field)) {
          hasMappedError = true;
          setError(field as keyof MedicalRecordFormValues, {
            message: fieldMessage,
          });
        }
      }

      if (!hasMappedError) {
        setError('root', { message });
      }
    }
  }

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(handleFormSubmit)}
      noValidate
      sx={{ maxWidth: 640 }}
    >
      <Stack spacing={2}>
        {errors.root?.message && (
          <Alert severity="error">{errors.root.message}</Alert>
        )}

        {!isEditing && (
          <Controller
            name="appointmentId"
            control={control}
            render={({ field, fieldState }) => (
              <FormControl fullWidth error={Boolean(fieldState.error)}>
                <InputLabel id="medical-record-appointment-label">
                  Agendamento
                </InputLabel>
                <Select
                  {...field}
                  labelId="medical-record-appointment-label"
                  label="Agendamento"
                  value={field.value || ''}
                >
                  <MenuItem value="" disabled>
                    Selecione
                  </MenuItem>

                  {appointments.map((appointment) => (
                    <MenuItem key={appointment.id} value={appointment.id}>
                      {formatAppointmentLabel(appointment)}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>{fieldState.error?.message}</FormHelperText>
              </FormControl>
            )}
          />
        )}

        {selectedAppointment && (
          <AppointmentSummary appointment={selectedAppointment} />
        )}

        {isEditing &&
          !selectedAppointment &&
          Boolean(defaultValues?.appointmentId) && (
            <Alert severity="info">
              Agendamento #{defaultValues?.appointmentId}
            </Alert>
          )}

        <TextField
          label="Queixa principal"
          multiline
          rows={2}
          fullWidth
          error={Boolean(errors.chiefComplaint)}
          helperText={errors.chiefComplaint?.message}
          slotProps={{ htmlInput: { maxLength: 500 } }}
          {...register('chiefComplaint')}
        />

        <TextField
          label="Diagnóstico"
          multiline
          rows={3}
          fullWidth
          error={Boolean(errors.diagnosis)}
          helperText={errors.diagnosis?.message}
          slotProps={{ htmlInput: { maxLength: 2000 } }}
          {...register('diagnosis')}
        />

        <TextField
          label="Observações"
          multiline
          rows={4}
          fullWidth
          error={Boolean(errors.notes)}
          helperText={errors.notes?.message ?? 'Opcional'}
          slotProps={{ htmlInput: { maxLength: 4000 } }}
          {...register('notes')}
        />

        <Stack direction="row" spacing={2} sx={{ justifyContent: 'flex-end' }}>
          {onCancel && (
            <Button onClick={onCancel} disabled={isBusy}>
              Cancelar
            </Button>
          )}

          <Button type="submit" variant="contained" disabled={isBusy}>
            {isBusy ? 'Salvando...' : submitLabel}
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}
