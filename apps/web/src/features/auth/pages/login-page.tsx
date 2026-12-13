import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  InputAdornment,
  Paper,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  LocalHospital as LocalHospitalIcon,
  Mail as MailIcon,
  Lock as PasswordIcon,
  Send as SendIcon,
} from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../../../shared/api/errors';
import { getRedirectPathForRole } from '../../../shared/routing/role-access';
import { useLogin } from '../hooks/use-login';
import { loginSchema, type LoginFormValues } from '../schemas/auth-schema';

interface LocationState {
  from?: { pathname?: string };
}

export default function LoginPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state ?? {}) as LocationState;
  const { login, isPending } = useLogin();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(values: LoginFormValues) {
    try {
      const data = await login(values);
      const destination = getRedirectPathForRole(
        data.user.role,
        state.from?.pathname,
      );
      navigate(destination, { replace: true });
    } catch (error) {
      setError('root', { message: getApiErrorMessage(error) });
    }
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          maxWidth: isMobile ? '100%' : '40%',
          p: 4,
        }}
      >
        <Paper
          elevation={0}
          sx={{
            width: '100%',
            maxWidth: 400,
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            alignItems: 'center',
            bgcolor: 'transparent',
          }}
        >
          <Box>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1,
              }}
            >
              <LocalHospitalIcon fontSize="large" color="primary" />
              <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                ClinicFly
              </Typography>
            </Box>
            <Typography
              variant="body1"
              sx={{ textAlign: 'center' }}
              color="text.secondary"
            >
              Gestão clínica simples e eficiente
            </Typography>
          </Box>

          <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
            Faça seu login
          </Typography>

          {errors.root?.message && (
            <Alert severity="error" sx={{ width: '100%' }}>
              {errors.root.message}
            </Alert>
          )}

          <Box
            component="form"
            sx={{
              display: 'flex',
              flexDirection: 'column',
              width: '100%',
              gap: 2,
            }}
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            <TextField
              type="email"
              placeholder="E-mail"
              autoComplete="email"
              error={Boolean(errors.email)}
              helperText={errors.email?.message}
              fullWidth
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <MailIcon />
                    </InputAdornment>
                  ),
                },
                htmlInput: { 'aria-label': 'E-mail' },
              }}
              {...register('email')}
            />

            <TextField
              type="password"
              placeholder="Senha"
              autoComplete="current-password"
              error={Boolean(errors.password)}
              helperText={errors.password?.message}
              fullWidth
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <PasswordIcon />
                    </InputAdornment>
                  ),
                },
                htmlInput: { 'aria-label': 'Senha' },
              }}
              {...register('password')}
            />

            <Button
              type="submit"
              size="large"
              variant="contained"
              fullWidth
              endIcon={
                isPending ? (
                  <CircularProgress color="inherit" size={20} />
                ) : (
                  <SendIcon />
                )
              }
              disabled={isPending}
              sx={{ fontWeight: 600 }}
            >
              Entrar
            </Button>
          </Box>
        </Paper>
      </Box>

      {!isMobile && (
        <Box
          sx={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            flexDirection: 'column',
            gap: 2,
            p: 6,
          }}
        >
          <LocalHospitalIcon sx={{ fontSize: 120, opacity: 0.9 }} />
          <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
            ClinicFly
          </Typography>
          <Typography
            variant="body1"
            sx={{ opacity: 0.9, textAlign: 'center', maxWidth: 360 }}
          >
            Organize pacientes, consultas e prontuários em um só lugar.
          </Typography>
        </Box>
      )}
    </Box>
  );
}
