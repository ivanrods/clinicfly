import User from '../../../shared/database/models/user';
import Doctor from '../../../shared/database/models/doctor';

class AuthRepository {
  async findUserByEmail(email: string) {
    return User.findOne({ where: { email } });
  }

  async findDoctorByUserId(userId: number) {
    return Doctor.findOne({ where: { userId } });
  }
}

export default AuthRepository;
