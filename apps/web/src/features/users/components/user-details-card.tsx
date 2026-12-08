import { Box, Button, Chip, Paper, Stack, Typography } from '@mui/material';
import { USER_ROLE_LABELS, type User } from '../types/user-types';

function formatDateTime(value: string): string {
  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('pt-BR');
}

interface DetailItemProps {
  label: string;
  value: string;
}

function DetailItem({ label, value }: DetailItemProps) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body1">{value}</Typography>
    </Box>
  );
}

interface UserDetailsCardProps {
  user: User;
  isDeleting?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function UserDetailsCard({
  user,
  isDeleting = false,
  onEdit,
  onDelete,
}: UserDetailsCardProps) {
  const doctorLinkLabel =
    user.role === 'DOCTOR'
      ? user.doctorId
        ? `Vinculado (doctorId: ${user.doctorId})`
        : 'Sem vínculo'
      : 'Não se aplica';

  return (
    <Paper variant="outlined" sx={{ p: 3 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          mb: 3,
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
        }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Typography variant="h5">{user.name}</Typography>
          <Chip
            label={USER_ROLE_LABELS[user.role]}
            size="small"
            variant="outlined"
          />
        </Stack>

        <Stack direction="row" spacing={1}>
          {onEdit && (
            <Button variant="contained" onClick={onEdit} disabled={isDeleting}>
              Editar
            </Button>
          )}

          {onDelete && (
            <Button
              variant="outlined"
              color="error"
              onClick={onDelete}
              disabled={isDeleting}
            >
              {isDeleting ? 'Excluindo...' : 'Excluir'}
            </Button>
          )}
        </Stack>
      </Stack>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
          gap: 2,
        }}
      >
        <DetailItem label="Nome" value={user.name} />
        <DetailItem label="E-mail" value={user.email} />
        <DetailItem label="Papel" value={USER_ROLE_LABELS[user.role]} />
        <DetailItem label="Vínculo médico" value={doctorLinkLabel} />
        <DetailItem
          label="Cadastrado em"
          value={formatDateTime(user.createdAt)}
        />
        <DetailItem
          label="Atualizado em"
          value={formatDateTime(user.updatedAt)}
        />
      </Box>
    </Paper>
  );
}
