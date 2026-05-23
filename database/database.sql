CREATE DATABASE IF NOT EXISTS sisap_cert
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE sisap_cert;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS auditoria;
DROP TABLE IF EXISTS revisiones;
DROP TABLE IF EXISTS reportes;
DROP TABLE IF EXISTS evidencias;
DROP TABLE IF EXISTS actividades;
DROP TABLE IF EXISTS departamentos;
DROP TABLE IF EXISTS usuarios;
DROP TABLE IF EXISTS organizaciones;
DROP TABLE IF EXISTS estados;
DROP TABLE IF EXISTS roles;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL UNIQUE,
  descripcion VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE estados (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL,
  tipo ENUM('actividad', 'evidencia', 'reporte') NOT NULL,
  descripcion VARCHAR(255) NULL,
  color VARCHAR(20) DEFAULT '#0f766e',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_estado_tipo (nombre, tipo)
) ENGINE=InnoDB;

CREATE TABLE organizaciones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  rfc VARCHAR(20) NULL,
  correo VARCHAR(150) NULL,
  telefono VARCHAR(40) NULL,
  direccion TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  correo VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  rol_id INT NOT NULL,
  organizacion_id INT NULL,
  departamento_id INT NULL,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_usuarios_roles FOREIGN KEY (rol_id) REFERENCES roles(id),
  CONSTRAINT fk_usuarios_organizaciones FOREIGN KEY (organizacion_id) REFERENCES organizaciones(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE departamentos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  descripcion TEXT NULL,
  organizacion_id INT NOT NULL,
  encargado_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_departamentos_organizaciones FOREIGN KEY (organizacion_id) REFERENCES organizaciones(id) ON DELETE CASCADE,
  CONSTRAINT fk_departamentos_encargado FOREIGN KEY (encargado_id) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB;

ALTER TABLE usuarios
  ADD CONSTRAINT fk_usuarios_departamentos FOREIGN KEY (departamento_id) REFERENCES departamentos(id) ON DELETE SET NULL;

CREATE TABLE actividades (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(180) NOT NULL,
  descripcion TEXT NULL,
  departamento_id INT NOT NULL,
  responsable_id INT NULL,
  estado_id INT NOT NULL,
  fecha_inicio DATE NULL,
  fecha_fin DATE NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_actividades_departamentos FOREIGN KEY (departamento_id) REFERENCES departamentos(id) ON DELETE CASCADE,
  CONSTRAINT fk_actividades_responsable FOREIGN KEY (responsable_id) REFERENCES usuarios(id) ON DELETE SET NULL,
  CONSTRAINT fk_actividades_estados FOREIGN KEY (estado_id) REFERENCES estados(id)
) ENGINE=InnoDB;

CREATE TABLE evidencias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre_archivo VARCHAR(180) NOT NULL,
  nombre_original VARCHAR(180) NOT NULL,
  ruta VARCHAR(255) NOT NULL,
  tipo VARCHAR(60) NOT NULL,
  mime_type VARCHAR(120) NOT NULL,
  tamano BIGINT UNSIGNED NOT NULL,
  usuario_id INT NOT NULL,
  actividad_id INT NOT NULL,
  estado_id INT NOT NULL,
  fecha_subida TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_evidencias_usuarios FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  CONSTRAINT fk_evidencias_actividades FOREIGN KEY (actividad_id) REFERENCES actividades(id) ON DELETE CASCADE,
  CONSTRAINT fk_evidencias_estados FOREIGN KEY (estado_id) REFERENCES estados(id)
) ENGINE=InnoDB;

CREATE TABLE reportes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(180) NOT NULL,
  descripcion TEXT NULL,
  organizacion_id INT NOT NULL,
  departamento_id INT NULL,
  estado_id INT NOT NULL,
  fecha_inicio DATE NULL,
  fecha_fin DATE NULL,
  creado_por INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_reportes_organizaciones FOREIGN KEY (organizacion_id) REFERENCES organizaciones(id) ON DELETE CASCADE,
  CONSTRAINT fk_reportes_departamentos FOREIGN KEY (departamento_id) REFERENCES departamentos(id) ON DELETE SET NULL,
  CONSTRAINT fk_reportes_estados FOREIGN KEY (estado_id) REFERENCES estados(id),
  CONSTRAINT fk_reportes_creador FOREIGN KEY (creado_por) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE revisiones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  evidencia_id INT NOT NULL,
  auditor_id INT NOT NULL,
  comentario TEXT NULL,
  estado ENUM('pendiente', 'aprobado', 'rechazado') NOT NULL DEFAULT 'pendiente',
  fecha_revision DATE NOT NULL,
  CONSTRAINT fk_revisiones_evidencias FOREIGN KEY (evidencia_id) REFERENCES evidencias(id) ON DELETE CASCADE,
  CONSTRAINT fk_revisiones_auditor FOREIGN KEY (auditor_id) REFERENCES usuarios(id)
) ENGINE=InnoDB;

CREATE TABLE auditoria (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NULL,
  accion VARCHAR(80) NOT NULL,
  modulo VARCHAR(80) NOT NULL,
  referencia_id INT NULL,
  detalle TEXT NULL,
  ip VARCHAR(80) NULL,
  fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_auditoria_usuarios FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB;

INSERT INTO roles (id, nombre, descripcion) VALUES
  (1, 'Administrador', 'Acceso total al sistema.'),
  (2, 'Cliente', 'Consulta de avances, evidencias y reportes.'),
  (3, 'Encargado de organización', 'Gestion de organizaciones, departamentos y seguimiento.'),
  (4, 'Encargado de departamento', 'Gestion operativa de actividades y evidencias.'),
  (5, 'Auditor/Revisor', 'Revision de evidencias y emision de observaciones.');

INSERT INTO estados (id, nombre, tipo, descripcion, color) VALUES
  (1, 'Pendiente', 'actividad', 'Actividad pendiente de inicio.', '#f59e0b'),
  (2, 'En proceso', 'actividad', 'Actividad en desarrollo.', '#0ea5e9'),
  (3, 'Completado', 'actividad', 'Actividad finalizada.', '#16a34a'),
  (4, 'Pendiente', 'evidencia', 'Evidencia pendiente de revision.', '#f59e0b'),
  (5, 'Aprobada', 'evidencia', 'Evidencia aceptada.', '#16a34a'),
  (6, 'Rechazada', 'evidencia', 'Evidencia rechazada.', '#dc2626'),
  (7, 'Borrador', 'reporte', 'Reporte en elaboracion.', '#64748b'),
  (8, 'Emitido', 'reporte', 'Reporte emitido.', '#0f766e'),
  (9, 'Cerrado', 'reporte', 'Reporte cerrado.', '#334155');

INSERT INTO usuarios (id, nombre, correo, password_hash, rol_id, activo) VALUES
  (1, 'Administrador SISAP', 'admin@sisap.com', '$2b$10$v8gcZNa/mqH8nLbKXW8ku.5lypzbawET5XTyq4/xnv7zFTqDWK4Pi', 1, 1),
  (2, 'Auditor SISAP', 'auditor@sisap.com', '$2b$10$TsOBaFdao0UasorS3NQhZeXmNewswBnJ2xmNZiQ3.9rQ8XOxgxkdG', 5, 1),
  (3, 'Cliente SISAP', 'cliente@sisap.com', '$2b$10$aFtQ8xIMl1vRYlFQAT0XPeaqMrGm.1VPmqG.9Rx6/ftKBk8Y5z4we', 2, 1),
  (4, 'Encargado Organizacion SISAP', 'organizacion@sisap.com', '$2b$10$8ZTebokbCcChB8YbpvluFu23KddKpwqVw1YTTIczxMmWnUPNoGrzu', 3, 1),
  (5, 'Encargado Departamento SISAP', 'departamento@sisap.com', '$2b$10$FbVdEGtnpzDpxDRqhH8maOri7KNoEK7EOit2vz5SV1zPxjydo9ucq', 4, 1);
