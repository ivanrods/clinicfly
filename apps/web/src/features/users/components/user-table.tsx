import {
  Chip,
  CircularProgress,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
} from '@mui/material';
import DeleteOutlined from '@mui/icons-material/DeleteOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import { USER_ROLE_LABELS, type User } from '../types/user-types';

function getDoctorLinkLabel(user: User): string {
  if (user.role !== 'DOCTOR') {
    return '—';
  }

  return user.doctorId ? `Vinculado (#${user.doctorId})` : 'Sem vínculo';
}

interface UserTableProps {
  users: User[];
  onView?: (user: User) => void;
  onEdit?: (user: User) => void;
  onDelete?: (user: User) => void;
  isDeletingId?: number | null;
}

export function UserTable({
  users,
  onView,
  onEdit,
  onDelete,
  isDeletingId = null,
}: UserTableProps) {
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table sx={{ minWidth: 760 }}>
        <TableHead>
          <TableRow>
            <TableCell>Nome</TableCell>
            <TableCell>E-mail</TableCell>
            <TableCell>Papel</TableCell>
            <TableCell>Vínculo médico</TableCell>
            <TableCell align="right">Ações</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {users.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} align="center">
                Nenhum usuário encontrado.
              </TableCell>
            </TableRow>
          )}

          {users.map((user) => (
            <TableRow key={user.id} hover>
              <TableCell>{user.name}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>
                <Chip
                  label={USER_ROLE_LABELS[user.role]}
                  size="small"
                  variant="outlined"
                />
              </TableCell>
              <TableCell>{getDoctorLinkLabel(user)}</TableCell>
              <TableCell align="right">
                <Stack
                  direction="row"
                  spacing={0.5}
                  sx={{ justifyContent: 'flex-end' }}
                >
                  {onView && (
                    <Tooltip title="Ver detalhes">
                      <IconButton
                        aria-label={`Ver detalhes de ${user.name}`}
                        onClick={() => onView(user)}
                      >
                        <VisibilityOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}

                  {onEdit && (
                    <Tooltip title="Editar">
                      <IconButton
                        aria-label={`Editar ${user.name}`}
                        onClick={() => onEdit(user)}
                      >
                        <EditOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}

                  {onDelete && (
                    <Tooltip title="Excluir">
                      <span>
                        <IconButton
                          aria-label={`Excluir ${user.name}`}
                          color="error"
                          disabled={isDeletingId === user.id}
                          onClick={() => onDelete(user)}
                        >
                          {isDeletingId === user.id ? (
                            <CircularProgress size={18} />
                          ) : (
                            <DeleteOutlined fontSize="small" />
                          )}
                        </IconButton>
                      </span>
                    </Tooltip>
                  )}
                </Stack>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
