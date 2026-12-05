import { Router } from 'express';
import medicalRecordController from '../controllers/medical-record-controller';
import authMiddleware from '../../../shared/middlewares/auth-middleware';
import { authorize } from '../../../shared/middlewares/authorize-middleware';
import { requireDoctorProfile } from '../../../shared/middlewares/require-doctor-profile';

const router = Router();

router.use(authMiddleware);
router.use(authorize('DOCTOR'));
router.use(requireDoctorProfile);

router.get('/', medicalRecordController.getAll);
router.get('/:id', medicalRecordController.getById);
router.post('/', medicalRecordController.create);
router.patch('/:id', medicalRecordController.update);
router.delete('/:id', medicalRecordController.remove);

export default router;
