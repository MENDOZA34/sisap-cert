import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { pool } from '../config/db.js';
import { ApiError } from '../shared/ApiError.js';
import { asyncHandler } from '../shared/asyncHandler.js';
import { recordAudit } from '../shared/audit.js';
import { authenticate, authorizeRoles } from '../http/middlewares/auth.js';
import { allowedRoles } from '../http/permissions.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.resolve(__dirname, '../../uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const allowedMimeTypes = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const extension = path.extname(file.originalname);
    const base = path.basename(file.originalname, extension).replace(/[^a-zA-Z0-9_-]/g, '-');
    cb(null, `${Date.now()}-${base}${extension}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (allowedMimeTypes.includes(file.mimetype)) return cb(null, true);
    cb(new ApiError(422, 'Solo se permiten PDF, imagenes y documentos Word.'));
  }
});

export const evidenciasRoutes = Router();

evidenciasRoutes.use(authenticate);

const canListEvidencias = authorizeRoles(...allowedRoles('evidencias', 'ver'));
const canUploadEvidencias = authorizeRoles(...allowedRoles('evidencias', 'subir'));
const canEditEvidencias = authorizeRoles(...allowedRoles('evidencias', 'editar'));
const canDeleteEvidencias = authorizeRoles(...allowedRoles('evidencias', 'eliminar'));

evidenciasRoutes.get('/', canListEvidencias, asyncHandler(async (req, res) => {
  const where = [];
  const params = {};

  for (const name of ['actividad_id', 'estado_id', 'usuario_id']) {
    if (req.query[name]) {
      where.push(`ev.${name} = :${name}`);
      params[name] = req.query[name];
    }
  }

  const [rows] = await pool.execute(
    `SELECT ev.id, ev.nombre_archivo, ev.nombre_original, ev.ruta, ev.tipo, ev.mime_type, ev.tamano,
            ev.usuario_id, u.nombre AS usuario, ev.actividad_id, a.titulo AS actividad,
            ev.estado_id, e.nombre AS estado, ev.fecha_subida
     FROM evidencias ev
     LEFT JOIN usuarios u ON u.id = ev.usuario_id
     LEFT JOIN actividades a ON a.id = ev.actividad_id
     LEFT JOIN estados e ON e.id = ev.estado_id
     ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
     ORDER BY ev.fecha_subida DESC`,
    params
  );
  res.json(rows);
}));

evidenciasRoutes.get('/:id', canListEvidencias, asyncHandler(async (req, res) => {
  const [rows] = await pool.execute(
    `SELECT ev.*, u.nombre AS usuario, a.titulo AS actividad, e.nombre AS estado
     FROM evidencias ev
     LEFT JOIN usuarios u ON u.id = ev.usuario_id
     LEFT JOIN actividades a ON a.id = ev.actividad_id
     LEFT JOIN estados e ON e.id = ev.estado_id
     WHERE ev.id = :id`,
    { id: req.params.id }
  );
  if (!rows[0]) throw new ApiError(404, 'Evidencia no encontrada.');
  res.json(rows[0]);
}));

evidenciasRoutes.post('/', canUploadEvidencias, upload.single('archivo'), asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(422, 'El archivo de evidencia es obligatorio.');
  const { actividad_id, usuario_id } = req.body;
  let { estado_id } = req.body;
  if (!actividad_id) {
    throw new ApiError(422, 'Actividad es obligatoria.');
  }

  if (!estado_id) {
    const [estadoRows] = await pool.execute(
      `SELECT id FROM estados WHERE tipo = 'evidencia' ORDER BY id LIMIT 1`
    );
    estado_id = estadoRows[0]?.id;
  }

  if (!estado_id) {
    throw new ApiError(422, 'No existe un estado de evidencia configurado.');
  }

  const payload = {
    nombre_archivo: req.body.nombre_archivo || req.file.originalname,
    nombre_original: req.file.originalname,
    ruta: `/uploads/${req.file.filename}`,
    tipo: req.file.mimetype.split('/')[0],
    mime_type: req.file.mimetype,
    tamano: req.file.size,
    usuario_id: usuario_id || req.user.id,
    actividad_id,
    estado_id
  };

  const [result] = await pool.execute(
    `INSERT INTO evidencias
     (nombre_archivo, nombre_original, ruta, tipo, mime_type, tamano, usuario_id, actividad_id, estado_id)
     VALUES (:nombre_archivo, :nombre_original, :ruta, :tipo, :mime_type, :tamano, :usuario_id, :actividad_id, :estado_id)`,
    payload
  );

  const [rows] = await pool.execute('SELECT * FROM evidencias WHERE id = :id', { id: result.insertId });
  await recordAudit(req, 'SUBIR', 'evidencias', result.insertId, payload);
  res.status(201).json(rows[0]);
}));

evidenciasRoutes.put('/:id', canEditEvidencias, asyncHandler(async (req, res) => {
  const fields = ['nombre_archivo', 'usuario_id', 'actividad_id', 'estado_id'];
  const assignments = [];
  const params = { id: req.params.id };

  for (const field of fields) {
    if (req.body[field] !== undefined) {
      assignments.push(`${field} = :${field}`);
      params[field] = req.body[field] || null;
    }
  }

  if (!assignments.length) throw new ApiError(422, 'No hay campos para actualizar.');

  const [result] = await pool.execute(
    `UPDATE evidencias SET ${assignments.join(', ')} WHERE id = :id`,
    params
  );
  if (!result.affectedRows) throw new ApiError(404, 'Evidencia no encontrada.');

  const [rows] = await pool.execute('SELECT * FROM evidencias WHERE id = :id', { id: req.params.id });
  await recordAudit(req, 'EDITAR', 'evidencias', req.params.id, req.body);
  res.json(rows[0]);
}));

evidenciasRoutes.delete('/:id', canDeleteEvidencias, asyncHandler(async (req, res) => {
  const [result] = await pool.execute('DELETE FROM evidencias WHERE id = :id', { id: req.params.id });
  if (!result.affectedRows) throw new ApiError(404, 'Evidencia no encontrada.');
  await recordAudit(req, 'ELIMINAR', 'evidencias', req.params.id);
  res.status(204).send();
}));
