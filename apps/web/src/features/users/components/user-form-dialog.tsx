import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useCreateUser } from '../hooks/use-create-user';
import { useUpdateUser } from '../hooks/use-update-user';
import type { UserFormValues } from '../schemas/user-schema';
import type { UpdateUserPayload, User } from '../types/user-types';
import { UserForm } from './user-form';

interface UserFormDialogProps {
  open: boolean;
  user?: User | null;
  onClose: () => void;
  onSaved?: (user: User) => void;
}

function toFormValues(user?: User | null): UserFormValues {
  if (!user) {
    return {
      name: '',
      email: '',
      password: '',
      role: 'RECEPTIONIST',
    };
  }

  return {
    name: user.name,
    email: user.email,
    password: '',
    role: user.role,
  };
}

export function UserFormDialog({
  open,
  user = null,
  onClose,
  onSaved,
}: UserFormDialogProps) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();

  const isEditing = Boolean(user);
  const isPending = createMutation.isPending || updateMutation.isPending;

  async function handleSubmit(values: UserFormValues) {
    if (user) {
      const payload: UpdateUserPayload = {
        name: values.name,
        email: values.email,
        role: values.role,
      };

      if (values.password.trim()) {
        payload.password = values.password;
      }

      const saved = await updateMutation.mutateAsync({
        id: user.id,
        payload,
      });

      onSaved?.(saved);
      onClose();
      return;
    }

    const saved = await createMutation.mutateAsync({
      name: values.name,
      email: values.email,
      password: values.password,
      role: values.role,
    });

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
      <DialogTitle>{isEditing ? 'Editar usuário' : 'Novo usuário'}</DialogTitle>

      <DialogContent dividers>
        <Box sx={{ pt: 1 }}>
          <UserForm
            key={user?.id ?? 'new'}
            defaultValues={toFormValues(user)}
            isEditing={isEditing}
            submitLabel={isEditing ? 'Salvar' : 'Cadastrar'}
            isSubmitting={isPending}
            onSubmit={handleSubmit}
            onCancel={onClose}
          />
        </Box>
      </DialogContent>
    </Dialog>
  );
}
