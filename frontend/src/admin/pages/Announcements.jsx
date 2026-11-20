import { useCallback, useEffect, useRef, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Modal, PageHeader, TableState, useAdminUI } from '../components/AdminUI.jsx';
import { adminApi, resolveImage } from '../../services/api';
import { formatDate, toDateInput } from '../../utils/format.js';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

const EMPTY = {
  title: '',
  description: '',
  eventDate: '',
  eventTime: '',
  note: '',
  ctaLabel: '',
  ctaUrl: '',
  active: true,
  position: '0',
};

const MAX_SIZE = 3 * 1024 * 1024;

export default function AdminAnnouncements() {
  useDocumentMeta('Jornadas y novedades');

  const { notify, confirm } = useAdminUI();
  const fileRef = useRef(null);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    adminApi
      .announcements()
      .then((response) => setItems(response.announcements))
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
      title: item.title,
      description: item.description,
      eventDate: toDateInput(item.eventDate),
      eventTime: item.eventTime || '',
      note: item.note || '',
      ctaLabel: item.ctaLabel || '',
      ctaUrl: item.ctaUrl || '',
      active: item.active,
      position: String(item.position),
    });
    setError('');
    setEditing(item);
  };

  const save = async (event) => {
    event.preventDefault();
    if (form.title.trim().length < 3 || form.description.trim().length < 10) {
      setError('Completa el titulo y la descripcion.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      eventDate: form.eventDate || null,
      eventTime: form.eventTime.trim() || null,
      note: form.note.trim() || null,
      ctaLabel: form.ctaLabel.trim() || null,
      ctaUrl: form.ctaUrl.trim() || null,
      active: form.active,
      position: Number(form.position) || 0,
    };

    setSaving(true);
    try {
      if (editing === 'new') {
        const response = await adminApi.createAnnouncement(payload);
        setEditing(response.announcement);
        notify('Novedad creada. Ya puedes subirle una imagen.');
      } else {
        const response = await adminApi.updateAnnouncement(editing.id, payload);
        setEditing(response.announcement);
        notify('Novedad guardada.');
      }
      load();
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setSaving(false);
    }
  };

  const upload = async (event) => {
    const file = event.target.files?.[0];
    if (!file || editing === 'new') return;

    if (file.size > MAX_SIZE) {
      notify('La imagen supera los 3 MB.', 'error');
      event.target.value = '';
      return;
    }

    const data = new FormData();
    data.append('image', file);

    setUploading(true);
    try {
      const response = await adminApi.uploadAnnouncementImage(editing.id, data);
      setEditing(response.announcement);
      notify('Imagen actualizada.');
      load();
    } catch (apiError) {
      notify(apiError.message, 'error');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const removeImage = async () => {
    try {
      const response = await adminApi.deleteAnnouncementImage(editing.id);
      setEditing(response.announcement);
      notify('Imagen eliminada.');
      load();
    } catch (apiError) {
      notify(apiError.message, 'error');
    }
  };

  const remove = async (item) => {
    const ok = await confirm({
      title: `Eliminar "${item.title}"`,
      message: 'La novedad desaparecera del inicio. No se puede deshacer.',
      confirmLabel: 'Eliminar',
      danger: true,
    });
    if (!ok) return;

    try {
      await adminApi.deleteAnnouncement(item.id);
      notify('Novedad eliminada.');
      load();
    } catch (apiError) {
      notify(apiError.message, 'error');
    }
  };

  const current = editing && editing !== 'new' ? editing : null;

  return (
    <>
      <PageHeader
        title="Jornadas y novedades"
        subtitle="Publica jornadas, promociones y fechas especiales en el inicio."
      >
        <button type="button" className="btn btn--sm" onClick={openNew}>
          <Icon name="mas" size={16} strokeWidth={2.6} />
          Nueva novedad
        </button>
      </PageHeader>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Novedad</th>
              <th>Fecha</th>
              <th>Horario</th>
              <th>Estado</th>
              <th className="table__actions-head">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <TableState
              loading={loading}
              empty={!loading && items.length === 0}
              emptyTitle="Sin novedades"
              emptyText="Publica la proxima jornada del gimnasio."
            />

            {!loading &&
              items.map((item) => (
                <tr key={item.id}>
                  <td data-label="Novedad">
                    <div className="table__product">
                      <span className="table__thumb">
                        {item.imageUrl ? (
                          <img src={resolveImage(item.imageUrl)} alt="" width="44" height="44" loading="lazy" />
                        ) : (
                          <Icon name="megafono" size={18} />
                        )}
                      </span>
                      <strong>{item.title}</strong>
                    </div>
                  </td>
                  <td data-label="Fecha">{formatDate(item.eventDate) || '-'}</td>
                  <td data-label="Horario">{item.eventTime || '-'}</td>
                  <td data-label="Estado">
                    <span className={`badge ${item.active ? 'badge--ok' : 'badge--muted'}`}>
                      {item.active ? 'Publicada' : 'Oculta'}
                    </span>
                  </td>
                  <td data-label="Acciones">
                    <div className="table__actions">
                      <button type="button" className="icon-btn" onClick={() => openEdit(item)} aria-label={`Editar ${item.title}`}>
                        <Icon name="ajustes" size={16} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn--danger"
                        onClick={() => remove(item)}
                        aria-label={`Eliminar ${item.title}`}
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
          title={editing === 'new' ? 'Nueva novedad' : `Editar ${editing.title}`}
          onClose={() => setEditing(null)}
          wide
        >
          <form className="stack" onSubmit={save} noValidate>
            <div className="field">
              <label className="field__label" htmlFor="a-title">
                Titulo
              </label>
              <input
                id="a-title"
                className="input"
                value={form.title}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
                placeholder="Jornada de toma de medidas antropometricas"
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="a-description">
                Descripcion
              </label>
              <textarea
                id="a-description"
                className="textarea"
                rows={4}
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
              />
            </div>

            <div className="admin-form__row">
              <div className="field">
                <label className="field__label" htmlFor="a-date">
                  Fecha (opcional)
                </label>
                <input
                  id="a-date"
                  className="input"
                  type="date"
                  value={form.eventDate}
                  onChange={(event) => setForm({ ...form, eventDate: event.target.value })}
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="a-time">
                  Horario (texto libre)
                </label>
                <input
                  id="a-time"
                  className="input"
                  value={form.eventTime}
                  onChange={(event) => setForm({ ...form, eventTime: event.target.value })}
                  placeholder="8:00 a. m. a 1:00 p. m."
                />
              </div>
            </div>

            <div className="field">
              <label className="field__label" htmlFor="a-note">
                Nota al pie (opcional)
              </label>
              <input
                id="a-note"
                className="input"
                value={form.note}
                onChange={(event) => setForm({ ...form, note: event.target.value })}
                placeholder="Recuerda tener tu mensualidad activa."
              />
            </div>

            <div className="admin-form__row">
              <div className="field">
                <label className="field__label" htmlFor="a-cta">
                  Texto del boton
                </label>
                <input
                  id="a-cta"
                  className="input"
                  value={form.ctaLabel}
                  onChange={(event) => setForm({ ...form, ctaLabel: event.target.value })}
                  placeholder="Agendar mi cita"
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="a-cta-url">
                  Enlace del boton
                </label>
                <input
                  id="a-cta-url"
                  className="input"
                  value={form.ctaUrl}
                  onChange={(event) => setForm({ ...form, ctaUrl: event.target.value })}
                  placeholder="Vacio = abre WhatsApp"
                />
              </div>
            </div>

            <div className="admin-form__row">
              <div className="field">
                <label className="field__label" htmlFor="a-position">
                  Orden
                </label>
                <input
                  id="a-position"
                  className="input"
                  type="number"
                  min="0"
                  value={form.position}
                  onChange={(event) => setForm({ ...form, position: event.target.value })}
                />
              </div>

              <label className="checkbox admin-form__checkbox">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(event) => setForm({ ...form, active: event.target.checked })}
                />
                Publicada en el inicio
              </label>
            </div>

            <div className="field">
              <span className="field__label">Imagen (opcional)</span>
              {editing === 'new' ? (
                <span className="field__hint">Guarda la novedad y despues podras subir la imagen.</span>
              ) : (
                <div className="announcement-image">
                  {current?.imageUrl ? (
                    <>
                      <img src={resolveImage(current.imageUrl)} alt="" />
                      <button type="button" className="btn btn--danger btn--sm" onClick={removeImage}>
                        <Icon name="basura" size={15} />
                        Quitar imagen
                      </button>
                    </>
                  ) : (
                    <span className="announcement-image__empty">
                      <Icon name="imagen" size={26} />
                      Sin imagen
                    </span>
                  )}

                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="sr-only"
                    onChange={upload}
                  />
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                  >
                    {uploading ? 'Subiendo...' : current?.imageUrl ? 'Cambiar imagen' : 'Subir imagen'}
                  </button>
                </div>
              )}
            </div>

            {error && <div className="alert alert--error">{error}</div>}

            <div className="modal__actions">
              <button type="button" className="btn btn--ghost" onClick={() => setEditing(null)}>
                Cerrar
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
