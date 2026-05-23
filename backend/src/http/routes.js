import { Router } from 'express';
import { authenticate, authorizeRoles } from './middlewares/auth.js';
import { authRoutes } from '../modules/authRoutes.js';
import { dashboardRoutes } from '../modules/dashboardRoutes.js';
import { evidenciasRoutes } from '../modules/evidenciasRoutes.js';
import { reportesPdfRoutes } from '../modules/reportesPdfRoutes.js';
import { resources } from '../modules/resourceDefinitions.js';
import { usuariosDefinition } from '../modules/usuariosDefinition.js';
import { createCrudController, userController } from '../modules/crudController.js';
import { allowedRoles } from './permissions.js';

export const apiRoutes = Router();

function guard(allowedRoles) {
  return [authenticate, authorizeRoles(...allowedRoles)];
}

function registerCrud(path, moduleName, controller) {
  apiRoutes.get(path, ...guard(allowedRoles(moduleName, 'ver')), controller.list);
  apiRoutes.get(`${path}/:id`, ...guard(allowedRoles(moduleName, 'ver')), controller.get);
  apiRoutes.post(path, ...guard(allowedRoles(moduleName, 'crear')), controller.create);
  apiRoutes.put(`${path}/:id`, ...guard(allowedRoles(moduleName, 'editar')), controller.update);
  apiRoutes.delete(`${path}/:id`, ...guard(allowedRoles(moduleName, 'eliminar')), controller.remove);
}

apiRoutes.use('/auth', authRoutes);
apiRoutes.use('/dashboard', dashboardRoutes);

registerCrud('/usuarios', 'usuarios', userController(usuariosDefinition));
registerCrud('/roles', 'roles', createCrudController(resources.roles));
registerCrud('/organizaciones', 'organizaciones', createCrudController(resources.organizaciones));
registerCrud('/departamentos', 'departamentos', createCrudController(resources.departamentos));
registerCrud('/actividades', 'actividades', createCrudController(resources.actividades));
apiRoutes.use('/evidencias', evidenciasRoutes);
registerCrud('/reportes', 'reportes', createCrudController(resources.reportes));
apiRoutes.use('/reportes', reportesPdfRoutes);
registerCrud('/revisiones', 'revisiones', createCrudController(resources.revisiones));
registerCrud('/estados', 'estados', createCrudController(resources.estados));
registerCrud('/auditoria', 'auditoria', createCrudController(resources.auditoria));
