import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: process.env.PORT || 4000,
  db: {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'sisap_cert'
  },
  jwtSecret: process.env.JWT_SECRET || 'clave_secreta_sisap',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173'
};
