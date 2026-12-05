import { Router } from 'express';
import patientController from '../controllers/patient-controller';
import authMiddleware from '../../../shared/middlewares/auth-middleware';
import { authorize } from '../../../shared/middlewares/authorize-middleware';

const router = Router();

router.use(authMiddleware);

router.get(
  '/',
  authorize('ADMIN', 'RECEPTIONIST', 'DOCTOR'),
  patientController.getAll,
);
router.get(
  '/:id',
  authorize('ADMIN', 'RECEPTIONIST', 'DOCTOR'),
  patientController.getById,
);
router.post('/', authorize('ADMIN', 'RECEPTIONIST'), patientController.create);
router.patch(
  '/:id',
  authorize('ADMIN', 'RECEPTIONIST'),
  patientController.update,
);
router.delete(
  '/:id',
  authorize('ADMIN', 'RECEPTIONIST'),
  patientController.remove,
);

export default router;
