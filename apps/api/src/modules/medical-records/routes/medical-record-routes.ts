import { Router } from 'express';
import medicalRecordController from '../controllers/medical-record-controller';
import authMiddleware from '../../../shared/middlewares/auth-middleware';

const router = Router();

router.use(authMiddleware);

router.get('/', medicalRecordController.getAll);
router.get('/:id', medicalRecordController.getById);
router.post('/', medicalRecordController.create);
router.patch('/:id', medicalRecordController.update);
router.delete('/:id', medicalRecordController.remove);

export default router;
