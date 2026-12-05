import type { Request, Response } from 'express';
import authService from '../services/auth-service';
import { loginSchema } from '../validation/auth-validation';

class authController {
  async login(req: Request, res: Response) {
    const data = loginSchema.parse(req.body);
    const result = await authService.login(data.email, data.password);

    return res.status(200).json(result);
  }
}

export default new authController();
