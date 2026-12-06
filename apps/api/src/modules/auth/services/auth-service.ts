import bcrypt from 'bcrypt';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { AppError } from '../../../shared/errors/app-error';
import type { AuthUser } from '../../../shared/types/auth';
import AuthRepository from '../repository/auth-repository';
import type { LoginResultDTO } from '../dto/login-dto';

class authService {
  private authRepository: AuthRepository;

  constructor() {
    this.authRepository = new AuthRepository();
  }

  async login(email: string, password: string): Promise<LoginResultDTO> {
    const user = await this.authRepository.findUserByEmail(email);
    if (!user) {
      throw new AppError('E-mail ou senha inválidos', 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AppError('E-mail ou senha inválidos', 401);
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new AppError('JWT secret is not defined', 500);
    }

    let doctorId: number | undefined;

    if (user.role === 'DOCTOR') {
      const doctor = await this.authRepository.findDoctorByUserId(user.id);
      if (!doctor) {
        throw new AppError(
          'Usuário médico sem vínculo com cadastro de médico',
          403,
        );
      }
      if (!doctor.isActive) {
        throw new AppError('Médico inativo', 403);
      }
      doctorId = doctor.id;
    }

    const payload: AuthUser = {
      id: user.id,
      email: user.email,
      role: user.role,
      ...(doctorId !== undefined ? { doctorId } : {}),
    };

    const expiresIn = (process.env.JWT_EXPIRES_IN ??
      '1h') as SignOptions['expiresIn'];

    const token = jwt.sign(payload, secret, { expiresIn });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        ...(doctorId !== undefined ? { doctorId } : {}),
      },
      token,
    };
  }
}

export default new authService();
