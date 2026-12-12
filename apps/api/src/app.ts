import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import hpp from 'hpp';
import rateLimit from 'express-rate-limit';
import authRoutes from './modules/auth/routes/auth-routes';
import patientRoutes from './modules/patients/routes/patient-routes';
import { errorMiddleware } from './shared/middlewares/error-middleware';
import { xssSanitize } from './shared/middlewares/xss-sanitize';
import { doctorRoutes } from './modules/doctors';
import { appointmentRoutes } from './modules/appointments';
import { medicalRecordRoutes } from './modules/medical-records';
import { userRoutes } from './modules/users';
import './shared/database/models/associations';

const app = express();

const corsOrigin = process.env.CORS_ORIGIN ?? 'http://localhost:5173';

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Muitas requisições. Tente novamente mais tarde.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    message: 'Muitas tentativas de autenticação. Tente novamente mais tarde.',
  },
});

app.disable('x-powered-by');
app.use(helmet());
app.use(
  cors({
    origin: corsOrigin,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);
app.use(express.json({ limit: '10kb' }));
app.use(hpp());
app.use(xssSanitize);
app.use(apiLimiter);

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/login', authLimiter);
app.use(authRoutes);
app.use('/users', userRoutes);
app.use('/patients', patientRoutes);
app.use('/doctors', doctorRoutes);
app.use('/appointments', appointmentRoutes);
app.use('/medical-records', medicalRecordRoutes);
app.use(errorMiddleware);

app.listen(3000, () => {
  console.log('Server is running on port 3000');
});
