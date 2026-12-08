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
import {
  createUserFormSchema,
  editUserFormSchema,
  type UserFormValues,
} from '../schemas/user-schema';
import { USER_ROLE_LABELS, USER_ROLES } from '../types/user-types';

interface UserFormProps {
  defaultValues?: Partial<UserFormValues>;
  isEditing?: boolean;
  submitLabel?: string;
  isSubmitting?: boolean;
  onSubmit: (values: UserFormValues) => void | Promise<void>;
  onCancel?: () => void;
}

export function UserForm({
  defaultValues,
  isEditing = false,
  submitLabel = 'Salvar',
  isSubmitting = false,
  onSubmit,
  onCancel,
}: UserFormProps) {
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting: isFormSubmitting },
  } = useForm<UserFormValues>({
    resolver: zodResolver(
      isEditing ? editUserFormSchema : createUserFormSchema,
    ),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      role: 'RECEPTIONIST',
      ...defaultValues,
    },
  });

  const isBusy = isSubmitting || isFormSubmitting;

  async function handleFormSubmit(values: UserFormValues) {
    try {
      await onSubmit(values);
    } catch (error) {
      const { message, fieldErrors } = parseApiError(error);
      const fieldNames: Array<keyof UserFormValues> = [
        'name',
        'email',
        'password',
        'role',
      ];

      for (const [field, fieldMessage] of Object.entries(fieldErrors)) {
        if (fieldNames.includes(field as keyof UserFormValues)) {
          setError(field as keyof UserFormValues, {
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

        <TextField
          label="Nome"
          autoComplete="name"
          fullWidth
          error={Boolean(errors.name)}
          helperText={errors.name?.message}
          {...register('name')}
        />

        <TextField
          label="E-mail"
          type="email"
          autoComplete="email"
          fullWidth
          error={Boolean(errors.email)}
          helperText={errors.email?.message}
          {...register('email')}
        />

        <TextField
          label="Senha"
          type="password"
          autoComplete={isEditing ? 'new-password' : 'new-password'}
          fullWidth
          error={Boolean(errors.password)}
          helperText={
            errors.password?.message ??
            (isEditing
              ? 'Deixe em branco para manter a senha atual.'
              : 'Mínimo de 6 caracteres.')
          }
          {...register('password')}
        />

        <Controller
          name="role"
          control={control}
          render={({ field, fieldState }) => (
            <FormControl fullWidth error={Boolean(fieldState.error)}>
              <InputLabel id="user-role-label">Papel</InputLabel>
              <Select
                {...field}
                labelId="user-role-label"
                label="Papel"
                value={field.value ?? ''}
              >
                {USER_ROLES.map((role) => (
                  <MenuItem key={role} value={role}>
                    {USER_ROLE_LABELS[role]}
                  </MenuItem>
                ))}
              </Select>
              <FormHelperText>{fieldState.error?.message}</FormHelperText>
            </FormControl>
          )}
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
