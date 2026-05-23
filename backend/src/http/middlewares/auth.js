import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { pool } from '../../config/db.js';
import { ApiError } from '../../shared/ApiError.js';

export async function authenticate(req, _res, next) {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
      throw new ApiError(401, 'Token JWT requerido.');
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    const [rows] = await pool.execute(
      `SELECT u.id, u.nombre, u.correo, u.activo, u.organizacion_id, u.departamento_id, r.nombre AS rol
       FROM usuarios u
       INNER JOIN roles r ON r.id = u.rol_id
       WHERE u.id = :id`,
      { id: decoded.id }
    );

    const user = rows[0];
    if (!user || !user.activo) {
      throw new ApiError(401, 'Usuario no autorizado.');
    }

    req.user = user;
    next();
  } catch (error) {
    next(error.status ? error : new ApiError(401, 'Token invalido o expirado.'));
  }
}

export function normalizeRole(role = '') {
  const value = String(role)
    .trim()
    .toLowerCase()
    .replaceAll('ã¡', 'a')
    .replaceAll('ã©', 'e')
    .replaceAll('ã­', 'i')
    .replaceAll('ã³', 'o')
    .replaceAll('ãº', 'u')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s*\/\s*/g, '/')
    .replace(/\s+/g, ' ');

  if (value.includes('administrador')) return 'administrador';
  if (value.includes('auditor') && value.includes('revisor')) return 'auditor/revisor';
  if (value.includes('cliente')) return 'cliente';
  if (value.includes('encargado') && value.includes('organiza')) return 'encargado de organizacion';
  if (value.includes('encargado') && value.includes('departamento')) return 'encargado de departamento';
  return value;
}

export function userHasRole(userRole, roles = []) {
  const currentRole = normalizeRole(userRole);
  if (currentRole === 'administrador') return true;
  return roles.map(normalizeRole).includes(currentRole);
}

export function authorizeRoles(...roles) {
  return (req, _res, next) => {
    if (!roles.length || userHasRole(req.user?.rol, roles)) {
      return next();
    }
    return next(new ApiError(403, 'No tienes permiso para realizar esta acción con tu rol actual.'));
  };
}
