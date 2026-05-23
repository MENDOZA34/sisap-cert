USE sisap_cert;

UPDATE roles
SET nombre = 'Encargado de organización'
WHERE nombre IN ('Encargado de organizacion', 'Encargado de organizaciÃ³n');

INSERT INTO usuarios (nombre, correo, password_hash, rol_id, activo)
VALUES
  ('Administrador SISAP', 'admin@sisap.com', '$2b$10$v8gcZNa/mqH8nLbKXW8ku.5lypzbawET5XTyq4/xnv7zFTqDWK4Pi', (SELECT id FROM roles WHERE nombre = 'Administrador'), 1),
  ('Auditor SISAP', 'auditor@sisap.com', '$2b$10$TsOBaFdao0UasorS3NQhZeXmNewswBnJ2xmNZiQ3.9rQ8XOxgxkdG', (SELECT id FROM roles WHERE nombre = 'Auditor/Revisor'), 1),
  ('Cliente SISAP', 'cliente@sisap.com', '$2b$10$aFtQ8xIMl1vRYlFQAT0XPeaqMrGm.1VPmqG.9Rx6/ftKBk8Y5z4we', (SELECT id FROM roles WHERE nombre = 'Cliente'), 1),
  ('Encargado Organizacion SISAP', 'organizacion@sisap.com', '$2b$10$8ZTebokbCcChB8YbpvluFu23KddKpwqVw1YTTIczxMmWnUPNoGrzu', (SELECT id FROM roles WHERE nombre = 'Encargado de organización'), 1),
  ('Encargado Departamento SISAP', 'departamento@sisap.com', '$2b$10$FbVdEGtnpzDpxDRqhH8maOri7KNoEK7EOit2vz5SV1zPxjydo9ucq', (SELECT id FROM roles WHERE nombre = 'Encargado de departamento'), 1)
ON DUPLICATE KEY UPDATE
  nombre = VALUES(nombre),
  password_hash = VALUES(password_hash),
  rol_id = VALUES(rol_id),
  activo = 1;
