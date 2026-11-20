import { useEffect } from 'react';

const BASE_TITLE = 'Olympus Gym Villapinzon';

/** Titulo y meta description por pagina (SEO basico sin dependencias). */
export function useDocumentMeta(title, description) {
  useEffect(() => {
    document.title = title ? `${title} | ${BASE_TITLE}` : `${BASE_TITLE} | Gimnasio y tienda de suplementos`;

    if (description) {
      let tag = document.querySelector('meta[name="description"]');
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute('name', 'description');
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', description);
    }
  }, [title, description]);
}
