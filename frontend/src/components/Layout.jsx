import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  Building2,
  ClipboardCheck,
  FileArchive,
  FileText,
  Gauge,
  History,
  Layers,
  LogOut,
  ShieldCheck,
  Users,
  Workflow
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { hasRole } from '../utils/roles.js';

const navItems = [
  { to: '/', label: 'Dashboard', icon: Gauge, roles: ['Administrador', 'Auditor/Revisor', 'Cliente', 'Encargado de organización', 'Encargado de departamento'] },
  { to: '/usuarios', label: 'Usuarios', icon: Users, roles: ['Administrador', 'Encargado de organización'] },
  { to: '/roles', label: 'Roles', icon: ShieldCheck, roles: ['Administrador'] },
  { to: '/organizaciones', label: 'Organizaciones', icon: Building2, roles: ['Administrador', 'Encargado de organización'] },
  { to: '/departamentos', label: 'Departamentos', icon: Layers, roles: ['Administrador', 'Encargado de organización'] },
  { to: '/actividades', label: 'Actividades', icon: Activity, roles: ['Administrador', 'Cliente', 'Encargado de organización', 'Encargado de departamento'] },
  { to: '/evidencias', label: 'Evidencias', icon: FileArchive, roles: ['Administrador', 'Auditor/Revisor', 'Cliente', 'Encargado de organización', 'Encargado de departamento'] },
  { to: '/reportes', label: 'Reportes', icon: FileText, roles: ['Administrador', 'Auditor/Revisor', 'Cliente', 'Encargado de organización', 'Encargado de departamento'] },
  { to: '/revisiones', label: 'Revisiones', icon: ClipboardCheck, roles: ['Administrador', 'Auditor/Revisor', 'Encargado de organización', 'Encargado de departamento'] },
  { to: '/estados', label: 'Estados', icon: Workflow, roles: ['Administrador'] },
  { to: '/auditoria', label: 'Auditoria', icon: History, roles: ['Administrador', 'Auditor/Revisor'] }
];

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">SC</span>
          <div>
            <strong>SISAP-CERT</strong>
            <small>Gestion de certificacion</small>
          </div>
        </div>
        <nav>
          {navItems.filter((item) => hasRole(user?.rol, item.roles)).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? 'active' : '')}>
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>
      <main className="main">
        <header className="topbar">
          <div>
            <strong>{user?.nombre}</strong>
            <small>{user?.rol}</small>
          </div>
          <button type="button" className="icon-text danger" onClick={handleLogout}>
            <LogOut size={18} />
            Cerrar sesion
          </button>
        </header>
        <section className="content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
