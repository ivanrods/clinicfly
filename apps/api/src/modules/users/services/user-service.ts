import bcrypt from 'bcrypt';
import type User from '../../../shared/database/models/user';
import { AppError } from '../../../shared/errors/app-error';
import type { CreateUserDTO } from '../dto/create-user-dto';
import type { UpdateUserDTO } from '../dto/update-user-dto';
import UserRepository from '../repository/user-repository';

class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async getUserById(userId: number): Promise<User | null> {
    return this.userRepository.findUserById(userId);
  }

  async getAllUsers(): Promise<User[]> {
    return this.userRepository.findAllUsers();
  }

  async createUser(userData: CreateUserDTO): Promise<User> {
    const emailInUse = await this.userRepository.findUserByEmail(
      userData.email,
    );

    if (emailInUse) {
      throw new AppError('E-mail já cadastrado', 409);
    }

    const hashedPassword = await bcrypt.hash(userData.password, 10);

    return this.userRepository.createUser({
      ...userData,
      password: hashedPassword,
    });
  }

  async updateUser(
    userId: number,
    updateData: UpdateUserDTO,
    actorId: number,
  ): Promise<User | null> {
    const user = await this.userRepository.findUserById(userId);
    if (!user) {
      return null;
    }

    if (updateData.email && updateData.email !== user.email) {
      const emailInUse = await this.userRepository.findUserByEmail(
        updateData.email,
      );
      if (emailInUse) {
        throw new AppError('E-mail já cadastrado', 409);
      }
    }

    if (
      user.role === 'ADMIN' &&
      updateData.role !== undefined &&
      updateData.role !== 'ADMIN'
    ) {
      if (userId === actorId) {
        throw new AppError('Não é possível rebaixar o próprio usuário', 409);
      }

      const adminCount = await this.userRepository.countAdmins();
      if (adminCount <= 1) {
        throw new AppError(
          'Não é possível remover o último administrador',
          409,
        );
      }
    }

    const dataToUpdate: UpdateUserDTO = { ...updateData };

    if (updateData.password) {
      dataToUpdate.password = await bcrypt.hash(updateData.password, 10);
    }

    return this.userRepository.updateUser(userId, dataToUpdate);
  }

  async deleteUser(userId: number, actorId: number): Promise<boolean> {
    if (userId === actorId) {
      throw new AppError('Não é possível remover o próprio usuário', 409);
    }

    const user = await this.userRepository.findUserById(userId);
    if (!user) {
      return false;
    }

    if (user.role === 'ADMIN') {
      const adminCount = await this.userRepository.countAdmins();
      if (adminCount <= 1) {
        throw new AppError(
          'Não é possível remover o último administrador',
          409,
        );
      }
    }

    return this.userRepository.deleteUser(userId);
  }
}

export { UserService };
export default new UserService(new UserRepository());
