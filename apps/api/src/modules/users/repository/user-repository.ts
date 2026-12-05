import User from '../../../shared/database/models/user';
import type { CreateUserDTO } from '../dto/create-user-dto';
import type { UpdateUserDTO } from '../dto/update-user-dto';

class UserRepository {
  async createUser(userData: CreateUserDTO): Promise<User> {
    return User.create(userData);
  }

  async findAllUsers(): Promise<User[]> {
    return User.findAll({
      order: [['name', 'ASC']],
    });
  }

  async findUserById(id: number): Promise<User | null> {
    return User.findByPk(id);
  }

  async findUserByEmail(email: string): Promise<User | null> {
    return User.findOne({ where: { email } });
  }

  async updateUser(
    id: number,
    updateData: UpdateUserDTO,
  ): Promise<User | null> {
    const user = await User.findByPk(id);
    if (!user) {
      return null;
    }
    return user.update(updateData);
  }

  async deleteUser(id: number): Promise<boolean> {
    const deletedCount = await User.destroy({ where: { id } });
    return deletedCount > 0;
  }

  async countAdmins(): Promise<number> {
    return User.count({ where: { role: 'ADMIN' } });
  }
}

export default UserRepository;
