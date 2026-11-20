import { useEffect, useMemo, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { PageHeader, useAdminUI } from '../components/AdminUI.jsx';
import { adminApi } from '../../services/api';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

/** Orden en que se muestran los bloques (coincide con el orden del inicio). */
const GROUP_ORDER = ['hero', 'metricas', 'nosotros', 'experiencia', 'contacto', 'horarios', 'cta', 'general'];

const GROUP_LABELS = {
  hero: { title: 'Portada (hero)', icon: 'rayo' },
  metricas: { title: 'Metricas', icon: 'grafico' },
  nosotros: { title: 'Quienes somos', icon: 'usuario' },
  experiencia: { title: 'Experiencia y video', icon: 'play' },
  contacto: { title: 'Contacto y redes', icon: 'telefono' },
  horarios: { title: 'Horarios', icon: 'reloj' },
  cta: { title: 'Llamado final', icon: 'megafono' },
  general: { title: 'General', icon: 'ajustes' },
};

export default function AdminSettings() {
  useDocumentMeta('Ajustes del sitio');

  const { notify } = useAdminUI();
  const [settings, setSettings] = useState([]);
  const [values, setValues] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi
      .settings()
      .then((response) => {
        setSettings(response.settings);
        setValues(
          response.settings.reduce((acc, setting) => {
            acc[setting.key] = setting.value;
            return acc;
          }, {})
        );
      })
      .catch((apiError) => notify(apiError.message, 'error'))
      .finally(() => setLoading(false));
  }, [notify]);

  const groups = useMemo(() => {
    const map = new Map();
    settings.forEach((setting) => {
      if (!map.has(setting.group)) map.set(setting.group, []);
      map.get(setting.group).push(setting);
    });
    return [...map.entries()].sort((a, b) => {
      const indexA = GROUP_ORDER.indexOf(a[0]);
      const indexB = GROUP_ORDER.indexOf(b[0]);
      return (indexA === -1 ? 99 : indexA) - (indexB === -1 ? 99 : indexB);
    });
  }, [settings]);

  const dirty = useMemo(
    () => settings.some((setting) => values[setting.key] !== setting.value),
    [settings, values]
  );

  const save = async (event) => {
    event.preventDefault();
    const changed = settings
      .filter((setting) => values[setting.key] !== setting.value)
      .map((setting) => ({ key: setting.key, value: values[setting.key] ?? '' }));

    if (!changed.length) return;

    setSaving(true);
    try {
      const response = await adminApi.updateSettings(changed);
      setSettings(response.settings);
      notify('Ajustes guardados. Recarga el sitio para ver los cambios.');
    } catch (apiError) {
      notify(apiError.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <>
        <PageHeader title="Ajustes del sitio" />
        <div className="skeleton" style={{ height: 400 }} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Ajustes del sitio"
        subtitle="Textos, metricas, horarios y datos de contacto que se muestran en el inicio."
      >
        <button type="button" className="btn btn--sm" onClick={save} disabled={!dirty || saving}>
          {saving ? 'Guardando...' : 'Guardar cambios'}
        </button>
      </PageHeader>

      <form className="settings" onSubmit={save}>
        {groups.map(([group, items]) => {
          const meta = GROUP_LABELS[group] || { title: group, icon: 'ajustes' };
          return (
            <section key={group} className="card settings__group">
              <h2 className="settings__title">
                <span className="icon-circle icon-circle--sm">
                  <Icon name={meta.icon} size={17} />
                </span>
                {meta.title}
              </h2>

              <div className="settings__fields">
                {items.map((setting) => (
                  <div
                    className={`field${setting.type === 'textarea' || setting.type === 'list' ? ' field--full' : ''}`}
                    key={setting.key}
                  >
                    <label className="field__label" htmlFor={`s-${setting.key}`}>
                      {setting.label}
                    </label>

                    {setting.type === 'textarea' || setting.type === 'list' ? (
                      <textarea
                        id={`s-${setting.key}`}
                        className="textarea"
                        rows={setting.type === 'list' ? 5 : 3}
                        value={values[setting.key] ?? ''}
                        onChange={(event) => setValues({ ...values, [setting.key]: event.target.value })}
                      />
                    ) : (
                      <input
                        id={`s-${setting.key}`}
                        className="input"
                        type={setting.type === 'number' ? 'number' : setting.type === 'url' ? 'url' : 'text'}
                        value={values[setting.key] ?? ''}
                        onChange={(event) => setValues({ ...values, [setting.key]: event.target.value })}
                      />
                    )}

                    {setting.type === 'list' && <span className="field__hint">Un elemento por linea.</span>}
                  </div>
                ))}
              </div>
            </section>
          );
        })}

        <div className="settings__foot">
          <button type="submit" className="btn" disabled={!dirty || saving}>
            {saving ? 'Guardando...' : 'Guardar cambios'}
          </button>
          {dirty && <span className="field__hint">Tienes cambios sin guardar.</span>}
        </div>
      </form>
    </>
  );
}
