import { Box, Button, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { paths } from '../shared/routing/paths';

export function NotFoundPage() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        p: 3,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
          textAlign: 'center',
        }}
      >
        <Typography variant="h1" sx={{ fontWeight: 'bold' }}>
          404
        </Typography>
        <Typography variant="h5">Página não encontrada</Typography>
        <Typography color="text.secondary">
          O endereço acessado não existe.
        </Typography>
        <Button component={RouterLink} to={paths.home} variant="contained">
          Voltar para o início
        </Button>
      </Box>
    </Box>
  );
}
