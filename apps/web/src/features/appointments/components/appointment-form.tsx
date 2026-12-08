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
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { parseApiError } from '../../../shared/api/errors';
import type { Doctor } from '../../doctors/types/doctor-types';
import type { Patient } from '../../patients/types/patient-types';
import {
  appointmentFields,
  createAppointmentSchema,
  type AppointmentFormValues,
} from '../schemas/appointment-schema';
import {
  APPOINTMENT_STATUS_LABELS,
  APPOINTMENT_STATUSES,
} from '../types/appointment-types';

interface AppointmentFormProps {
  patients: Patient[];
  doctors: Doctor[];
  defaultValues?: Partial<AppointmentFormValues>;
  submitLabel?: string;
  isSubmitting?: boolean;
  restrictToStatusAndNotes?: boolean;
  onSubmit: (values: AppointmentFormValues) => void | Promise<void>;
  onCancel?: () => void;
}

export function AppointmentForm({
  patients,
  doctors,
  defaultValues,
  submitLabel = 'Salvar',
  isSubmitting = false,
  restrictToStatusAndNotes = false,
  onSubmit,
  onCancel,
}: AppointmentFormProps) {
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting: isFormSubmitting },
  } = useForm<AppointmentFormValues>({
    resolver: zodResolver(createAppointmentSchema),
    defaultValues: {
      patientId: 0,
      doctorId: 0,
      date: '',
      startTime: '',
      endTime: '',
      status: 'scheduled',
      reason: '',
      notes: '',
      ...defaultValues,
    },
  });

  const isBusy = isSubmitting || isFormSubmitting;

  async function handleFormSubmit(values: AppointmentFormValues) {
    try {
      await onSubmit(values);
    } catch (error) {
      const { message, fieldErrors } = parseApiError(error);
      const fieldNames = Object.keys(appointmentFields.shape);

      for (const [field, fieldMessage] of Object.entries(fieldErrors)) {
        if (fieldNames.includes(field)) {
          setError(field as keyof AppointmentFormValues, {
            message: fieldMessage,
          });
        }
      }

      if (Object.keys(fieldErrors).length === 0) {
        setError('root', { message });
      }
    }
  }

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(handleFormSubmit)}
      noValidate
      sx={{ maxWidth: 560 }}
    >
      <Stack spacing={2}>
        {errors.root?.message && (
          <Alert severity="error">{errors.root.message}</Alert>
        )}

        {restrictToStatusAndNotes && (
          <Alert severity="info">
            Como médico, você pode atualizar apenas o status e as observações da
            consulta.
          </Alert>
        )}

        <Controller
          name="patientId"
          control={control}
          render={({ field, fieldState }) => (
            <FormControl
              fullWidth
              error={Boolean(fieldState.error)}
              disabled={restrictToStatusAndNotes}
            >
              <InputLabel id="appointment-patient-label">Paciente</InputLabel>
              <Select
                {...field}
                labelId="appointment-patient-label"
                label="Paciente"
                value={field.value || ''}
              >
                <MenuItem value="" disabled>
                  Selecione
                </MenuItem>
                {patients.map((patient) => (
                  <MenuItem key={patient.id} value={patient.id}>
                    {patient.name}
                  </MenuItem>
                ))}
                {restrictToStatusAndNotes &&
                  field.value &&
                  !patients.some((p) => p.id === field.value) && (
                    <MenuItem value={field.value}>
                      Paciente #{field.value}
                    </MenuItem>
                  )}
              </Select>
              <FormHelperText>{fieldState.error?.message}</FormHelperText>
            </FormControl>
          )}
        />

        <Controller
          name="doctorId"
          control={control}
          render={({ field, fieldState }) => (
            <FormControl
              fullWidth
              error={Boolean(fieldState.error)}
              disabled={restrictToStatusAndNotes}
            >
              <InputLabel id="appointment-doctor-label">Médico</InputLabel>
              <Select
                {...field}
                labelId="appointment-doctor-label"
                label="Médico"
                value={field.value || ''}
              >
                <MenuItem value="" disabled>
                  Selecione
                </MenuItem>
                {doctors.map((doctor) => (
                  <MenuItem key={doctor.id} value={doctor.id}>
                    {doctor.name} — {doctor.specialty}
                  </MenuItem>
                ))}
                {restrictToStatusAndNotes &&
                  field.value &&
                  !doctors.some((d) => d.id === field.value) && (
                    <MenuItem value={field.value}>Médico #{field.value}</MenuItem>
                  )}
              </Select>
              <FormHelperText>{fieldState.error?.message}</FormHelperText>
            </FormControl>
          )}
        />

        <TextField
          label="Data"
          type="date"
          fullWidth
          slotProps={{ inputLabel: { shrink: true } }}
          error={Boolean(errors.date)}
          helperText={errors.date?.message}
          disabled={restrictToStatusAndNotes}
          {...register('date')}
        />

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField
            label="Início"
            type="time"
            fullWidth
            slotProps={{ inputLabel: { shrink: true } }}
            error={Boolean(errors.startTime)}
            helperText={errors.startTime?.message}
            disabled={restrictToStatusAndNotes}
            {...register('startTime')}
          />

          <TextField
            label="Fim"
            type="time"
            fullWidth
            slotProps={{ inputLabel: { shrink: true } }}
            error={Boolean(errors.endTime)}
            helperText={errors.endTime?.message}
            disabled={restrictToStatusAndNotes}
            {...register('endTime')}
          />
        </Stack>

        <Controller
          name="status"
          control={control}
          render={({ field, fieldState }) => (
            <FormControl fullWidth error={Boolean(fieldState.error)}>
              <InputLabel id="appointment-status-label">Status</InputLabel>
              <Select
                {...field}
                labelId="appointment-status-label"
                label="Status"
                value={field.value ?? ''}
              >
                {APPOINTMENT_STATUSES.map((status) => (
                  <MenuItem key={status} value={status}>
                    {APPOINTMENT_STATUS_LABELS[status]}
                  </MenuItem>
                ))}
              </Select>
              <FormHelperText>{fieldState.error?.message}</FormHelperText>
            </FormControl>
          )}
        />

        <TextField
          label="Motivo"
          multiline
          rows={2}
          fullWidth
          error={Boolean(errors.reason)}
          helperText={errors.reason?.message}
          slotProps={{ htmlInput: { maxLength: 500 } }}
          disabled={restrictToStatusAndNotes}
          {...register('reason')}
        />

        <TextField
          label="Observações"
          multiline
          rows={3}
          fullWidth
          error={Boolean(errors.notes)}
          helperText={errors.notes?.message}
          slotProps={{ htmlInput: { maxLength: 1000 } }}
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
