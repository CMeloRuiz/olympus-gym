import { useCallback, useEffect, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Modal, PageHeader, TableState, useAdminUI } from '../components/AdminUI.jsx';
import { adminApi } from '../../services/api';
import { formatCop } from '../../utils/format.js';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

const EMPTY = {
  name: '',
  priceCop: '',
  period: 'mes',
  description: '',
  benefits: '',
  highlighted: false,
  badge: '',
  position: '0',
  active: true,
};

export default function AdminPlans() {
  useDocumentMeta('Planes');

  const { notify, confirm } = useAdminUI();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    adminApi
      .plans()
      .then((response) => setPlans(response.plans))
      .catch((apiError) => notify(apiError.message, 'error'))
      .finally(() => setLoading(false));
  }, [notify]);

  useEffect(load, [load]);

  const openNew = () => {
    setForm(EMPTY);
    setError('');
    setEditing('new');
  };

  const openEdit = (plan) => {
    setForm({
      name: plan.name,
      priceCop: String(plan.priceCop),
      period: plan.period,
      description: plan.description || '',
      benefits: plan.benefits.join('\n'),
      highlighted: plan.highlighted,
      badge: plan.badge || '',
      position: String(plan.position),
      active: plan.active,
    });
    setError('');
    setEditing(plan);
  };

  const save = async (event) => {
    event.preventDefault();
    if (form.name.trim().length < 2) {
      setError('Escribe el nombre del plan.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      priceCop: Number(form.priceCop) || 0,
      period: form.period.trim() || 'mes',
      description: form.description.trim() || null,
      benefits: form.benefits
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      highlighted: form.highlighted,
      badge: form.badge.trim() || null,
      position: Number(form.position) || 0,
      active: form.active,
    };

    setSaving(true);
    try {
      if (editing === 'new') await adminApi.createPlan(payload);
      else await adminApi.updatePlan(editing.id, payload);
      notify('Plan guardado.');
      setEditing(null);
      load();
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (plan) => {
    const ok = await confirm({
      title: `Eliminar "${plan.name}"`,
      message: 'El plan dejara de mostrarse en el inicio. No se puede deshacer.',
      confirmLabel: 'Eliminar',
      danger: true,
    });
    if (!ok) return;

    try {
      await adminApi.deletePlan(plan.id);
      notify('Plan eliminado.');
      load();
    } catch (apiError) {
      notify(apiError.message, 'error');
    }
  };

  return (
    <>
      <PageHeader title="Planes y membresias" subtitle="Lo que se muestra en la seccion de planes del inicio.">
        <button type="button" className="btn btn--sm" onClick={openNew}>
          <Icon name="mas" size={16} strokeWidth={2.6} />
          Nuevo plan
        </button>
      </PageHeader>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Plan</th>
              <th>Precio</th>
              <th>Beneficios</th>
              <th>Estado</th>
              <th className="table__actions-head">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <TableState
              loading={loading}
              empty={!loading && plans.length === 0}
              emptyTitle="Sin planes"
              emptyText="Crea los planes que ofrece el gimnasio."
            />

            {!loading &&
              plans.map((plan) => (
                <tr key={plan.id}>
                  <td data-label="Plan">
                    <strong>{plan.name}</strong>
                    {plan.description && <small className="table__sub">{plan.description}</small>}
                  </td>
                  <td data-label="Precio">
                    {formatCop(plan.priceCop)}
                    <small className="table__sub">por {plan.period}</small>
                  </td>
                  <td data-label="Beneficios">{plan.benefits.length}</td>
                  <td data-label="Estado">
                    <div className="table__badges">
                      <span className={`badge ${plan.active ? 'badge--ok' : 'badge--muted'}`}>
                        {plan.active ? 'Activo' : 'Oculto'}
                      </span>
                      {plan.highlighted && <span className="badge badge--yellow">{plan.badge || 'Destacado'}</span>}
                    </div>
                  </td>
                  <td data-label="Acciones">
                    <div className="table__actions">
                      <button type="button" className="icon-btn" onClick={() => openEdit(plan)} aria-label={`Editar ${plan.name}`}>
                        <Icon name="ajustes" size={16} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn--danger"
                        onClick={() => remove(plan)}
                        aria-label={`Eliminar ${plan.name}`}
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
        <Modal title={editing === 'new' ? 'Nuevo plan' : `Editar ${editing.name}`} onClose={() => setEditing(null)}>
          <form className="stack" onSubmit={save} noValidate>
            <div className="admin-form__row">
              <div className="field">
                <label className="field__label" htmlFor="pl-name">
                  Nombre
                </label>
                <input
                  id="pl-name"
                  className="input"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  placeholder="Olympus"
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="pl-price">
                  Precio (COP)
                </label>
                <input
                  id="pl-price"
                  className="input"
                  type="number"
                  min="0"
                  step="1000"
                  value={form.priceCop}
                  onChange={(event) => setForm({ ...form, priceCop: event.target.value })}
                />
              </div>
            </div>

            <div className="admin-form__row">
              <div className="field">
                <label className="field__label" htmlFor="pl-period">
                  Periodicidad
                </label>
                <input
                  id="pl-period"
                  className="input"
                  value={form.period}
                  onChange={(event) => setForm({ ...form, period: event.target.value })}
                  placeholder="mes"
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="pl-position">
                  Orden
                </label>
                <input
                  id="pl-position"
                  className="input"
                  type="number"
                  min="0"
                  value={form.position}
                  onChange={(event) => setForm({ ...form, position: event.target.value })}
                />
              </div>
            </div>

            <div className="field">
              <label className="field__label" htmlFor="pl-description">
                Descripcion corta
              </label>
              <input
                id="pl-description"
                className="input"
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="pl-benefits">
                Beneficios (uno por linea)
              </label>
              <textarea
                id="pl-benefits"
                className="textarea"
                rows={6}
                value={form.benefits}
                onChange={(event) => setForm({ ...form, benefits: event.target.value })}
                placeholder={'Acceso a sala de musculacion\nZona de cardio'}
              />
            </div>

            <div className="admin-form__row">
              <div className="field">
                <label className="field__label" htmlFor="pl-badge">
                  Etiqueta destacada
                </label>
                <input
                  id="pl-badge"
                  className="input"
                  value={form.badge}
                  onChange={(event) => setForm({ ...form, badge: event.target.value })}
                  placeholder="MAS ELEGIDO"
                />
              </div>

              <div className="stack admin-form__checks">
                <label className="checkbox">
                  <input
                    type="checkbox"
                    checked={form.highlighted}
                    onChange={(event) => setForm({ ...form, highlighted: event.target.checked })}
                  />
                  Destacar este plan
                </label>
                <label className="checkbox">
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(event) => setForm({ ...form, active: event.target.checked })}
                  />
                  Visible en el sitio
                </label>
              </div>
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
