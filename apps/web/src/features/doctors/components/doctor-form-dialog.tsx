import { useMemo } from 'react';
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useUsers } from '../../users/hooks/use-users';
import { useCreateDoctor } from '../hooks/use-create-doctor';
import { useUpdateDoctor } from '../hooks/use-update-doctor';
import type { DoctorFormValues } from '../schemas/doctor-schema';
import type { Doctor } from '../types/doctor-types';
import { DoctorForm } from './doctor-form';

interface DoctorFormDialogProps {
  open: boolean;
  doctor?: Doctor | null;
  onClose: () => void;
  onSaved?: (doctor: Doctor) => void;
}

function toFormValues(doctor?: Doctor | null): Partial<DoctorFormValues> {
  if (!doctor) {
    return {
      userId: null,
    };
  }

  return {
    name: doctor.name,
    crm: doctor.crm,
    specialty: doctor.specialty,
    phone: doctor.phone ?? '',
    email: doctor.email,
    isActive: doctor.isActive,
    userId: doctor.userId ?? null,
  };
}

export function DoctorFormDialog({
  open,
  doctor = null,
  onClose,
  onSaved,
}: DoctorFormDialogProps) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const createMutation = useCreateDoctor();
  const updateMutation = useUpdateDoctor();
  const { data: users = [] } = useUsers();

  const isEditing = Boolean(doctor);
  const isPending = createMutation.isPending || updateMutation.isPending;

  const userOptions = useMemo(() => {
    return users.filter((user) => {
      if (user.role !== 'DOCTOR') {
        return false;
      }

      // Mostra usuários DOCTOR sem vínculo, ou o usuário já vinculado a este médico.
      return user.doctorId == null || user.doctorId === doctor?.id;
    });
  }, [users, doctor?.id]);

  async function handleSubmit(values: DoctorFormValues) {
    const payload = {
      name: values.name,
      crm: values.crm,
      specialty: values.specialty,
      phone: values.phone,
      email: values.email,
      userId: values.userId ?? null,
    };

    const saved = doctor
      ? await updateMutation.mutateAsync({
          id: doctor.id,
          payload: {
            ...payload,
            isActive: values.isActive,
          },
        })
      : await createMutation.mutateAsync(payload);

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
      <DialogTitle>{isEditing ? 'Editar médico' : 'Novo médico'}</DialogTitle>

      <DialogContent dividers>
        <Box sx={{ pt: 1 }}>
          <DoctorForm
            key={doctor?.id ?? 'new'}
            defaultValues={toFormValues(doctor)}
            showActiveToggle={isEditing}
            submitLabel={isEditing ? 'Salvar' : 'Cadastrar'}
            isSubmitting={isPending}
            userOptions={userOptions}
            onSubmit={handleSubmit}
            onCancel={onClose}
          />
        </Box>
      </DialogContent>
    </Dialog>
  );
}
