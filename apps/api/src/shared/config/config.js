import 'dotenv/config';

const databaseUrl = process.env.DATABASE_URL ?? '';
const useSsl = /[?&](sslmode=(require|verify-ca|verify-full)|ssl=true)(&|$)/.test(
  databaseUrl,
);

const base = {
  use_env_variable: 'DATABASE_URL',
  dialect: 'postgres',
  logging: false,
  ...(useSsl
    ? {
        dialectOptions: {
          ssl: { require: true, rejectUnauthorized: false },
        },
      }
    : {}),
};

export default {
  development: base,
  test: base,
  production: base,
};
