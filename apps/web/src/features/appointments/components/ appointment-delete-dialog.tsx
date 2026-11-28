import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';

interface AppointmentDeleteDialogProps {
  open: boolean;
  appointmentId?: number;
  isPending?: boolean;
  error?: string | null;
  onClose: () => void;
  onConfirm: () => void;
}

export function AppointmentDeleteDialog({
  open,
  appointmentId,
  isPending = false,
  error = null,
  onClose,
  onConfirm,
}: AppointmentDeleteDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={isPending ? undefined : onClose}
      maxWidth="xs"
      fullWidth
    >
      <DialogTitle>Excluir agendamento</DialogTitle>

      <DialogContent>
        <DialogContentText>
          Tem certeza que deseja excluir{' '}
          {appointmentId
            ? `o agendamento #${appointmentId}`
            : 'este agendamento'}
          ? Esta ação não pode ser desfeita.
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
