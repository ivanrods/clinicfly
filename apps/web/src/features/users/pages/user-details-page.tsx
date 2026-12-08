import { useState } from 'react';
import { Alert, Box, Button, CircularProgress, Stack } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { parseApiError } from '../../../shared/api/errors';
import { paths } from '../../../shared/routing/paths';
import { UserDeleteDialog } from '../components/user-delete-dialog';
import { UserDetailsCard } from '../components/user-details-card';
import { UserFormDialog } from '../components/user-form-dialog';
import { useDeleteUser } from '../hooks/use-delete-user';
import { useUser } from '../hooks/use-user';

export default function UserDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const userId = Number(id);
  const isValidId = Number.isInteger(userId) && userId > 0;

  const {
    data: user,
    isLoading,
    isError,
    error,
  } = useUser(isValidId ? userId : undefined);

  const [isEditOpen, setEditOpen] = useState(false);
  const [isDeleteOpen, setDeleteOpen] = useState(false);

  const deleteMutation = useDeleteUser();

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
    if (!user) {
      return;
    }

    deleteMutation.mutate(user.id, {
      onSuccess: () => {
        setDeleteOpen(false);
        navigate(paths.users, { replace: true });
      },
    });
  }

  if (!isValidId) {
    return <Alert severity="error">Usuário inválido.</Alert>;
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
          onClick={() => navigate(paths.users)}
        >
          Voltar para usuários
        </Button>
      </Stack>
    );
  }

  if (!user) {
    return (
      <Stack spacing={2} sx={{ maxWidth: 560 }}>
        <Alert severity="warning">Usuário não encontrado.</Alert>
        <Button
          sx={{ alignSelf: 'flex-start' }}
          onClick={() => navigate(paths.users)}
        >
          Voltar para usuários
        </Button>
      </Stack>
    );
  }

  return (
    <>
      <Stack spacing={2}>
        <Button
          sx={{ alignSelf: 'flex-start' }}
          onClick={() => navigate(paths.users)}
        >
          Voltar
        </Button>

        <UserDetailsCard
          user={user}
          isDeleting={deleteMutation.isPending}
          onEdit={() => setEditOpen(true)}
          onDelete={() => setDeleteOpen(true)}
        />
      </Stack>

      <UserFormDialog
        open={isEditOpen}
        user={user}
        onClose={() => setEditOpen(false)}
      />

      <UserDeleteDialog
        open={isDeleteOpen}
        userName={user.name}
        isPending={deleteMutation.isPending}
        error={deleteError}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
      />
    </>
  );
}
