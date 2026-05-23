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

export function hasRole(userRole, allowedRoles = []) {
  const currentRole = normalizeRole(userRole);
  if (currentRole === 'administrador') return true;
  return allowedRoles.map(normalizeRole).includes(currentRole);
}

export const roleNames = {
  admin: 'administrador',
  auditor: 'auditor/revisor',
  cliente: 'cliente',
  encargadoOrganizacion: 'encargado de organizacion',
  encargadoDepartamento: 'encargado de departamento'
};
