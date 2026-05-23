import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout.jsx';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import CrudPage from './pages/CrudPage.jsx';
import Evidencias from './pages/Evidencias.jsx';
import Reportes from './pages/Reportes.jsx';
import { moduleConfigs } from './pages/moduleConfigs.js';
import { useAuth } from './context/AuthContext.jsx';
import { normalizeRole, roleNames } from './utils/roles.js';

export default function App() {
  const { user } = useAuth();
  const currentRole = normalizeRole(user?.rol);
  const isAdmin = currentRole === roleNames.admin;
  const isAuditor = currentRole === roleNames.auditor;
  const isCliente = currentRole === roleNames.cliente;
  const isEncargadoOrganizacion = currentRole === roleNames.encargadoOrganizacion;
  const isEncargadoDepartamento = currentRole === roleNames.encargadoDepartamento;
  const canManageOperational = isAdmin || isEncargadoOrganizacion || isEncargadoDepartamento;

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={(
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        )}
      >
        <Route index element={<Dashboard />} />
        <Route
          path="usuarios"
          element={(
            <CrudPage
              config={moduleConfigs.usuarios}
              canCreate={isAdmin}
              canEdit={isAdmin}
              canDelete={isAdmin}
            />
          )}
        />
        <Route
          path="roles"
          element={(
            <CrudPage
              config={moduleConfigs.roles}
              canCreate={isAdmin}
              canEdit={isAdmin}
              canDelete={isAdmin}
              readOnly={!isAdmin}
            />
          )}
        />
        <Route
          path="organizaciones"
          element={(
            <CrudPage
              config={moduleConfigs.organizaciones}
              canCreate={isAdmin}
              canEdit={isAdmin || isEncargadoOrganizacion}
              canDelete={isAdmin}
            />
          )}
        />
        <Route
          path="departamentos"
          element={(
            <CrudPage
              config={moduleConfigs.departamentos}
              canCreate={isAdmin || isEncargadoOrganizacion}
              canEdit={isAdmin || isEncargadoOrganizacion}
              canDelete={isAdmin}
            />
          )}
        />
        <Route
          path="actividades"
          element={(
            <CrudPage
              config={moduleConfigs.actividades}
              canCreate={canManageOperational}
              canEdit={canManageOperational}
              canDelete={isAdmin}
              readOnly={isCliente || isAuditor}
            />
          )}
        />
        <Route
          path="evidencias"
          element={(
            <Evidencias
              canUpload={isAdmin || isCliente || isEncargadoOrganizacion || isEncargadoDepartamento}
              canDelete={isAdmin}
            />
          )}
        />
        <Route
          path="reportes"
          element={(
            <Reportes
              canCreate={canManageOperational}
              canEdit={canManageOperational}
              canDelete={isAdmin}
              canDownload={isAdmin || isAuditor || isCliente || isEncargadoOrganizacion || isEncargadoDepartamento}
            />
          )}
        />
        <Route
          path="revisiones"
          element={(
            <CrudPage
              config={moduleConfigs.revisiones}
              canCreate={isAdmin || isAuditor}
              canEdit={isAdmin || isAuditor}
              canDelete={isAdmin}
              readOnly={isEncargadoOrganizacion || isEncargadoDepartamento}
            />
          )}
        />
        <Route
          path="estados"
          element={(
            <CrudPage
              config={moduleConfigs.estados}
              canCreate={isAdmin}
              canEdit={isAdmin}
              canDelete={isAdmin}
              readOnly={!isAdmin}
            />
          )}
        />
        <Route
          path="auditoria"
          element={(
            <CrudPage
              config={moduleConfigs.auditoria}
              canCreate={isAdmin}
              canEdit={isAdmin}
              canDelete={isAdmin}
              readOnly={!isAdmin}
            />
          )}
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
