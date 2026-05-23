import { useEffect, useMemo, useState } from 'react';
import { Edit2, Plus, RefreshCw, Save, Trash2, X } from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

function emptyForm(fields) {
  return fields.reduce((acc, field) => {
    acc[field.name] = field.type === 'checkbox' ? true : '';
    return acc;
  }, {});
}

export default function CrudPage({ config, readOnly = false, canCreate = !readOnly, canEdit = !readOnly, canDelete = !readOnly }) {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [options, setOptions] = useState({});
  const [form, setForm] = useState(emptyForm(config.fields));
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const optionSources = useMemo(() => [...new Set(config.fields.filter((field) => field.source).map((field) => field.source))], [config]);

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const [records, ...sourceData] = await Promise.all([
        api.list(config.resource),
        ...optionSources.map((source) => api.list(source).catch(() => []))
      ]);
      setRows(records);
      const nextOptions = {};
      optionSources.forEach((source, index) => {
        nextOptions[source] = sourceData[index];
      });
      setOptions(nextOptions);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setForm(emptyForm(config.fields));
    setEditing(null);
    setShowForm(false);
    loadData();
  }, [config.resource]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm(config.fields));
    setShowForm(true);
    setMessage('');
    setError('');
  }

  function openEdit(row) {
    const nextForm = emptyForm(config.fields);
    config.fields.forEach((field) => {
      nextForm[field.name] = row[field.name] ?? nextForm[field.name];
    });
    nextForm.password = '';
    setEditing(row.id);
    setForm(nextForm);
    setShowForm(true);
  }

  async function save(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    const payload = { ...form };

    if (editing && payload.password === '') {
      delete payload.password;
    }

    if (config.resource === 'revisiones' && !payload.auditor_id && user?.id) {
      payload.auditor_id = user.id;
    }

    try {
      if (editing) {
        await api.update(config.resource, editing, payload);
        setMessage('Registro actualizado correctamente.');
      } else {
        await api.create(config.resource, payload);
        setMessage('Registro creado correctamente.');
      }
      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    const confirmed = window.confirm('Deseas eliminar este registro?');
    if (!confirmed) return;
    try {
      await api.remove(config.resource, id);
      setMessage('Registro eliminado correctamente.');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  function renderField(field) {
    if (field.hideOnEdit && editing) return null;
    const value = form[field.name] ?? '';

    if (field.type === 'textarea') {
      return <textarea value={value} onChange={(event) => setForm({ ...form, [field.name]: event.target.value })} />;
    }

    if (field.type === 'select') {
      if (config.resource === 'revisiones' && field.name === 'auditor_id' && !(options[field.source] || []).length) {
        return <input value={user?.nombre || 'Usuario actual'} disabled readOnly />;
      }

      return (
        <select value={value || ''} required={field.required} onChange={(event) => setForm({ ...form, [field.name]: event.target.value })}>
          <option value="">Seleccionar</option>
          {(options[field.source] || []).map((option) => (
            <option key={option.id} value={option.id}>{option[field.optionLabel]}</option>
          ))}
        </select>
      );
    }

    if (field.type === 'selectStatic') {
      return (
        <select value={value || ''} required={field.required} onChange={(event) => setForm({ ...form, [field.name]: event.target.value })}>
          <option value="">Seleccionar</option>
          {field.options.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      );
    }

    if (field.type === 'checkbox') {
      return (
        <input
          type="checkbox"
          checked={Boolean(value)}
          onChange={(event) => setForm({ ...form, [field.name]: event.target.checked ? 1 : 0 })}
        />
      );
    }

    return (
      <input
        type={field.type || 'text'}
        value={value}
        required={field.required}
        onChange={(event) => setForm({ ...form, [field.name]: event.target.value })}
      />
    );
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h2>{config.title}</h2>
          <p>Administracion de {config.title.toLowerCase()}.</p>
        </div>
        <div className="toolbar">
          <button type="button" className="secondary icon-text" onClick={loadData}>
            <RefreshCw size={17} /> Actualizar
          </button>
          {canCreate && (
            <button type="button" className="primary icon-text" onClick={openCreate}>
              <Plus size={18} /> Nuevo
            </button>
          )}
        </div>
      </div>

      {message && <p className="alert success">{message}</p>}
      {error && <p className="alert error">{error}</p>}

      {showForm && (canCreate || canEdit) && (
        <section className="panel">
          <div className="panel-heading">
            <h3>{editing ? 'Editar registro' : 'Crear registro'}</h3>
            <button type="button" className="ghost" onClick={() => setShowForm(false)}><X size={18} /></button>
          </div>
          <form className="form-grid" onSubmit={save}>
            {config.fields.map((field) => (
              <label key={field.name} className={field.type === 'textarea' ? 'wide' : ''}>
                {field.label}
                {renderField(field)}
              </label>
            ))}
            <div className="form-actions">
              <button type="submit" className="primary icon-text"><Save size={18} /> Guardar</button>
            </div>
          </form>
        </section>
      )}

      <section className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {config.columns.map((column) => <th key={column}>{column.replaceAll('_', ' ')}</th>)}
                {(canEdit || canDelete) && <th>Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  {config.columns.map((column) => (
                    <td key={column}>{row[column] === 1 ? 'Si' : row[column] === 0 ? 'No' : row[column] ?? '-'}</td>
                  ))}
                  {(canEdit || canDelete) && (
                    <td className="actions">
                      {canEdit && <button type="button" className="ghost" onClick={() => openEdit(row)} title="Editar"><Edit2 size={17} /></button>}
                      {canDelete && <button type="button" className="ghost danger" onClick={() => remove(row.id)} title="Eliminar"><Trash2 size={17} /></button>}
                    </td>
                  )}
                </tr>
              ))}
              {!rows.length && (
                <tr><td colSpan={config.columns.length + ((canEdit || canDelete) ? 1 : 0)}>{loading ? 'Cargando...' : 'Sin registros.'}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
