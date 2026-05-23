import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { env } from '../config/env.js';
import { ApiError } from '../shared/ApiError.js';
import { asyncHandler } from '../shared/asyncHandler.js';
import { recordAudit } from '../shared/audit.js';
import { authenticate } from '../http/middlewares/auth.js';

export const authRoutes = Router();

authRoutes.post('/login', asyncHandler(async (req, res) => {
  const correo = String(req.body.correo || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!correo || !password) {
    throw new ApiError(422, 'Correo y contrasena son obligatorios.');
  }

  const [rows] = await pool.execute(
    `SELECT u.id, u.nombre, u.correo, u.password_hash, u.activo, r.nombre AS rol
     FROM usuarios u
     INNER JOIN roles r ON r.id = u.rol_id
     WHERE u.correo = :correo`,
    { correo }
  );

  const user = rows[0];
  if (!user || !user.activo) {
    throw new ApiError(401, 'Credenciales invalidas.');
  }

  const passwordHash = String(user.password_hash || '').trim();
  const validPassword = await bcrypt.compare(password, passwordHash);
  if (!validPassword) {
    throw new ApiError(401, 'Credenciales invalidas.');
  }

  const token = jwt.sign(
    { id: user.id, correo: user.correo, rol: user.rol },
    env.jwtSecret,
    { expiresIn: '8h' }
  );

  await recordAudit({ ...req, user }, 'LOGIN', 'auth', user.id);

  res.json({
    token,
    user: {
      id: user.id,
      nombre: user.nombre,
      correo: user.correo,
      rol: user.rol
    }
  });
}));

authRoutes.get('/me', authenticate, asyncHandler(async (req, res) => {
  res.json(req.user);
}));
