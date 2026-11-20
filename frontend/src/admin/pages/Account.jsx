import { useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { PageHeader, useAdminUI } from '../components/AdminUI.jsx';
import { adminApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext.jsx';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

const EMPTY = { currentPassword: '', newPassword: '', confirmPassword: '' };

export default function AdminAccount() {
  useDocumentMeta('Mi cuenta');

  const { admin } = useAuth();
  const { notify } = useAdminUI();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');

    if (form.newPassword.length < 8) {
      setError('La nueva contrasena debe tener al menos 8 caracteres.');
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError('Las contrasenas no coinciden.');
      return;
    }

    setSaving(true);
    try {
      await adminApi.changePassword(form);
      setForm(EMPTY);
      notify('Contrasena actualizada.');
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader title="Mi cuenta" subtitle="Datos de acceso al panel." />

      <div className="account">
        <section className="card account__card">
          <span className="icon-circle">
            <Icon name="usuario" size={22} />
          </span>
          <h2>{admin?.name}</h2>
          <p>{admin?.email}</p>
          <span className="field__hint">
            Para crear otro administrador, agrega sus datos en el .env del backend y vuelve a correr
            el seed.
          </span>
        </section>

        <section className="card account__card">
          <h2 className="admin-form__title">Cambiar contrasena</h2>

          <form className="stack" onSubmit={submit} noValidate>
            <div className="field">
              <label className="field__label" htmlFor="ac-current">
                Contrasena actual
              </label>
              <input
                id="ac-current"
                className="input"
                type="password"
                autoComplete="current-password"
                value={form.currentPassword}
                onChange={(event) => setForm({ ...form, currentPassword: event.target.value })}
                required
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="ac-new">
                Nueva contrasena
              </label>
              <input
                id="ac-new"
                className="input"
                type="password"
                autoComplete="new-password"
                value={form.newPassword}
                onChange={(event) => setForm({ ...form, newPassword: event.target.value })}
                required
              />
              <span className="field__hint">Minimo 8 caracteres.</span>
            </div>

            <div className="field">
              <label className="field__label" htmlFor="ac-confirm">
                Repite la nueva contrasena
              </label>
              <input
                id="ac-confirm"
                className="input"
                type="password"
                autoComplete="new-password"
                value={form.confirmPassword}
                onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })}
                required
              />
            </div>

            {error && <div className="alert alert--error">{error}</div>}

            <button type="submit" className="btn" disabled={saving}>
              {saving ? 'Guardando...' : 'Actualizar contrasena'}
            </button>
          </form>
        </section>
      </div>
    </>
  );
}
