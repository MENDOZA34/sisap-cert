import { useEffect, useState } from 'react';
import { Download, Edit2, Plus, RefreshCw, Save, Trash2, X } from 'lucide-react';
import { api } from '../services/api.js';

const blank = {
  titulo: '',
  descripcion: '',
  organizacion_id: '',
  departamento_id: '',
  estado_id: '',
  fecha_inicio: '',
  fecha_fin: ''
};

export default function Reportes({ canCreate = true, canEdit = true, canDelete = true, canDownload = true }) {
  const [rows, setRows] = useState([]);
  const [organizaciones, setOrganizaciones] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);
  const [estados, setEstados] = useState([]);
  const [form, setForm] = useState(blank);
  const [filters, setFilters] = useState({ organizacion_id: '', departamento_id: '', estado_id: '', desde: '', hasta: '' });
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function safeList(resource) {
    try {
      return await api.list(resource);
    } catch {
      return [];
    }
  }

  async function loadData(nextFilters = filters) {
    try {
      const [reportes, orgs, deps, estadoData] = await Promise.all([
        api.list('reportes', nextFilters),
        safeList('organizaciones'),
        safeList('departamentos'),
        safeList('estados')
      ]);
      setRows(reportes);
      setOrganizaciones(orgs);
      setDepartamentos(deps);
      setEstados(estadoData.filter((estado) => estado.tipo === 'reporte' || estado.tipo === 'actividad'));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openCreate() {
    setForm(blank);
    setEditing(null);
    setShowForm(true);
  }

  function openEdit(row) {
    setForm({
      titulo: row.titulo || '',
      descripcion: row.descripcion || '',
      organizacion_id: row.organizacion_id || '',
      departamento_id: row.departamento_id || '',
      estado_id: row.estado_id || '',
      fecha_inicio: row.fecha_inicio || '',
      fecha_fin: row.fecha_fin || ''
    });
    setEditing(row.id);
    setShowForm(true);
  }

  async function save(event) {
    event.preventDefault();
    try {
      if (editing) {
        await api.update('reportes', editing, form);
        setMessage('Reporte actualizado.');
      } else {
        await api.create('reportes', form);
        setMessage('Reporte creado.');
      }
      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    if (!window.confirm('Deseas eliminar este reporte?')) return;
    try {
      await api.remove('reportes', id);
      setMessage('Reporte eliminado.');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function downloadPdf(id) {
    try {
      const blob = await api.generateReportPdf(id);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `reporte-${id}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h2>Reportes</h2>
          <p>Filtros, consulta y generacion de PDF.</p>
        </div>
        {canCreate && <button type="button" className="primary icon-text" onClick={openCreate}><Plus size={18} /> Nuevo</button>}
      </div>

      {message && <p className="alert success">{message}</p>}
      {error && <p className="alert error">{error}</p>}

      <section className="panel">
        <form className="filters" onSubmit={(event) => { event.preventDefault(); loadData(filters); }}>
          <select value={filters.organizacion_id} onChange={(event) => setFilters({ ...filters, organizacion_id: event.target.value })}>
            <option value="">Organizacion</option>
            {organizaciones.map((item) => <option key={item.id} value={item.id}>{item.nombre}</option>)}
          </select>
          <select value={filters.departamento_id} onChange={(event) => setFilters({ ...filters, departamento_id: event.target.value })}>
            <option value="">Departamento</option>
            {departamentos.map((item) => <option key={item.id} value={item.id}>{item.nombre}</option>)}
          </select>
          <select value={filters.estado_id} onChange={(event) => setFilters({ ...filters, estado_id: event.target.value })}>
            <option value="">Estado</option>
            {estados.map((item) => <option key={item.id} value={item.id}>{item.nombre}</option>)}
          </select>
          <input type="date" value={filters.desde} onChange={(event) => setFilters({ ...filters, desde: event.target.value })} />
          <input type="date" value={filters.hasta} onChange={(event) => setFilters({ ...filters, hasta: event.target.value })} />
          <button className="secondary icon-text" type="submit"><RefreshCw size={17} /> Filtrar</button>
        </form>
      </section>

      {showForm && (canCreate || canEdit) && (
        <section className="panel">
          <div className="panel-heading">
            <h3>{editing ? 'Editar reporte' : 'Crear reporte'}</h3>
            <button type="button" className="ghost" onClick={() => setShowForm(false)}><X size={18} /></button>
          </div>
          <form className="form-grid" onSubmit={save}>
            <label>Titulo<input required value={form.titulo} onChange={(event) => setForm({ ...form, titulo: event.target.value })} /></label>
            <label>Organizacion<select required value={form.organizacion_id} onChange={(event) => setForm({ ...form, organizacion_id: event.target.value })}><option value="">Seleccionar</option>{organizaciones.map((item) => <option key={item.id} value={item.id}>{item.nombre}</option>)}</select></label>
            <label>Departamento<select value={form.departamento_id} onChange={(event) => setForm({ ...form, departamento_id: event.target.value })}><option value="">General</option>{departamentos.map((item) => <option key={item.id} value={item.id}>{item.nombre}</option>)}</select></label>
            <label>Estado<select required value={form.estado_id} onChange={(event) => setForm({ ...form, estado_id: event.target.value })}><option value="">Seleccionar</option>{estados.map((item) => <option key={item.id} value={item.id}>{item.nombre}</option>)}</select></label>
            <label>Fecha inicio<input type="date" value={form.fecha_inicio} onChange={(event) => setForm({ ...form, fecha_inicio: event.target.value })} /></label>
            <label>Fecha fin<input type="date" value={form.fecha_fin} onChange={(event) => setForm({ ...form, fecha_fin: event.target.value })} /></label>
            <label className="wide">Descripcion<textarea value={form.descripcion} onChange={(event) => setForm({ ...form, descripcion: event.target.value })} /></label>
            <div className="form-actions"><button className="primary icon-text" type="submit"><Save size={18} /> Guardar</button></div>
          </form>
        </section>
      )}

      <section className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th><th>Titulo</th><th>Organizacion</th><th>Departamento</th><th>Estado</th><th>Fecha</th><th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.id}</td>
                  <td>{row.titulo}</td>
                  <td>{row.organizacion}</td>
                  <td>{row.departamento || 'General'}</td>
                  <td>{row.estado}</td>
                  <td>{row.created_at}</td>
                  <td className="actions">
                    {canDownload && <button type="button" className="ghost" onClick={() => downloadPdf(row.id)} title="PDF"><Download size={17} /></button>}
                    {canEdit && <button type="button" className="ghost" onClick={() => openEdit(row)} title="Editar"><Edit2 size={17} /></button>}
                    {canDelete && <button type="button" className="ghost danger" onClick={() => remove(row.id)} title="Eliminar"><Trash2 size={17} /></button>}
                  </td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan="7">Sin reportes registrados.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
