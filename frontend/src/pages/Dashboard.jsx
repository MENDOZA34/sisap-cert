import { useEffect, useState } from 'react';
import { Activity, Building2, FileArchive, FileText, Layers, Users } from 'lucide-react';
import { api } from '../services/api.js';

const cards = [
  { key: 'usuarios', label: 'Usuarios', icon: Users },
  { key: 'organizaciones', label: 'Organizaciones', icon: Building2 },
  { key: 'departamentos', label: 'Departamentos', icon: Layers },
  { key: 'actividades', label: 'Actividades', icon: Activity },
  { key: 'evidencias', label: 'Evidencias', icon: FileArchive },
  { key: 'reportes', label: 'Reportes', icon: FileText }
];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.list('dashboard')
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="alert error">{error}</p>;
  if (!data) return <p className="muted">Cargando dashboard...</p>;

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h2>Dashboard</h2>
          <p>Estado operativo del proceso de certificacion.</p>
        </div>
      </div>

      <div className="metric-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <article className="metric" key={card.key}>
              <Icon size={22} />
              <span>{card.label}</span>
              <strong>{data.totals?.[card.key] ?? 0}</strong>
            </article>
          );
        })}
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <h3>Ultimas evidencias subidas</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Archivo</th>
                  <th>Actividad</th>
                  <th>Usuario</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {data.ultimasEvidencias.map((row) => (
                  <tr key={row.id}>
                    <td>{row.nombre_archivo}</td>
                    <td>{row.actividad}</td>
                    <td>{row.usuario}</td>
                    <td>{row.estado}</td>
                  </tr>
                ))}
                {!data.ultimasEvidencias.length && <tr><td colSpan="4">Sin evidencias registradas.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
        <section className="panel">
          <h3>Estado general del proceso</h3>
          <div className="status-list">
            {data.estadoGeneral.map((item) => (
              <div key={item.estado} className="status-row">
                <span>{item.estado}</span>
                <strong>{item.total}</strong>
              </div>
            ))}
            {!data.estadoGeneral.length && <p className="muted">Sin estados de actividad.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
