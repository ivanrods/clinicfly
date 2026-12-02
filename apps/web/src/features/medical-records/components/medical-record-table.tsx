import {
  Box,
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
import type { MedicalRecord } from '../types/medical-record-types';

function formatDate(value: string): string {
  const [year, month, day] = value.split('-');

  return year && month && day ? `${day}/${month}/${year}` : value;
}

function formatTime(value: string): string {
  return value.slice(0, 5);
}

function formatDateTime(value: string): string {
  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('pt-BR');
}

function TruncatedText({ value }: { value: string }) {
  return (
    <Tooltip title={value}>
      <Box
        component="span"
        sx={{
          display: 'block',
          maxWidth: 220,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {value}
      </Box>
    </Tooltip>
  );
}

interface MedicalRecordTableProps {
  medicalRecords: MedicalRecord[];
  onView?: (medicalRecord: MedicalRecord) => void;
  onEdit?: (medicalRecord: MedicalRecord) => void;
  onDelete?: (medicalRecord: MedicalRecord) => void;
  isDeletingId?: number | null;
}

export function MedicalRecordTable({
  medicalRecords,
  onView,
  onEdit,
  onDelete,
  isDeletingId = null,
}: MedicalRecordTableProps) {
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table sx={{ minWidth: 1280 }}>
        <TableHead>
          <TableRow>
            <TableCell>Atendimento</TableCell>
            <TableCell>Horário</TableCell>
            <TableCell>Paciente</TableCell>
            <TableCell>Médico</TableCell>
            <TableCell>Queixa principal</TableCell>
            <TableCell>Diagnóstico</TableCell>
            <TableCell>Criado em</TableCell>
            <TableCell align="right">Ações</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {medicalRecords.length === 0 && (
            <TableRow>
              <TableCell colSpan={8} align="center">
                Nenhum prontuário encontrado.
              </TableCell>
            </TableRow>
          )}

          {medicalRecords.map((medicalRecord) => (
            <TableRow key={medicalRecord.id} hover>
              <TableCell>
                {medicalRecord.appointment
                  ? formatDate(medicalRecord.appointment.date)
                  : `Agendamento #${medicalRecord.appointmentId}`}
              </TableCell>

              <TableCell>
                {medicalRecord.appointment
                  ? `${formatTime(medicalRecord.appointment.startTime)} – ${formatTime(
                      medicalRecord.appointment.endTime,
                    )}`
                  : '—'}
              </TableCell>

              <TableCell>
                {medicalRecord.patient?.name ??
                  `Paciente #${medicalRecord.patientId}`}
              </TableCell>

              <TableCell>
                {medicalRecord.doctor?.name ??
                  `Médico #${medicalRecord.doctorId}`}
              </TableCell>

              <TableCell>
                <TruncatedText value={medicalRecord.chiefComplaint} />
              </TableCell>

              <TableCell>
                <TruncatedText value={medicalRecord.diagnosis} />
              </TableCell>

              <TableCell>{formatDateTime(medicalRecord.createdAt)}</TableCell>

              <TableCell align="right">
                <Stack
                  direction="row"
                  spacing={0.5}
                  sx={{ justifyContent: 'flex-end' }}
                >
                  {onView && (
                    <Tooltip title="Ver detalhes">
                      <IconButton
                        aria-label={`Ver detalhes do prontuário ${medicalRecord.id}`}
                        onClick={() => onView(medicalRecord)}
                      >
                        <VisibilityOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}

                  {onEdit && (
                    <Tooltip title="Editar">
                      <IconButton
                        aria-label={`Editar prontuário ${medicalRecord.id}`}
                        onClick={() => onEdit(medicalRecord)}
                      >
                        <EditOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}

                  {onDelete && (
                    <Tooltip title="Excluir">
                      <span>
                        <IconButton
                          aria-label={`Excluir prontuário ${medicalRecord.id}`}
                          color="error"
                          disabled={isDeletingId === medicalRecord.id}
                          onClick={() => onDelete(medicalRecord)}
                        >
                          {isDeletingId === medicalRecord.id ? (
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
