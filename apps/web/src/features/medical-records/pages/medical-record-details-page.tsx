import { useState } from 'react';
import { Alert, Box, Button, CircularProgress, Stack } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { parseApiError } from '../../../shared/api/errors';
import { paths } from '../../../shared/routing/paths';
import { MedicalRecordDeleteDialog } from '../components/medical-record-delete-dialog';
import { MedicalRecordDetailsCard } from '../components/medical-record-details-card';
import { MedicalRecordFormDialog } from '../components/medical-record-form-dialog';
import { useDeleteMedicalRecord } from '../hooks/use-delete-medical-record';
import { useMedicalRecord } from '../hooks/use-medical-record';

export default function MedicalRecordDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const medicalRecordId = Number(id);
  const isValidId = Number.isInteger(medicalRecordId) && medicalRecordId > 0;

  const {
    data: medicalRecord,
    isLoading,
    isError,
    error,
  } = useMedicalRecord(isValidId ? medicalRecordId : undefined);

  const [isEditOpen, setEditOpen] = useState(false);
  const [isDeleteOpen, setDeleteOpen] = useState(false);

  const deleteMutation = useDeleteMedicalRecord();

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
    if (!medicalRecord) {
      return;
    }

    deleteMutation.mutate(medicalRecord.id, {
      onSuccess: () => {
        setDeleteOpen(false);
        navigate(paths.medicalRecords, { replace: true });
      },
    });
  }

  if (!isValidId) {
    return <Alert severity="error">Prontuário inválido.</Alert>;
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
          onClick={() => navigate(paths.medicalRecords)}
        >
          Voltar para prontuários
        </Button>
      </Stack>
    );
  }

  if (!medicalRecord) {
    return (
      <Stack spacing={2} sx={{ maxWidth: 560 }}>
        <Alert severity="warning">Prontuário não encontrado.</Alert>
        <Button
          sx={{ alignSelf: 'flex-start' }}
          onClick={() => navigate(paths.medicalRecords)}
        >
          Voltar para prontuários
        </Button>
      </Stack>
    );
  }

  return (
    <>
      <Stack spacing={2}>
        <Button
          sx={{ alignSelf: 'flex-start' }}
          onClick={() => navigate(paths.medicalRecords)}
        >
          Voltar
        </Button>

        <MedicalRecordDetailsCard
          medicalRecord={medicalRecord}
          isDeleting={deleteMutation.isPending}
          onEdit={() => setEditOpen(true)}
          onDelete={() => setDeleteOpen(true)}
        />
      </Stack>

      <MedicalRecordFormDialog
        open={isEditOpen}
        medicalRecord={medicalRecord}
        onClose={() => setEditOpen(false)}
      />

      <MedicalRecordDeleteDialog
        open={isDeleteOpen}
        medicalRecordId={medicalRecord.id}
        isPending={deleteMutation.isPending}
        error={deleteError}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
      />
    </>
  );
}
