import { pool } from '../config/db.js';

export async function recordAudit(req, action, moduleName, referenceId = null, detail = null) {
  try {
    await pool.execute(
      `INSERT INTO auditoria (usuario_id, accion, modulo, referencia_id, detalle, ip)
       VALUES (:usuario_id, :accion, :modulo, :referencia_id, :detalle, :ip)`,
      {
        usuario_id: req.user?.id || null,
        accion: action,
        modulo: moduleName,
        referencia_id: referenceId,
        detalle: detail ? JSON.stringify(detail).slice(0, 1000) : null,
        ip: req.ip || req.headers['x-forwarded-for'] || null
      }
    );
  } catch (error) {
    console.error('No se pudo registrar auditoria:', error.message);
  }
}
