import { Router } from 'express';
import PDFDocument from 'pdfkit';
import { pool } from '../config/db.js';
import { ApiError } from '../shared/ApiError.js';
import { asyncHandler } from '../shared/asyncHandler.js';
import { recordAudit } from '../shared/audit.js';
import { authenticate, authorizeRoles } from '../http/middlewares/auth.js';
import { allowedRoles } from '../http/permissions.js';

export const reportesPdfRoutes = Router();

reportesPdfRoutes.get(
  '/:id/pdf',
  authenticate,
  authorizeRoles(...allowedRoles('reportes', 'generar_pdf')),
  asyncHandler(async (req, res) => {
  const [reportRows] = await pool.execute(
    `SELECT rp.*, o.nombre AS organizacion, d.nombre AS departamento, e.nombre AS estado, u.nombre AS creador
     FROM reportes rp
     LEFT JOIN organizaciones o ON o.id = rp.organizacion_id
     LEFT JOIN departamentos d ON d.id = rp.departamento_id
     LEFT JOIN estados e ON e.id = rp.estado_id
     LEFT JOIN usuarios u ON u.id = rp.creado_por
     WHERE rp.id = :id`,
    { id: req.params.id }
  );

  const reporte = reportRows[0];
  if (!reporte) throw new ApiError(404, 'Reporte no encontrado.');

  const [evidencias] = await pool.execute(
    `SELECT ev.nombre_archivo, ev.tipo, ev.fecha_subida, a.titulo AS actividad, es.nombre AS estado
     FROM evidencias ev
     LEFT JOIN actividades a ON a.id = ev.actividad_id
     LEFT JOIN estados es ON es.id = ev.estado_id
     LEFT JOIN departamentos d ON d.id = a.departamento_id
     WHERE (:departamento_id IS NULL OR d.id = :departamento_id)
     ORDER BY ev.fecha_subida DESC
     LIMIT 50`,
    { departamento_id: reporte.departamento_id }
  );

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="reporte-${reporte.id}.pdf"`);

  const doc = new PDFDocument({ margin: 50 });
  doc.pipe(res);

  doc.fontSize(20).text('SISAP-CERT', { align: 'center' });
  doc.moveDown(0.5).fontSize(15).text(reporte.titulo, { align: 'center' });
  doc.moveDown();
  doc.fontSize(11)
    .text(`Organizacion: ${reporte.organizacion || 'Sin organizacion'}`)
    .text(`Departamento: ${reporte.departamento || 'General'}`)
    .text(`Estado: ${reporte.estado || 'Sin estado'}`)
    .text(`Periodo: ${reporte.fecha_inicio || 'N/A'} - ${reporte.fecha_fin || 'N/A'}`)
    .text(`Creado por: ${reporte.creador || 'N/A'}`)
    .moveDown()
    .fontSize(12).text('Descripcion', { underline: true })
    .fontSize(10).text(reporte.descripcion || 'Sin descripcion.')
    .moveDown()
    .fontSize(12).text('Evidencias relacionadas', { underline: true });

  if (!evidencias.length) {
    doc.moveDown(0.5).fontSize(10).text('No hay evidencias relacionadas para este filtro.');
  }

  evidencias.forEach((evidencia, index) => {
    doc.moveDown(0.4)
      .fontSize(10)
      .text(`${index + 1}. ${evidencia.nombre_archivo}`)
      .text(`   Actividad: ${evidencia.actividad || 'N/A'} | Estado: ${evidencia.estado || 'N/A'} | Fecha: ${evidencia.fecha_subida}`);
  });

  doc.moveDown(2).fontSize(9).text(`Generado: ${new Date().toLocaleString('es-MX')}`);
  doc.end();

  await recordAudit(req, 'GENERAR_PDF', 'reportes', req.params.id);
  })
);
