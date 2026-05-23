export const resources = {
  roles: {
    module: 'roles',
    table: 'roles',
    alias: 'r',
    select: 'r.id, r.nombre, r.descripcion, r.created_at',
    fields: [
      { name: 'nombre', required: true },
      { name: 'descripcion' }
    ],
    filters: [{ name: 'nombre' }]
  },
  organizaciones: {
    module: 'organizaciones',
    table: 'organizaciones',
    alias: 'o',
    select: 'o.id, o.nombre, o.rfc, o.correo, o.telefono, o.direccion, o.created_at',
    fields: [
      { name: 'nombre', required: true },
      { name: 'rfc' },
      { name: 'correo' },
      { name: 'telefono' },
      { name: 'direccion' }
    ],
    filters: [{ name: 'nombre' }]
  },
  departamentos: {
    module: 'departamentos',
    table: 'departamentos',
    alias: 'd',
    select: 'd.id, d.nombre, d.descripcion, d.organizacion_id, o.nombre AS organizacion, d.encargado_id, u.nombre AS encargado, d.created_at',
    joins: 'LEFT JOIN organizaciones o ON o.id = d.organizacion_id LEFT JOIN usuarios u ON u.id = d.encargado_id',
    fields: [
      { name: 'nombre', required: true },
      { name: 'descripcion' },
      { name: 'organizacion_id', required: true },
      { name: 'encargado_id' }
    ],
    filters: [{ name: 'organizacion_id', column: 'd.organizacion_id' }]
  },
  estados: {
    module: 'estados',
    table: 'estados',
    alias: 'e',
    select: 'e.id, e.nombre, e.tipo, e.descripcion, e.color, e.created_at',
    fields: [
      { name: 'nombre', required: true },
      { name: 'tipo', required: true },
      { name: 'descripcion' },
      { name: 'color' }
    ],
    filters: [{ name: 'tipo' }]
  },
  actividades: {
    module: 'actividades',
    table: 'actividades',
    alias: 'a',
    select: 'a.id, a.titulo, a.descripcion, a.departamento_id, d.nombre AS departamento, a.responsable_id, u.nombre AS responsable, a.estado_id, e.nombre AS estado, a.fecha_inicio, a.fecha_fin, a.created_at',
    joins: 'LEFT JOIN departamentos d ON d.id = a.departamento_id LEFT JOIN usuarios u ON u.id = a.responsable_id LEFT JOIN estados e ON e.id = a.estado_id',
    fields: [
      { name: 'titulo', required: true },
      { name: 'descripcion' },
      { name: 'departamento_id', required: true },
      { name: 'responsable_id' },
      { name: 'estado_id', required: true },
      { name: 'fecha_inicio' },
      { name: 'fecha_fin' }
    ],
    filters: [
      { name: 'departamento_id', column: 'a.departamento_id' },
      { name: 'estado_id', column: 'a.estado_id' }
    ],
    dateFilter: 'a.fecha_inicio'
  },
  reportes: {
    module: 'reportes',
    table: 'reportes',
    alias: 'rp',
    select: 'rp.id, rp.titulo, rp.descripcion, rp.organizacion_id, o.nombre AS organizacion, rp.departamento_id, d.nombre AS departamento, rp.estado_id, e.nombre AS estado, rp.fecha_inicio, rp.fecha_fin, rp.creado_por, u.nombre AS creador, rp.created_at',
    joins: 'LEFT JOIN organizaciones o ON o.id = rp.organizacion_id LEFT JOIN departamentos d ON d.id = rp.departamento_id LEFT JOIN estados e ON e.id = rp.estado_id LEFT JOIN usuarios u ON u.id = rp.creado_por',
    fields: [
      { name: 'titulo', required: true },
      { name: 'descripcion' },
      { name: 'organizacion_id', required: true },
      { name: 'departamento_id' },
      { name: 'estado_id', required: true },
      { name: 'fecha_inicio' },
      { name: 'fecha_fin' },
      { name: 'creado_por' }
    ],
    filters: [
      { name: 'organizacion_id', column: 'rp.organizacion_id' },
      { name: 'departamento_id', column: 'rp.departamento_id' },
      { name: 'estado_id', column: 'rp.estado_id' }
    ],
    dateFilter: 'rp.created_at'
  },
  revisiones: {
    module: 'revisiones',
    table: 'revisiones',
    alias: 'rv',
    select: 'rv.id, rv.evidencia_id, ev.nombre_archivo AS evidencia, rv.auditor_id, u.nombre AS auditor, rv.comentario, rv.estado, rv.fecha_revision',
    joins: 'LEFT JOIN evidencias ev ON ev.id = rv.evidencia_id LEFT JOIN usuarios u ON u.id = rv.auditor_id',
    fields: [
      { name: 'evidencia_id', required: true },
      { name: 'auditor_id', required: true },
      { name: 'comentario' },
      { name: 'estado', required: true },
      { name: 'fecha_revision' }
    ],
    filters: [
      { name: 'evidencia_id', column: 'rv.evidencia_id' },
      { name: 'auditor_id', column: 'rv.auditor_id' },
      { name: 'estado', column: 'rv.estado' }
    ],
    dateFilter: 'rv.fecha_revision'
  },
  auditoria: {
    module: 'auditoria',
    table: 'auditoria',
    alias: 'au',
    select: 'au.id, au.usuario_id, u.nombre AS usuario, au.accion, au.modulo, au.referencia_id, au.detalle, au.ip, au.fecha',
    joins: 'LEFT JOIN usuarios u ON u.id = au.usuario_id',
    fields: [
      { name: 'usuario_id' },
      { name: 'accion', required: true },
      { name: 'modulo', required: true },
      { name: 'referencia_id' },
      { name: 'detalle' },
      { name: 'ip' }
    ],
    filters: [
      { name: 'usuario_id', column: 'au.usuario_id' },
      { name: 'modulo', column: 'au.modulo' }
    ],
    dateFilter: 'au.fecha',
    orderBy: 'au.fecha DESC'
  }
};
