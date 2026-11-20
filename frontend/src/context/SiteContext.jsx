import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { publicApi } from '../services/api';

const SiteContext = createContext(null);

/** Valores de respaldo: el sitio se ve bien aunque la API no responda. */
const FALLBACK = {
  hero_badge: 'Gimnasio en Villapinzon, Cundinamarca',
  hero_title_start: 'CONSTRUYE TU',
  hero_title_highlight: 'FUERZA',
  hero_title_end: 'EN OLYMPUS',
  hero_subtitle: 'Musculacion, cardio y entrenamiento funcional con acompanamiento real.',
  hero_cta_primary: 'Empieza ahora',
  hero_cta_secondary: 'Conoce Olympus',
  contact_whatsapp: import.meta.env.VITE_WHATSAPP_NUMBER || '573000000000',
  social_instagram: 'https://www.instagram.com/olympusgym_vi/',
  maps_query: 'Olympus Gym Villapinzon',
};

export function SiteProvider({ children }) {
  const [data, setData] = useState({
    settings: FALLBACK,
    plans: [],
    announcements: [],
    testimonials: [],
    featuredProducts: [],
    categories: [],
  });
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let active = true;

    publicApi
      .bootstrap()
      .then((response) => {
        if (!active) return;
        setData({
          settings: { ...FALLBACK, ...response.settings },
          plans: response.plans || [],
          announcements: response.announcements || [],
          testimonials: response.testimonials || [],
          featuredProducts: response.featuredProducts || [],
          categories: response.categories || [],
        });
        setStatus('ready');
      })
      .catch(() => {
        if (active) setStatus('error');
      });

    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(() => {
    const settings = data.settings;
    const get = (key, fallback = '') => settings[key] || fallback;
    return {
      ...data,
      status,
      get,
      whatsapp: get('contact_whatsapp', import.meta.env.VITE_WHATSAPP_NUMBER || '573000000000'),
      instagram: get('social_instagram', 'https://www.instagram.com/olympusgym_vi/'),
      facebook: get('social_facebook', ''),
    };
  }, [data, status]);

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const context = useContext(SiteContext);
  if (!context) throw new Error('useSite debe usarse dentro de SiteProvider');
  return context;
}
