import { Router } from 'express';
import { pool } from '../config/db.js';
import { asyncHandler } from '../shared/asyncHandler.js';
import { authenticate } from '../http/middlewares/auth.js';

export const dashboardRoutes = Router();

dashboardRoutes.get('/', authenticate, asyncHandler(async (_req, res) => {
  const tables = {
    usuarios: 'usuarios',
    organizaciones: 'organizaciones',
    departamentos: 'departamentos',
    actividades: 'actividades',
    evidencias: 'evidencias',
    reportes: 'reportes'
  };

  const totals = {};
  for (const [key, table] of Object.entries(tables)) {
    const [rows] = await pool.query(`SELECT COUNT(*) AS total FROM ${table}`);
    totals[key] = rows[0].total;
  }

  const [ultimasEvidencias] = await pool.execute(
    `SELECT ev.id, ev.nombre_archivo, ev.fecha_subida, u.nombre AS usuario, a.titulo AS actividad, e.nombre AS estado
     FROM evidencias ev
     LEFT JOIN usuarios u ON u.id = ev.usuario_id
     LEFT JOIN actividades a ON a.id = ev.actividad_id
     LEFT JOIN estados e ON e.id = ev.estado_id
     ORDER BY ev.fecha_subida DESC
     LIMIT 6`
  );

  const [estadoGeneral] = await pool.execute(
    `SELECT e.nombre AS estado, COUNT(a.id) AS total
     FROM estados e
     LEFT JOIN actividades a ON a.estado_id = e.id
     WHERE e.tipo = 'actividad'
     GROUP BY e.id, e.nombre
     ORDER BY e.id`
  );

  res.json({ totals, ultimasEvidencias, estadoGeneral });
}));
