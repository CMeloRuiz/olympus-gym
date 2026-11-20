import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import Icon from '../../components/Icon.jsx';

const AdminUIContext = createContext(null);

/** Avisos cortos y dialogo de confirmacion compartidos por todo el panel. */
export function AdminUIProvider({ children }) {
  const [toast, setToast] = useState(null);
  const [confirmState, setConfirmState] = useState(null);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((message, tone = 'ok') => setToast({ message, tone, id: Date.now() }), []);

  const confirm = useCallback(
    (options) =>
      new Promise((resolve) => {
        setConfirmState({ ...options, resolve });
      }),
    []
  );

  const closeConfirm = (value) => {
    if (confirmState) confirmState.resolve(value);
    setConfirmState(null);
  };

  const value = useMemo(() => ({ notify, confirm }), [notify, confirm]);

  return (
    <AdminUIContext.Provider value={value}>
      {children}

      {toast && (
        <div className={`toast toast--${toast.tone}`} role="status" aria-live="polite">
          <Icon name={toast.tone === 'error' ? 'cerrar' : 'check'} size={16} strokeWidth={3} />
          {toast.message}
        </div>
      )}

      {confirmState && (
        <div className="modal" role="dialog" aria-modal="true" aria-label={confirmState.title}>
          <button type="button" className="modal__backdrop" onClick={() => closeConfirm(false)} aria-label="Cancelar" />
          <div className="modal__panel modal__panel--sm">
            <h3>{confirmState.title}</h3>
            <p>{confirmState.message}</p>
            <div className="modal__actions">
              <button type="button" className="btn btn--ghost" onClick={() => closeConfirm(false)}>
                Cancelar
              </button>
              <button
                type="button"
                className={confirmState.danger ? 'btn btn--danger' : 'btn'}
                onClick={() => closeConfirm(true)}
              >
                {confirmState.confirmLabel || 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminUIContext.Provider>
  );
}

export function useAdminUI() {
  const context = useContext(AdminUIContext);
  if (!context) throw new Error('useAdminUI debe usarse dentro de AdminUIProvider');
  return context;
}

/** Cabecera estandar de cada pantalla del panel. */
export function PageHeader({ title, subtitle, children }) {
  return (
    <header className="admin-page__header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children && <div className="admin-page__header-actions">{children}</div>}
    </header>
  );
}

/** Ventana modal reutilizable para los formularios del panel. */
export function Modal({ title, onClose, children, wide = false }) {
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.classList.add('is-locked');
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.classList.remove('is-locked');
    };
  }, [onClose]);

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" className="modal__backdrop" onClick={onClose} aria-label="Cerrar" />
      <div className={`modal__panel${wide ? ' modal__panel--wide' : ''}`}>
        <header className="modal__head">
          <h3>{title}</h3>
          <button type="button" className="modal__close" onClick={onClose} aria-label="Cerrar">
            <Icon name="cerrar" size={20} />
          </button>
        </header>
        <div className="modal__body">{children}</div>
      </div>
    </div>
  );
}

/** Estado vacio y estado de carga para tablas. */
export function TableState({ loading, empty, emptyTitle, emptyText, colSpan = 5 }) {
  if (loading) {
    return (
      <tr>
        <td colSpan={colSpan}>
          <div className="skeleton" style={{ height: 18, margin: '8px 0' }} />
          <div className="skeleton" style={{ height: 18, margin: '8px 0', width: '70%' }} />
          <div className="skeleton" style={{ height: 18, margin: '8px 0', width: '85%' }} />
        </td>
      </tr>
    );
  }

  if (empty) {
    return (
      <tr>
        <td colSpan={colSpan}>
          <div className="admin-empty">
            <strong>{emptyTitle}</strong>
            <span>{emptyText}</span>
          </div>
        </td>
      </tr>
    );
  }

  return null;
}
