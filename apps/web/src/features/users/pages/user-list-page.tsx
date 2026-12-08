import { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { parseApiError } from '../../../shared/api/errors';
import { paths } from '../../../shared/routing/paths';
import { UserDeleteDialog } from '../components/user-delete-dialog';
import { UserFormDialog } from '../components/user-form-dialog';
import { UserTable } from '../components/user-table';
import { useDeleteUser } from '../hooks/use-delete-user';
import { useUsers } from '../hooks/use-users';
import { USER_ROLE_LABELS, type User } from '../types/user-types';

export default function UserListPage() {
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);

  const { data: users = [], isLoading, isError, error } = useUsers();
  const deleteMutation = useDeleteUser();

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) {
      return users;
    }

    return users.filter((user) => {
      const roleLabel = USER_ROLE_LABELS[user.role].toLowerCase();

      return [user.name, user.email, user.role.toLowerCase(), roleLabel].some(
        (value) => value.toLowerCase().includes(term),
      );
    });
  }, [users, search]);

  const deleteError = deleteMutation.error
    ? parseApiError(deleteMutation.error).message
    : null;

  function closeDeleteDialog() {
    if (deleteMutation.isPending) {
      return;
    }

    deleteMutation.reset();
    setDeletingUser(null);
  }

  function confirmDelete() {
    if (!deletingUser) {
      return;
    }

    deleteMutation.mutate(deletingUser.id, {
      onSuccess: () => setDeletingUser(null),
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
          <Typography variant="h4">Usuários</Typography>

          <Button variant="contained" onClick={() => setCreateOpen(true)}>
            Novo usuário
          </Button>
        </Stack>

        <TextField
          label="Buscar por nome, e-mail ou papel"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          fullWidth
        />

        <UserTable
          users={filteredUsers}
          onView={(user) => navigate(paths.userDetails(String(user.id)))}
          onEdit={(user) => setEditingUser(user)}
          onDelete={(user) => setDeletingUser(user)}
          isDeletingId={
            deleteMutation.isPending ? (deleteMutation.variables ?? null) : null
          }
        />
      </Stack>

      <UserFormDialog
        open={isCreateOpen}
        onClose={() => setCreateOpen(false)}
        onSaved={(user) => navigate(paths.userDetails(String(user.id)))}
      />

      <UserFormDialog
        open={Boolean(editingUser)}
        user={editingUser}
        onClose={() => setEditingUser(null)}
      />

      <UserDeleteDialog
        open={Boolean(deletingUser)}
        userName={deletingUser?.name}
        isPending={deleteMutation.isPending}
        error={deleteError}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
      />
    </>
  );
}
