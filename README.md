# SISAP-CERT

SISAP-CERT es una aplicacion web para gestion, seguimiento y certificacion de procesos de organizaciones.

## Tecnologias

- Frontend: React + JavaScript + Vite
- Backend: Node.js + Express
- Base de datos: MySQL
- Autenticacion: JWT
- Contrasenas: bcrypt
- Subida de archivos: multer
- Reportes PDF: pdfkit

## Estructura

```text
SISAP-CERT/
├── frontend/
├── backend/
├── database/
└── README.md
```

## Base de datos

La base debe existir en MySQL/XAMPP con el nombre:

```text
sisap_cert
```

Si necesitas recrearla, ejecuta:

```bash
mysql -u root -p < database/database.sql
```

Usuario de prueba:

- Correo: `admin@sisap.com`
- Contrasena: `Admin123`

Usuarios adicionales de prueba:

- Auditor/Revisor: `auditor@sisap.com` / `Auditor123`
- Cliente: `cliente@sisap.com` / `Cliente123`
- Encargado de organización: `organizacion@sisap.com` / `Organizacion123`
- Encargado de departamento: `departamento@sisap.com` / `Departamento123`

Si la base ya existe en XAMPP y no quieres recrearla, ejecuta solo:

```bash
mysql -u root -p < database/seed_test_users.sql
```

## Backend

```bash
cd backend
npm install
npm run dev
```

Variables esperadas en `backend/.env`:

```env
PORT=4000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=sisap_cert
JWT_SECRET=clave_secreta_sisap
FRONTEND_URL=http://localhost:5173
```

El backend debe quedar en:

```text
http://localhost:4000
```

Prueba API:

```text
http://localhost:4000/api/health
```

Respuesta esperada:

```json
{ "ok": true, "message": "API SISAP-CERT funcionando" }
```

## Frontend

```bash
cd frontend
npm install
npm run dev
```

Variables esperadas en `frontend/.env`:

```env
VITE_API_URL=http://localhost:4000/api
```

Vite puede abrir en:

```text
http://localhost:5173
http://127.0.0.1:5173
http://localhost:5174
http://127.0.0.1:5174
```

Todos esos origenes estan permitidos por CORS en desarrollo.

## Login

El frontend hace `POST` a:

```text
http://localhost:4000/api/auth/login
```

Credenciales:

```text
admin@sisap.com
Admin123
```

El formulario de login abre vacio. No guarda correo ni contrasena; solo guarda el token JWT de sesion.

El backend consulta MySQL, lee `password_hash` y valida con:

```js
bcrypt.compare(password, usuario.password_hash)
```

## Permisos por rol

Administrador:

- Acceso completo a todos los modulos.
- Puede crear, ver, editar y eliminar.

Auditor/Revisor:

- Dashboard.
- Evidencias: solo ver/listar.
- Revisiones: ver, crear y editar.
- Reportes: ver y generar PDF.
- Auditoria: solo ver/listar.

Cliente:

- Dashboard.
- Actividades: ver.
- Evidencias: subir y ver.
- Reportes: ver.
- Sin acceso a Usuarios, Roles, Estados ni Auditoria.

Encargado de organización:

- Dashboard.
- Organizaciones: ver/editar.
- Departamentos: crear/ver/editar.
- Usuarios: ver.
- Actividades: crear/ver/editar.
- Evidencias: subir/ver.
- Reportes: ver/generar PDF.
- Revisiones: ver.
- Estados: consulta auxiliar para formularios, sin administrarlos.

Encargado de departamento:

- Dashboard.
- Actividades: crear/ver/editar.
- Evidencias: subir/ver.
- Reportes: ver/generar PDF.
- Revisiones: solo ver.
- Estados: consulta auxiliar para formularios, sin administrarlos.

## Evidencias

Los archivos se suben desde el modulo Evidencias. El backend los guarda en `backend/uploads` y registra la informacion en MySQL.

## Reportes

El modulo Reportes permite filtrar y generar PDF desde el backend con `pdfkit`.

## Despliegue

Backend en Railway:

- Root: `backend`
- Start command: `npm start`
- Variables: las mismas de `backend/.env`, usando los datos reales de MySQL Railway.
- `FRONTEND_URL` debe ser el dominio de Netlify.

Frontend en Netlify:

- Root: `frontend`
- Build command: `npm run build`
- Publish directory: `dist`
- Variable: `VITE_API_URL=https://tu-backend.railway.app/api`
