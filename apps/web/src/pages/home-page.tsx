import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../features/auth/hooks/use-auth';
import { paths } from '../shared/routing/paths';
import { ROLE_LABELS } from '../shared/routing/role-access';

interface HomeAction {
  label: string;
  to: string;
  variant?: 'contained' | 'outlined';
}

export default function HomePage() {
  const { role, isDoctor, doctorId } = useAuth();

  const actions: HomeAction[] = [];

  if (role === 'ADMIN') {
    actions.push(
      { label: 'Usuários', to: paths.users, variant: 'contained' },
      { label: 'Pacientes', to: paths.patients, variant: 'outlined' },
      { label: 'Médicos', to: paths.doctors, variant: 'outlined' },
      { label: 'Consultas', to: paths.appointments, variant: 'outlined' },
    );
  }

  if (role === 'RECEPTIONIST') {
    actions.push(
      { label: 'Pacientes', to: paths.patients, variant: 'contained' },
      { label: 'Consultas', to: paths.appointments, variant: 'outlined' },
    );
  }

  if (role === 'DOCTOR') {
    actions.push(
      { label: 'Minha Agenda', to: paths.appointments, variant: 'contained' },
      { label: 'Pacientes (leitura)', to: paths.patients, variant: 'outlined' },
      { label: 'Prontuários', to: paths.medicalRecords, variant: 'outlined' },
    );
  }

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" gutterBottom>
        ClinicFly
      </Typography>

      <Typography color="text.secondary" sx={{ mb: 3 }}>
        {role
          ? `Área autenticada (${ROLE_LABELS[role]}). Acesse os módulos disponíveis para o seu perfil.`
          : 'Área autenticada.'}
      </Typography>

      {isDoctor && !doctorId && (
        <Alert severity="warning" sx={{ mb: 3, maxWidth: 720 }}>
          Seu usuário médico não está vinculado a um cadastro de médico. A agenda
          e os prontuários ficarão indisponíveis até o vínculo ser feito por um
          administrador.
        </Alert>
      )}

      <Stack direction="row" spacing={2} useFlexGap sx={{ flexWrap: 'wrap' }}>
        {actions.map((action) => (
          <Button
            key={action.to + action.label}
            component={RouterLink}
            to={action.to}
            variant={action.variant ?? 'outlined'}
          >
            {action.label}
          </Button>
        ))}
      </Stack>
    </Box>
  );
}
