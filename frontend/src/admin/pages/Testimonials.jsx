import { useCallback, useEffect, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Modal, PageHeader, TableState, useAdminUI } from '../components/AdminUI.jsx';
import { adminApi } from '../../services/api';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

const EMPTY = { name: '', role: '', message: '', rating: '5', active: true, position: '0' };

export default function AdminTestimonials() {
  useDocumentMeta('Testimonios');

  const { notify, confirm } = useAdminUI();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    adminApi
      .testimonials()
      .then((response) => setItems(response.testimonials))
      .catch((apiError) => notify(apiError.message, 'error'))
      .finally(() => setLoading(false));
  }, [notify]);

  useEffect(load, [load]);

  const openNew = () => {
    setForm(EMPTY);
    setError('');
    setEditing('new');
  };

  const openEdit = (item) => {
    setForm({
      name: item.name,
      role: item.role || '',
      message: item.message,
      rating: String(item.rating),
      active: item.active,
      position: String(item.position),
    });
    setError('');
    setEditing(item);
  };

  const save = async (event) => {
    event.preventDefault();
    if (form.name.trim().length < 2 || form.message.trim().length < 10) {
      setError('Completa el nombre y el testimonio.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      role: form.role.trim() || null,
      message: form.message.trim(),
      rating: Number(form.rating) || 5,
      active: form.active,
      position: Number(form.position) || 0,
    };

    setSaving(true);
    try {
      if (editing === 'new') await adminApi.createTestimonial(payload);
      else await adminApi.updateTestimonial(editing.id, payload);
      notify('Testimonio guardado.');
      setEditing(null);
      load();
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    const ok = await confirm({
      title: `Eliminar testimonio de ${item.name}`,
      message: 'Desaparecera del carrusel del inicio.',
      confirmLabel: 'Eliminar',
      danger: true,
    });
    if (!ok) return;

    try {
      await adminApi.deleteTestimonial(item.id);
      notify('Testimonio eliminado.');
      load();
    } catch (apiError) {
      notify(apiError.message, 'error');
    }
  };

  return (
    <>
      <PageHeader title="Testimonios" subtitle="Lo que aparece en el carrusel del inicio.">
        <button type="button" className="btn btn--sm" onClick={openNew}>
          <Icon name="mas" size={16} strokeWidth={2.6} />
          Nuevo testimonio
        </button>
      </PageHeader>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Persona</th>
              <th>Testimonio</th>
              <th>Estrellas</th>
              <th>Estado</th>
              <th className="table__actions-head">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <TableState
              loading={loading}
              empty={!loading && items.length === 0}
              emptyTitle="Sin testimonios"
              emptyText="Agrega las opiniones de los afiliados."
            />

            {!loading &&
              items.map((item) => (
                <tr key={item.id}>
                  <td data-label="Persona">
                    <strong>{item.name}</strong>
                    {item.role && <small className="table__sub">{item.role}</small>}
                  </td>
                  <td data-label="Testimonio" className="table__text">
                    {item.message}
                  </td>
                  <td data-label="Estrellas">
                    <span className="table__stars">
                      {Array.from({ length: item.rating }).map((_, index) => (
                        <Icon key={index} name="estrella" size={13} />
                      ))}
                    </span>
                  </td>
                  <td data-label="Estado">
                    <span className={`badge ${item.active ? 'badge--ok' : 'badge--muted'}`}>
                      {item.active ? 'Visible' : 'Oculto'}
                    </span>
                  </td>
                  <td data-label="Acciones">
                    <div className="table__actions">
                      <button type="button" className="icon-btn" onClick={() => openEdit(item)} aria-label={`Editar testimonio de ${item.name}`}>
                        <Icon name="ajustes" size={16} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn--danger"
                        onClick={() => remove(item)}
                        aria-label={`Eliminar testimonio de ${item.name}`}
                      >
                        <Icon name="basura" size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <Modal
          title={editing === 'new' ? 'Nuevo testimonio' : `Editar testimonio`}
          onClose={() => setEditing(null)}
        >
          <form className="stack" onSubmit={save} noValidate>
            <div className="admin-form__row">
              <div className="field">
                <label className="field__label" htmlFor="t-name">
                  Nombre
                </label>
                <input
                  id="t-name"
                  className="input"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="t-role">
                  Rol o antiguedad
                </label>
                <input
                  id="t-role"
                  className="input"
                  value={form.role}
                  onChange={(event) => setForm({ ...form, role: event.target.value })}
                  placeholder="Afiliada desde 2023"
                />
              </div>
            </div>

            <div className="field">
              <label className="field__label" htmlFor="t-message">
                Testimonio
              </label>
              <textarea
                id="t-message"
                className="textarea"
                rows={5}
                value={form.message}
                onChange={(event) => setForm({ ...form, message: event.target.value })}
                maxLength={400}
              />
            </div>

            <div className="admin-form__row">
              <div className="field">
                <label className="field__label" htmlFor="t-rating">
                  Estrellas
                </label>
                <select
                  id="t-rating"
                  className="select"
                  value={form.rating}
                  onChange={(event) => setForm({ ...form, rating: event.target.value })}
                >
                  {[5, 4, 3, 2, 1].map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="t-position">
                  Orden
                </label>
                <input
                  id="t-position"
                  className="input"
                  type="number"
                  min="0"
                  value={form.position}
                  onChange={(event) => setForm({ ...form, position: event.target.value })}
                />
              </div>
            </div>

            <label className="checkbox">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(event) => setForm({ ...form, active: event.target.checked })}
              />
              Visible en el sitio
            </label>

            {error && <div className="alert alert--error">{error}</div>}

            <div className="modal__actions">
              <button type="button" className="btn btn--ghost" onClick={() => setEditing(null)}>
                Cancelar
              </button>
              <button type="submit" className="btn" disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
