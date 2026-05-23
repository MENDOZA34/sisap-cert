import { useEffect, useState } from 'react';
import { FileUp, RefreshCw, Trash2 } from 'lucide-react';
import { API_BASE_URL, api } from '../services/api.js';

export default function Evidencias({ canUpload = true, canDelete = true }) {
  const [rows, setRows] = useState([]);
  const [actividades, setActividades] = useState([]);
  const [estados, setEstados] = useState([]);
  const [form, setForm] = useState({ nombre_archivo: '', actividad_id: '', estado_id: '', archivo: null });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadData() {
    try {
      const [evidencias, actividadData, estadoData] = await Promise.all([
        api.list('evidencias'),
        canUpload ? api.list('actividades').catch(() => []) : Promise.resolve([]),
        canUpload ? api.list('estados').catch(() => []) : Promise.resolve([])
      ]);
      setRows(evidencias);
      setActividades(actividadData);
      setEstados(estadoData.filter((estado) => estado.tipo === 'evidencia' || estado.tipo === 'actividad'));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function upload(event) {
    event.preventDefault();
    setError('');
    setMessage('');

    if (!form.archivo) {
      setError('Selecciona un archivo.');
      return;
    }

    const data = new FormData();
    data.append('archivo', form.archivo);
    data.append('nombre_archivo', form.nombre_archivo || form.archivo.name);
    data.append('actividad_id', form.actividad_id);
    if (form.estado_id) {
      data.append('estado_id', form.estado_id);
    }

    try {
      await api.uploadEvidence(data);
      setMessage('Evidencia subida correctamente.');
      setForm({ nombre_archivo: '', actividad_id: '', estado_id: '', archivo: null });
      event.target.reset();
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    if (!window.confirm('Deseas eliminar esta evidencia?')) return;
    try {
      await api.remove('evidencias', id);
      setMessage('Evidencia eliminada.');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h2>Evidencias</h2>
          <p>Subida y seguimiento de archivos asociados a actividades.</p>
        </div>
        <button className="secondary icon-text" type="button" onClick={loadData}><RefreshCw size={17} /> Actualizar</button>
      </div>

      {message && <p className="alert success">{message}</p>}
      {error && <p className="alert error">{error}</p>}

      {canUpload && (
        <section className="panel">
          <h3>Nueva evidencia</h3>
          <form className="form-grid" onSubmit={upload}>
            <label>
              Nombre del archivo
              <input value={form.nombre_archivo} onChange={(event) => setForm({ ...form, nombre_archivo: event.target.value })} />
            </label>
            <label>
              Actividad
              <select value={form.actividad_id} required onChange={(event) => setForm({ ...form, actividad_id: event.target.value })}>
                <option value="">Seleccionar</option>
                {actividades.map((actividad) => <option key={actividad.id} value={actividad.id}>{actividad.titulo}</option>)}
              </select>
            </label>
            {Boolean(estados.length) && (
              <label>
                Estado
                <select value={form.estado_id} required onChange={(event) => setForm({ ...form, estado_id: event.target.value })}>
                  <option value="">Seleccionar</option>
                  {estados.map((estado) => <option key={estado.id} value={estado.id}>{estado.nombre}</option>)}
                </select>
              </label>
            )}
            <label>
              Archivo
              <input type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx" required onChange={(event) => setForm({ ...form, archivo: event.target.files[0] })} />
            </label>
            <div className="form-actions">
              <button type="submit" className="primary icon-text"><FileUp size={18} /> Subir evidencia</button>
            </div>
          </form>
        </section>
      )}

      <section className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Archivo</th>
                <th>Actividad</th>
                <th>Usuario</th>
                <th>Estado</th>
                <th>Tipo</th>
                <th>Fecha</th>
                {canDelete && <th>Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td><a href={row.ruta?.startsWith('http') ? row.ruta : `${API_BASE_URL}${row.ruta}`} target="_blank" rel="noreferrer">{row.nombre_archivo}</a></td>
                  <td>{row.actividad}</td>
                  <td>{row.usuario}</td>
                  <td>{row.estado}</td>
                  <td>{row.mime_type}</td>
                  <td>{row.fecha_subida}</td>
                  {canDelete && <td><button type="button" className="ghost danger" onClick={() => remove(row.id)}><Trash2 size={17} /></button></td>}
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={canDelete ? 7 : 6}>Sin evidencias registradas.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
