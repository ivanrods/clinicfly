import type { Request, Response } from 'express';
import { toUserResponse } from '../mappers/user-mapper';
import userService from '../services/user-service';
import {
  createUserSchema,
  updateUserSchema,
  userIdSchema,
} from '../validation/user-validation';

class UserController {
  async getById(req: Request, res: Response) {
    const userId = userIdSchema.parse(req.params.id);
    const user = await userService.getUserById(userId);

    if (!user) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }

    return res.status(200).json(toUserResponse(user));
  }

  async getAll(_req: Request, res: Response) {
    const users = await userService.getAllUsers();

    return res.status(200).json(users.map((user) => toUserResponse(user)));
  }

  async create(req: Request, res: Response) {
    const data = createUserSchema.parse(req.body);
    const user = await userService.createUser(data);

    return res.status(201).json(toUserResponse(user));
  }

  async update(req: Request, res: Response) {
    const userId = userIdSchema.parse(req.params.id);
    const data = updateUserSchema.parse(req.body);

    const user = await userService.updateUser(userId, data, req.user!.id);
    if (!user) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }

    return res.status(200).json(toUserResponse(user));
  }

  async remove(req: Request, res: Response) {
    const userId = userIdSchema.parse(req.params.id);
    const deleted = await userService.deleteUser(userId, req.user!.id);

    if (!deleted) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }

    return res.status(204).send();
  }
}

export default new UserController();
