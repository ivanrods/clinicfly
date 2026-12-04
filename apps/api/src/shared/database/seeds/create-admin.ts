import 'dotenv/config';
import bcrypt from 'bcrypt';
import sequelize from '../../config/database';
import User from '../models/user';

async function createAdmin() {
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error(
      'ADMIN_NAME, ADMIN_EMAIL e ADMIN_PASSWORD devem estar definidos no ambiente',
    );
  }

  await sequelize.authenticate();

  const existing = await User.findOne({ where: { email } });

  if (existing) {
    if (existing.role !== 'ADMIN') {
      existing.role = 'ADMIN';
      await existing.save();
      console.log(`Usuário ${email} atualizado para ADMIN.`);
    } else {
      console.log(`Usuário admin ${email} já existe.`);
    }

    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await User.create({
    name,
    email,
    password: hashedPassword,
    role: 'ADMIN',
  });

  console.log(`Usuário admin ${email} criado com sucesso.`);
}

createAdmin()
  .catch((error) => {
    console.error('Falha ao criar admin:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await sequelize.close();
  });
