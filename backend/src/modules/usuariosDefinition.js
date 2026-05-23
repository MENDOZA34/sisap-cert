export const usuariosDefinition = {
  module: 'usuarios',
  table: 'usuarios',
  alias: 'u',
  select: 'u.id, u.nombre, u.correo, u.rol_id, r.nombre AS rol, u.organizacion_id, o.nombre AS organizacion, u.departamento_id, d.nombre AS departamento, u.activo, u.created_at',
  joins: 'LEFT JOIN roles r ON r.id = u.rol_id LEFT JOIN organizaciones o ON o.id = u.organizacion_id LEFT JOIN departamentos d ON d.id = u.departamento_id',
  fields: [
    { name: 'nombre', required: true },
    { name: 'correo', required: true },
    { name: 'password_hash' },
    { name: 'rol_id', required: true },
    { name: 'organizacion_id' },
    { name: 'departamento_id' },
    { name: 'activo' }
  ],
  filters: [
    { name: 'rol_id', column: 'u.rol_id' },
    { name: 'organizacion_id', column: 'u.organizacion_id' },
    { name: 'departamento_id', column: 'u.departamento_id' }
  ]
};
