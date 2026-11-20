import { useCallback, useEffect, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Modal, PageHeader, TableState, useAdminUI } from '../components/AdminUI.jsx';
import { adminApi } from '../../services/api';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

const EMPTY = { name: '', slug: '', description: '', position: '0', active: true };

export default function AdminCategories() {
  useDocumentMeta('Categorias');

  const { notify, confirm } = useAdminUI();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    adminApi
      .categories()
      .then((response) => setCategories(response.categories))
      .catch((apiError) => notify(apiError.message, 'error'))
      .finally(() => setLoading(false));
  }, [notify]);

  useEffect(load, [load]);

  const openNew = () => {
    setForm(EMPTY);
    setError('');
    setEditing('new');
  };

  const openEdit = (category) => {
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description || '',
      position: String(category.position),
      active: category.active,
    });
    setError('');
    setEditing(category);
  };

  const save = async (event) => {
    event.preventDefault();
    if (form.name.trim().length < 2) {
      setError('Escribe el nombre de la categoria.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim() || null,
      position: Number(form.position) || 0,
      active: form.active,
    };

    setSaving(true);
    try {
      if (editing === 'new') await adminApi.createCategory(payload);
      else await adminApi.updateCategory(editing.id, payload);
      notify('Categoria guardada.');
      setEditing(null);
      load();
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (category) => {
    const ok = await confirm({
      title: `Eliminar "${category.name}"`,
      message: 'Solo puedes eliminar categorias sin productos asociados.',
      confirmLabel: 'Eliminar',
      danger: true,
    });
    if (!ok) return;

    try {
      await adminApi.deleteCategory(category.id);
      notify('Categoria eliminada.');
      load();
    } catch (apiError) {
      notify(apiError.message, 'error');
    }
  };

  return (
    <>
      <PageHeader title="Categorias" subtitle="Organiza como se agrupan los productos en la tienda.">
        <button type="button" className="btn btn--sm" onClick={openNew}>
          <Icon name="mas" size={16} strokeWidth={2.6} />
          Nueva categoria
        </button>
      </PageHeader>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Productos</th>
              <th>Orden</th>
              <th>Estado</th>
              <th className="table__actions-head">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <TableState
              loading={loading}
              empty={!loading && categories.length === 0}
              emptyTitle="Sin categorias"
              emptyText="Crea la primera para poder agregar productos."
            />

            {!loading &&
              categories.map((category) => (
                <tr key={category.id}>
                  <td data-label="Nombre">
                    <strong>{category.name}</strong>
                    <small className="table__sub">/{category.slug}</small>
                  </td>
                  <td data-label="Productos">{category.productCount}</td>
                  <td data-label="Orden">{category.position}</td>
                  <td data-label="Estado">
                    <span className={`badge ${category.active ? 'badge--ok' : 'badge--muted'}`}>
                      {category.active ? 'Activa' : 'Oculta'}
                    </span>
                  </td>
                  <td data-label="Acciones">
                    <div className="table__actions">
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => openEdit(category)}
                        aria-label={`Editar ${category.name}`}
                      >
                        <Icon name="ajustes" size={16} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn--danger"
                        onClick={() => remove(category)}
                        aria-label={`Eliminar ${category.name}`}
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
          title={editing === 'new' ? 'Nueva categoria' : `Editar ${editing.name}`}
          onClose={() => setEditing(null)}
        >
          <form className="stack" onSubmit={save} noValidate>
            <div className="field">
              <label className="field__label" htmlFor="c-name">
                Nombre
              </label>
              <input
                id="c-name"
                className="input"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="Proteinas"
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="c-description">
                Descripcion (opcional)
              </label>
              <input
                id="c-description"
                className="input"
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
              />
            </div>

            <div className="admin-form__row">
              <div className="field">
                <label className="field__label" htmlFor="c-position">
                  Orden
                </label>
                <input
                  id="c-position"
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
                Activa
              </label>
            </div>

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
