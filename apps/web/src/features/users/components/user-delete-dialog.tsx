import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';

interface UserDeleteDialogProps {
  open: boolean;
  userName?: string;
  isPending?: boolean;
  error?: string | null;
  onClose: () => void;
  onConfirm: () => void;
}

export function UserDeleteDialog({
  open,
  userName,
  isPending = false,
  error = null,
  onClose,
  onConfirm,
}: UserDeleteDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={isPending ? undefined : onClose}
      maxWidth="xs"
      fullWidth
    >
      <DialogTitle>Excluir usuário</DialogTitle>

      <DialogContent>
        <DialogContentText>
          Tem certeza que deseja excluir{' '}
          {userName ? `o usuário ${userName}` : 'este usuário'}? Esta ação não
          pode ser desfeita.
        </DialogContentText>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={isPending}>
          Cancelar
        </Button>
        <Button
          onClick={onConfirm}
          color="error"
          variant="contained"
          disabled={isPending}
        >
          {isPending ? 'Excluindo...' : 'Excluir'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
