import 'dotenv/config';
import querystring from 'node:querystring';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import authRoutes from './modules/auth/routes/auth-routes';
import patientRoutes from './modules/patients/routes/patient-routes';
import { errorMiddleware } from './shared/middlewares/error-middleware';
import { sanitizeQuery, xssSanitize } from './shared/middlewares/xss-sanitize';
import { doctorRoutes } from './modules/doctors';
import { appointmentRoutes } from './modules/appointments';
import { medicalRecordRoutes } from './modules/medical-records';
import { userRoutes } from './modules/users';
import './shared/database/models/associations';

const app = express();

const port = Number(process.env.PORT) || 3000;
const corsOrigin = process.env.CORS_ORIGIN ?? 'http://localhost:5173';

const trustProxy = process.env.TRUST_PROXY;

if (trustProxy === 'true') {
  app.set('trust proxy', 1);
} else if (trustProxy) {
  const hops = Number(trustProxy);
  app.set('trust proxy', Number.isInteger(hops) ? hops : trustProxy);
}

app.set('query parser', (rawQuery: string) =>
  sanitizeQuery(querystring.parse(rawQuery)),
);

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  limit: 300,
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

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use(apiLimiter);
app.use(express.json({ limit: '10kb' }));
app.use(xssSanitize);

app.use('/login', authLimiter);
app.use(authRoutes);
app.use('/users', userRoutes);
app.use('/patients', patientRoutes);
app.use('/doctors', doctorRoutes);
app.use('/appointments', appointmentRoutes);
app.use('/medical-records', medicalRecordRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: 'Rota não encontrada' });
});

app.use(errorMiddleware);

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
