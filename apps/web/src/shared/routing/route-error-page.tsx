import { Box, Button, Stack, Typography } from '@mui/material';
import {
  isRouteErrorResponse,
  Link as RouterLink,
  useRouteError,
} from 'react-router-dom';
import { paths } from './paths';

export function RouteErrorPage() {
  const error = useRouteError();
  const status = isRouteErrorResponse(error) ? error.status : null;
  const message = isRouteErrorResponse(error)
    ? `${error.status} — ${error.statusText}`
    : 'Algo deu errado. Tente novamente.';

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        p: 3,
      }}
    >
      <Stack spacing={2} sx={{ alignItems: 'center', textAlign: 'center' }}>
        {status !== null && (
          <Typography variant="h1" sx={{ fontWeight: 'bold' }}>
            {status}
          </Typography>
        )}
        <Typography variant="h5">{message}</Typography>
        <Button component={RouterLink} to={paths.home} variant="contained">
          Voltar para o início
        </Button>
      </Stack>
    </Box>
  );
}
