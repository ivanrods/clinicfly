import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import authRoutes from './modules/auth/routes/auth-routes';
import patientRoutes from './modules/patients/routes/patient-routes';
import { errorMiddleware } from './shared/middlewares/error-middleware';
import { doctorRoutes } from './modules/doctors';
import { appointmentRoutes } from './modules/appointments';
import { medicalRecordRoutes } from './modules/medical-records';
import { userRoutes } from './modules/users';
import './shared/database/models/associations';

const app = express();
app.use(express.json());
app.use(cors({ origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173' }));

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
