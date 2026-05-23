import bcrypt from 'bcrypt';
import { ApiError } from '../shared/ApiError.js';
import { asyncHandler } from '../shared/asyncHandler.js';
import { recordAudit } from '../shared/audit.js';
import { createRepository } from '../shared/crudRepository.js';

function validatePayload(definition, payload, isUpdate = false) {
  const missing = definition.fields
    .filter((field) => field.required && !isUpdate)
    .filter((field) => payload[field.name] === undefined || payload[field.name] === '');

  if (missing.length) {
    throw new ApiError(422, 'Campos obligatorios incompletos.', missing.map((field) => field.name));
  }
}

export function createCrudController(definition) {
  const repository = createRepository(definition);

  return {
    list: asyncHandler(async (req, res) => {
      const rows = await repository.list(req.query);
      res.json(rows);
    }),

    get: asyncHandler(async (req, res) => {
      const row = await repository.findById(req.params.id);
      if (!row) throw new ApiError(404, 'Registro no encontrado.');
      res.json(row);
    }),

    create: asyncHandler(async (req, res) => {
      const payload = { ...req.body };
      validatePayload(definition, payload);

      if (definition.module === 'reportes' && !payload.creado_por) {
        payload.creado_por = req.user.id;
      }

      if (definition.module === 'revisiones' && !payload.fecha_revision) {
        payload.fecha_revision = new Date().toISOString().slice(0, 10);
      }

      const row = await repository.create(payload);
      await recordAudit(req, 'CREAR', definition.module, row.id, payload);
      res.status(201).json(row);
    }),

    update: asyncHandler(async (req, res) => {
      validatePayload(definition, req.body, true);
      const row = await repository.update(req.params.id, req.body);
      if (!row) throw new ApiError(404, 'Registro no encontrado.');
      await recordAudit(req, 'EDITAR', definition.module, req.params.id, req.body);
      res.json(row);
    }),

    remove: asyncHandler(async (req, res) => {
      const removed = await repository.remove(req.params.id);
      if (!removed) throw new ApiError(404, 'Registro no encontrado.');
      await recordAudit(req, 'ELIMINAR', definition.module, req.params.id);
      res.status(204).send();
    })
  };
}

export function userController(definition) {
  const repository = createRepository(definition);

  return {
    list: asyncHandler(async (req, res) => {
      const rows = await repository.list(req.query);
      res.json(rows);
    }),

    get: asyncHandler(async (req, res) => {
      const row = await repository.findById(req.params.id);
      if (!row) throw new ApiError(404, 'Usuario no encontrado.');
      res.json(row);
    }),

    create: asyncHandler(async (req, res) => {
      const { password, ...payload } = req.body;
      validatePayload(definition, payload);
      if (!password || password.length < 6) {
        throw new ApiError(422, 'La contrasena debe tener al menos 6 caracteres.');
      }
      payload.password_hash = await bcrypt.hash(password, 10);
      const row = await repository.create(payload);
      await recordAudit(req, 'CREAR', 'usuarios', row.id, { correo: row.correo });
      res.status(201).json(row);
    }),

    update: asyncHandler(async (req, res) => {
      const { password, ...payload } = req.body;
      if (password) {
        if (password.length < 6) throw new ApiError(422, 'La contrasena debe tener al menos 6 caracteres.');
        payload.password_hash = await bcrypt.hash(password, 10);
      }
      const row = await repository.update(req.params.id, payload);
      if (!row) throw new ApiError(404, 'Usuario no encontrado.');
      await recordAudit(req, 'EDITAR', 'usuarios', req.params.id, { correo: row.correo });
      res.json(row);
    }),

    remove: asyncHandler(async (req, res) => {
      const removed = await repository.remove(req.params.id);
      if (!removed) throw new ApiError(404, 'Usuario no encontrado.');
      await recordAudit(req, 'ELIMINAR', 'usuarios', req.params.id);
      res.status(204).send();
    })
  };
}
