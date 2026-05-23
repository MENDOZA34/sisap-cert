export const moduleConfigs = {
  usuarios: {
    resource: 'usuarios',
    title: 'Usuarios',
    columns: ['id', 'nombre', 'correo', 'rol', 'organizacion', 'departamento', 'activo'],
    fields: [
      { name: 'nombre', label: 'Nombre', required: true },
      { name: 'correo', label: 'Correo', type: 'email', required: true },
      { name: 'password', label: 'Contrasena', type: 'password', hideOnEdit: false },
      { name: 'rol_id', label: 'Rol', type: 'select', source: 'roles', optionLabel: 'nombre', required: true },
      { name: 'organizacion_id', label: 'Organizacion', type: 'select', source: 'organizaciones', optionLabel: 'nombre' },
      { name: 'departamento_id', label: 'Departamento', type: 'select', source: 'departamentos', optionLabel: 'nombre' },
      { name: 'activo', label: 'Activo', type: 'checkbox' }
    ]
  },
  roles: {
    resource: 'roles',
    title: 'Roles',
    columns: ['id', 'nombre', 'descripcion'],
    fields: [
      { name: 'nombre', label: 'Nombre', required: true },
      { name: 'descripcion', label: 'Descripcion', type: 'textarea' }
    ]
  },
  organizaciones: {
    resource: 'organizaciones',
    title: 'Organizaciones',
    columns: ['id', 'nombre', 'rfc', 'correo', 'telefono', 'direccion'],
    fields: [
      { name: 'nombre', label: 'Nombre', required: true },
      { name: 'rfc', label: 'RFC' },
      { name: 'correo', label: 'Correo', type: 'email' },
      { name: 'telefono', label: 'Telefono' },
      { name: 'direccion', label: 'Direccion', type: 'textarea' }
    ]
  },
  departamentos: {
    resource: 'departamentos',
    title: 'Departamentos',
    columns: ['id', 'nombre', 'organizacion', 'encargado', 'descripcion'],
    fields: [
      { name: 'nombre', label: 'Nombre', required: true },
      { name: 'organizacion_id', label: 'Organizacion', type: 'select', source: 'organizaciones', optionLabel: 'nombre', required: true },
      { name: 'encargado_id', label: 'Encargado', type: 'select', source: 'usuarios', optionLabel: 'nombre' },
      { name: 'descripcion', label: 'Descripcion', type: 'textarea' }
    ]
  },
  actividades: {
    resource: 'actividades',
    title: 'Actividades',
    columns: ['id', 'titulo', 'departamento', 'responsable', 'estado', 'fecha_inicio', 'fecha_fin'],
    fields: [
      { name: 'titulo', label: 'Titulo', required: true },
      { name: 'departamento_id', label: 'Departamento', type: 'select', source: 'departamentos', optionLabel: 'nombre', required: true },
      { name: 'responsable_id', label: 'Responsable', type: 'select', source: 'usuarios', optionLabel: 'nombre' },
      { name: 'estado_id', label: 'Estado', type: 'select', source: 'estados', optionLabel: 'nombre', required: true },
      { name: 'fecha_inicio', label: 'Fecha inicio', type: 'date' },
      { name: 'fecha_fin', label: 'Fecha fin', type: 'date' },
      { name: 'descripcion', label: 'Descripcion', type: 'textarea' }
    ]
  },
  estados: {
    resource: 'estados',
    title: 'Estados',
    columns: ['id', 'nombre', 'tipo', 'color', 'descripcion'],
    fields: [
      { name: 'nombre', label: 'Nombre', required: true },
      { name: 'tipo', label: 'Tipo', type: 'selectStatic', options: ['actividad', 'evidencia', 'reporte'], required: true },
      { name: 'color', label: 'Color', type: 'color' },
      { name: 'descripcion', label: 'Descripcion', type: 'textarea' }
    ]
  },
  revisiones: {
    resource: 'revisiones',
    title: 'Revisiones',
    columns: ['id', 'evidencia', 'auditor', 'estado', 'comentario', 'fecha_revision'],
    fields: [
      { name: 'evidencia_id', label: 'Evidencia', type: 'select', source: 'evidencias', optionLabel: 'nombre_archivo', required: true },
      { name: 'auditor_id', label: 'Auditor/Revisor', type: 'select', source: 'usuarios', optionLabel: 'nombre', required: true },
      { name: 'estado', label: 'Estado', type: 'selectStatic', options: ['pendiente', 'aprobado', 'rechazado'], required: true },
      { name: 'fecha_revision', label: 'Fecha revision', type: 'date' },
      { name: 'comentario', label: 'Comentario', type: 'textarea' }
    ]
  },
  auditoria: {
    resource: 'auditoria',
    title: 'Auditoria',
    columns: ['id', 'usuario', 'accion', 'modulo', 'referencia_id', 'ip', 'fecha'],
    fields: []
  }
};
