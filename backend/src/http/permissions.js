export const roles = {
  admin: 'Administrador',
  cliente: 'Cliente',
  encargadoOrganizacion: 'Encargado de organización',
  encargadoDepartamento: 'Encargado de departamento',
  auditor: 'Auditor/Revisor'
};

export const rolePermissions = {
  [roles.admin]: {
    '*': ['ver', 'crear', 'editar', 'eliminar', 'subir', 'generar_pdf']
  },
  [roles.cliente]: {
    dashboard: ['ver'],
    actividades: ['ver'],
    evidencias: ['ver', 'subir'],
    reportes: ['ver', 'generar_pdf']
  },
  [roles.encargadoOrganizacion]: {
    dashboard: ['ver'],
    organizaciones: ['ver', 'editar'],
    departamentos: ['ver', 'crear', 'editar'],
    usuarios: ['ver'],
    actividades: ['ver', 'crear', 'editar'],
    evidencias: ['ver', 'subir'],
    reportes: ['ver', 'crear', 'editar', 'generar_pdf'],
    revisiones: ['ver'],
    estados: ['ver']
  },
  [roles.encargadoDepartamento]: {
    dashboard: ['ver'],
    actividades: ['ver', 'crear', 'editar'],
    evidencias: ['ver', 'subir'],
    reportes: ['ver', 'crear', 'editar', 'generar_pdf'],
    revisiones: ['ver'],
    estados: ['ver']
  },
  [roles.auditor]: {
    dashboard: ['ver'],
    evidencias: ['ver'],
    revisiones: ['ver', 'crear', 'editar'],
    reportes: ['ver', 'generar_pdf'],
    auditoria: ['ver'],
    estados: ['ver']
  }
};

export function allowedRoles(moduleName, action) {
  return Object.entries(rolePermissions)
    .filter(([, permissions]) => {
      const moduleActions = permissions[moduleName] || permissions['*'] || [];
      return moduleActions.includes(action) || moduleActions.includes('*');
    })
    .map(([role]) => role);
}
