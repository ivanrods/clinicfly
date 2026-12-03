import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { parseApiError } from '../../../shared/api/errors';
import { paths } from '../../../shared/routing/paths';
import { useAppointments } from '../../appointments/hooks/use-appointments';
import type { Appointment } from '../../appointments/types/appointment-types';
import { useDoctors } from '../../doctors/hooks/use-doctors';
import { usePatients } from '../../patients/hooks/use-patients';
import { MedicalRecordDeleteDialog } from '../components/medical-record-delete-dialog';
import { MedicalRecordFormDialog } from '../components/medical-record-form-dialog';
import { MedicalRecordTable } from '../components/medical-record-table';
import { useDeleteMedicalRecord } from '../hooks/use-delete-medical-record';
import { useMedicalRecords } from '../hooks/use-medical-records';
import type {
  MedicalRecord,
  MedicalRecordFilters,
} from '../types/medical-record-types';

export default function MedicalRecordListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState<MedicalRecordFilters>({});
  const [search, setSearch] = useState('');
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [createAppointment, setCreateAppointment] =
    useState<Appointment | null>(null);
  const [editingMedicalRecord, setEditingMedicalRecord] =
    useState<MedicalRecord | null>(null);
  const [deletingMedicalRecord, setDeletingMedicalRecord] =
    useState<MedicalRecord | null>(null);

  const {
    data: medicalRecords = [],
    isLoading,
    isError,
    error,
  } = useMedicalRecords(filters);
  const { data: doctors = [] } = useDoctors();
  const { data: patients = [] } = usePatients();
  const { data: appointments = [] } = useAppointments();
  const deleteMutation = useDeleteMedicalRecord();

  // Deep link opcional: /medical-records?appointmentId=123
  const appointmentIdParam = searchParams.get('appointmentId');
  const appointmentIdFromQuery = Number(appointmentIdParam);
  const hasValidAppointmentId =
    appointmentIdParam !== null &&
    Number.isInteger(appointmentIdFromQuery) &&
    appointmentIdFromQuery > 0;

  const queriedAppointment = hasValidAppointmentId
    ? (appointments.find((item) => item.id === appointmentIdFromQuery) ?? null)
    : null;

  useEffect(() => {
    if (!queriedAppointment) {
      return;
    }

    setCreateAppointment(queriedAppointment);
    setCreateOpen(true);
    setSearchParams({}, { replace: true });
  }, [queriedAppointment, setSearchParams]);

  function updateFilters(patch: Partial<MedicalRecordFilters>) {
    setFilters((current) => ({ ...current, ...patch }));
  }

  function openCreateDialog() {
    setCreateAppointment(null);
    setCreateOpen(true);
  }

  function closeCreateDialog() {
    setCreateOpen(false);
    setCreateAppointment(null);
  }

  const filteredMedicalRecords = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) {
      return medicalRecords;
    }

    return medicalRecords.filter((medicalRecord) =>
      [
        medicalRecord.patient?.name ?? '',
        medicalRecord.doctor?.name ?? '',
        medicalRecord.chiefComplaint,
        medicalRecord.diagnosis,
        medicalRecord.notes ?? '',
        String(medicalRecord.id),
      ].some((value) => value.toLowerCase().includes(term)),
    );
  }, [medicalRecords, search]);

  const deleteError = deleteMutation.error
    ? parseApiError(deleteMutation.error).message
    : null;

  function closeDeleteDialog() {
    if (deleteMutation.isPending) {
      return;
    }

    deleteMutation.reset();
    setDeletingMedicalRecord(null);
  }

  function confirmDelete() {
    if (!deletingMedicalRecord) {
      return;
    }

    deleteMutation.mutate(deletingMedicalRecord.id, {
      onSuccess: () => setDeletingMedicalRecord(null),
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
          <Typography variant="h4">Prontuários</Typography>

          <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
            <Button
              onClick={() => {
                setFilters({});
                setSearch('');
              }}
            >
              Limpar filtros
            </Button>

            <Button variant="contained" onClick={openCreateDialog}>
              Novo prontuário
            </Button>
          </Stack>
        </Stack>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(4, 1fr)',
            },
            gap: 2,
          }}
        >
          <TextField
            select
            label="Médico"
            fullWidth
            value={filters.doctorId ?? ''}
            onChange={(event) =>
              updateFilters({
                doctorId: event.target.value
                  ? Number(event.target.value)
                  : undefined,
              })
            }
          >
            <MenuItem value="">Todos</MenuItem>
            {doctors.map((doctor) => (
              <MenuItem key={doctor.id} value={doctor.id}>
                {doctor.name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Paciente"
            fullWidth
            value={filters.patientId ?? ''}
            onChange={(event) =>
              updateFilters({
                patientId: event.target.value
                  ? Number(event.target.value)
                  : undefined,
              })
            }
          >
            <MenuItem value="">Todos</MenuItem>
            {patients.map((patient) => (
              <MenuItem key={patient.id} value={patient.id}>
                {patient.name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="Criado de"
            type="date"
            fullWidth
            slotProps={{ inputLabel: { shrink: true } }}
            value={filters.startDate ?? ''}
            onChange={(event) =>
              updateFilters({
                startDate: event.target.value || undefined,
              })
            }
          />

          <TextField
            label="Criado até"
            type="date"
            fullWidth
            slotProps={{ inputLabel: { shrink: true } }}
            value={filters.endDate ?? ''}
            onChange={(event) =>
              updateFilters({
                endDate: event.target.value || undefined,
              })
            }
          />
        </Box>

        <TextField
          label="Buscar por paciente, médico, queixa, diagnóstico ou número"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          fullWidth
        />

        <MedicalRecordTable
          medicalRecords={filteredMedicalRecords}
          onView={(medicalRecord) =>
            navigate(paths.medicalRecordDetails(medicalRecord.id))
          }
          onEdit={(medicalRecord) => setEditingMedicalRecord(medicalRecord)}
          onDelete={(medicalRecord) => setDeletingMedicalRecord(medicalRecord)}
          isDeletingId={
            deleteMutation.isPending ? (deleteMutation.variables ?? null) : null
          }
        />
      </Stack>

      <MedicalRecordFormDialog
        open={isCreateOpen}
        appointment={createAppointment}
        onClose={closeCreateDialog}
        onSaved={(medicalRecord) =>
          navigate(paths.medicalRecordDetails(medicalRecord.id))
        }
      />

      <MedicalRecordFormDialog
        open={Boolean(editingMedicalRecord)}
        medicalRecord={editingMedicalRecord}
        onClose={() => setEditingMedicalRecord(null)}
      />

      <MedicalRecordDeleteDialog
        open={Boolean(deletingMedicalRecord)}
        medicalRecordId={deletingMedicalRecord?.id}
        isPending={deleteMutation.isPending}
        error={deleteError}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
      />
    </>
  );
}
