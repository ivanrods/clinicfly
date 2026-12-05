import { Router } from 'express';
import appointmentController from '../controllers/appointment-controller';
import authMiddleware from '../../../shared/middlewares/auth-middleware';
import { authorize } from '../../../shared/middlewares/authorize-middleware';

const router = Router();

router.use(authMiddleware);

router.get(
  '/',
  authorize('ADMIN', 'RECEPTIONIST', 'DOCTOR'),
  appointmentController.getAll,
);
router.get(
  '/:id',
  authorize('ADMIN', 'RECEPTIONIST', 'DOCTOR'),
  appointmentController.getById,
);
router.post(
  '/',
  authorize('ADMIN', 'RECEPTIONIST'),
  appointmentController.create,
);
router.patch(
  '/:id',
  authorize('ADMIN', 'RECEPTIONIST', 'DOCTOR'),
  appointmentController.update,
);
router.delete(
  '/:id',
  authorize('ADMIN', 'RECEPTIONIST'),
  appointmentController.remove,
);

export default router;
