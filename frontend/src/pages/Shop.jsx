import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import Icon from '../components/Icon.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { publicApi } from '../services/api';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';
import { useDocumentMeta } from '../hooks/useDocumentMeta.js';

const PER_PAGE = 12;

const SORTS = [
  { value: 'relevancia', label: 'Relevancia' },
  { value: 'precio-asc', label: 'Precio: menor a mayor' },
  { value: 'precio-desc', label: 'Precio: mayor a menor' },
  { value: 'nombre', label: 'Nombre (A-Z)' },
  { value: 'nuevos', label: 'Mas recientes' },
];

export default function Shop() {
  useDocumentMeta(
    'Tienda de suplementos',
    'Proteinas, creatinas, pre-entrenos, vitaminas y accesorios en Villapinzon. Pide por WhatsApp y recoge en Olympus Gym.'
  );

  const [params, setParams] = useSearchParams();
  const category = params.get('categoria') || 'todas';
  const sort = params.get('orden') || 'relevancia';
  const page = Math.max(1, Number(params.get('pagina')) || 1);

  const [searchInput, setSearchInput] = useState(params.get('buscar') || '');
  const search = useDebouncedValue(searchInput.trim(), 400);

  const [categories, setCategories] = useState([]);
  const [data, setData] = useState({ products: [], pagination: null });
  const [status, setStatus] = useState('loading');
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    publicApi
      .categories()
      .then((response) => setCategories(response.categories))
      .catch(() => setCategories([]));
  }, []);

  // El texto buscado vive en la URL para poder compartir el enlace.
  useEffect(() => {
    const next = new URLSearchParams(params);
    const current = next.get('buscar') || '';
    if (current === search) return;
    if (search) next.set('buscar', search);
    else next.delete('buscar');
    next.delete('pagina');
    setParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  useEffect(() => {
    let active = true;
    setStatus('loading');

    publicApi
      .products({
        search: params.get('buscar') || '',
        category: category === 'todas' ? '' : category,
        sort,
        page,
        perPage: PER_PAGE,
      })
      .then((response) => {
        if (!active) return;
        setData(response);
        setStatus('ready');
      })
      .catch(() => {
        if (active) setStatus('error');
      });

    return () => {
      active = false;
    };
  }, [params, category, sort, page]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value && value !== 'todas' && value !== 'relevancia') next.set(key, value);
    else next.delete(key);
    if (key !== 'pagina') next.delete('pagina');
    setParams(next);
  };

  const total = data.pagination ? data.pagination.total : 0;
  const totalPages = data.pagination ? data.pagination.totalPages : 1;

  const totalProducts = useMemo(
    () => categories.reduce((sum, item) => sum + item.productCount, 0),
    [categories]
  );

  return (
    <div className="shop">
      <header className="shop__hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Ruta de navegacion">
            <Link to="/">Inicio</Link>
            <Icon name="chevron" size={13} />
            <span aria-current="page">Tienda</span>
          </nav>

          <span className="label">Suplementacion</span>
          <h1 className="shop__title">
            TIENDA <span className="accent">OLYMPUS</span>
          </h1>
          <p className="shop__subtitle">
            Lo que necesitas para rendir y recuperarte, sin esperar domicilios de otra ciudad.
            Resérvalo por WhatsApp y recógelo en el gimnasio.
          </p>
        </div>
      </header>

      <div className="container shop__layout">
        <div className="shop__toolbar">
          <div className="shop__search">
            <Icon name="buscar" size={18} />
            <input
              type="search"
              className="input"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Buscar proteina, creatina, barras..."
              aria-label="Buscar productos"
            />
            {searchInput && (
              <button type="button" onClick={() => setSearchInput('')} aria-label="Limpiar busqueda">
                <Icon name="cerrar" size={16} />
              </button>
            )}
          </div>

          <div className="shop__sort">
            <label className="sr-only" htmlFor="shop-sort">
              Ordenar por
            </label>
            <select
              id="shop-sort"
              className="select"
              value={sort}
              onChange={(event) => updateParam('orden', event.target.value)}
            >
              {SORTS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="btn btn--ghost btn--sm shop__filter-toggle"
            onClick={() => setFiltersOpen((value) => !value)}
            aria-expanded={filtersOpen}
          >
            <Icon name="etiqueta" size={16} />
            Categorias
          </button>
        </div>

        <div className={`shop__categories${filtersOpen ? ' is-open' : ''}`}>
          <button
            type="button"
            className={`chip${category === 'todas' ? ' chip--active' : ''}`}
            onClick={() => updateParam('categoria', 'todas')}
          >
            Todas
            <span className="chip__count">{totalProducts}</span>
          </button>
          {categories.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`chip${category === item.slug ? ' chip--active' : ''}`}
              onClick={() => updateParam('categoria', item.slug)}
            >
              {item.name}
              <span className="chip__count">{item.productCount}</span>
            </button>
          ))}
        </div>

        <p className="shop__count" aria-live="polite">
          {status === 'loading'
            ? 'Buscando productos...'
            : `${total} producto${total === 1 ? '' : 's'} encontrado${total === 1 ? '' : 's'}`}
        </p>

        {status === 'error' && (
          <div className="empty">
            <h3>No pudimos cargar la tienda</h3>
            <p>Revisa tu conexion e intenta de nuevo en unos segundos.</p>
          </div>
        )}

        {status === 'loading' && (
          <div className="shop__grid">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="product card">
                <div className="skeleton" style={{ aspectRatio: '1 / 1' }} />
                <div className="product__body">
                  <div className="skeleton" style={{ height: 12, width: '40%' }} />
                  <div className="skeleton" style={{ height: 18, width: '85%' }} />
                  <div className="skeleton" style={{ height: 34, width: '100%' }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {status === 'ready' && data.products.length === 0 && (
          <div className="empty">
            <h3>Sin resultados</h3>
            <p>
              No encontramos productos con esos filtros. Prueba con otra palabra o mira todas las
              categorias.
            </p>
            <button type="button" className="btn btn--outline" onClick={() => setParams({})}>
              Limpiar filtros
            </button>
          </div>
        )}

        {status === 'ready' && data.products.length > 0 && (
          <>
            <div className="shop__grid">
              {data.products.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>

            {totalPages > 1 && (
              <nav className="pagination" aria-label="Paginacion de productos">
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => updateParam('pagina', String(page - 1))}
                  disabled={page <= 1}
                >
                  <Icon name="flechaIzq" size={16} />
                  Anterior
                </button>
                <span className="pagination__status">
                  Pagina {page} de {totalPages}
                </span>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => updateParam('pagina', String(page + 1))}
                  disabled={page >= totalPages}
                >
                  Siguiente
                  <Icon name="flecha" size={16} />
                </button>
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
}
