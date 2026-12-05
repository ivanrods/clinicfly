import { Router } from 'express';
import authMiddleware from '../../../shared/middlewares/auth-middleware';
import { authorize } from '../../../shared/middlewares/authorize-middleware';
import userController from '../controllers/user-controller';

const router = Router();

router.use(authMiddleware);
router.use(authorize('ADMIN'));

router.get('/', userController.getAll);
router.get('/:id', userController.getById);
router.post('/', userController.create);
router.patch('/:id', userController.update);
router.delete('/:id', userController.remove);

export default router;
