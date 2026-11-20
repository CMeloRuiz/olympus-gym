import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import Icon from '../../components/Icon.jsx';
import { PageHeader, TableState, useAdminUI } from '../components/AdminUI.jsx';
import { adminApi, resolveImage } from '../../services/api';
import { formatCop } from '../../utils/format.js';
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

const STATUS_FILTERS = [
  { value: '', label: 'Todos' },
  { value: 'activos', label: 'Activos' },
  { value: 'inactivos', label: 'Ocultos' },
  { value: 'agotados', label: 'Agotados' },
  { value: 'destacados', label: 'Destacados' },
];

export default function AdminProducts() {
  useDocumentMeta('Productos');

  const { notify, confirm } = useAdminUI();
  const [params, setParams] = useSearchParams();

  const [searchInput, setSearchInput] = useState(params.get('search') || '');
  const search = useDebouncedValue(searchInput.trim(), 400);

  const [categories, setCategories] = useState([]);
  const [data, setData] = useState({ products: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const category = params.get('category') || '';
  const status = params.get('status') || '';
  const page = Math.max(1, Number(params.get('page')) || 1);

  useEffect(() => {
    adminApi
      .categories()
      .then((response) => setCategories(response.categories))
      .catch(() => setCategories([]));
  }, []);

  const load = useCallback(() => {
    setLoading(true);
    adminApi
      .products({ search, category, status, page, perPage: 10 })
      .then((response) => {
        setData(response);
        setError('');
      })
      .catch((apiError) => setError(apiError.message))
      .finally(() => setLoading(false));
  }, [search, category, status, page]);

  useEffect(load, [load]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next);
  };

  const toggle = async (product, field) => {
    try {
      await adminApi.patchProduct(product.id, { [field]: !product[field] });
      notify('Producto actualizado.');
      load();
    } catch (apiError) {
      notify(apiError.message, 'error');
    }
  };

  const remove = async (product) => {
    const ok = await confirm({
      title: `Eliminar "${product.name}"`,
      message: 'Se borrara el producto y sus imagenes. Esta accion no se puede deshacer.',
      confirmLabel: 'Eliminar',
      danger: true,
    });
    if (!ok) return;

    try {
      await adminApi.deleteProduct(product.id);
      notify('Producto eliminado.');
      load();
    } catch (apiError) {
      notify(apiError.message, 'error');
    }
  };

  const totalPages = data.pagination ? data.pagination.totalPages : 1;

  return (
    <>
      <PageHeader title="Productos" subtitle="Crea, edita y controla el catalogo de la tienda.">
        <Link to="/admin/productos/nuevo" className="btn btn--sm">
          <Icon name="mas" size={16} strokeWidth={2.6} />
          Nuevo producto
        </Link>
      </PageHeader>

      <div className="admin-filters">
        <div className="shop__search">
          <Icon name="buscar" size={18} />
          <input
            className="input"
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Buscar por nombre o marca"
            aria-label="Buscar productos"
          />
        </div>

        <select
          className="select"
          value={category}
          onChange={(event) => updateParam('category', event.target.value)}
          aria-label="Filtrar por categoria"
        >
          <option value="">Todas las categorias</option>
          {categories.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name} ({item.productCount})
            </option>
          ))}
        </select>

        <select
          className="select"
          value={status}
          onChange={(event) => updateParam('status', event.target.value)}
          aria-label="Filtrar por estado"
        >
          {STATUS_FILTERS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      {error && <div className="alert alert--error">{error}</div>}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Categoria</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Estado</th>
              <th className="table__actions-head">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <TableState
              loading={loading}
              empty={!loading && data.products.length === 0}
              emptyTitle="Sin productos"
              emptyText="Crea el primero con el boton 'Nuevo producto'."
              colSpan={6}
            />

            {!loading &&
              data.products.map((product) => (
                <tr key={product.id}>
                  <td data-label="Producto">
                    <div className="table__product">
                      <span className="table__thumb">
                        {product.image ? (
                          <img src={resolveImage(product.image)} alt="" width="44" height="44" loading="lazy" />
                        ) : (
                          <Icon name="imagen" size={18} />
                        )}
                      </span>
                      <span>
                        <strong>{product.name}</strong>
                        <small className="table__sub">/{product.slug}</small>
                      </span>
                    </div>
                  </td>
                  <td data-label="Categoria">{product.category?.name || '-'}</td>
                  <td data-label="Precio">{formatCop(product.priceCop)}</td>
                  <td data-label="Stock">{product.stock}</td>
                  <td data-label="Estado">
                    <div className="table__badges">
                      <span className={`badge ${product.active ? 'badge--ok' : 'badge--muted'}`}>
                        {product.active ? 'Visible' : 'Oculto'}
                      </span>
                      {!product.inStock && <span className="badge badge--danger">Agotado</span>}
                      {product.featured && <span className="badge badge--yellow">Destacado</span>}
                    </div>
                  </td>
                  <td data-label="Acciones">
                    <div className="table__actions">
                      <Link to={`/admin/productos/${product.id}`} className="icon-btn" aria-label={`Editar ${product.name}`}>
                        <Icon name="ajustes" size={16} />
                      </Link>
                      <button
                        type="button"
                        className={`icon-btn${product.featured ? ' is-on' : ''}`}
                        onClick={() => toggle(product, 'featured')}
                        aria-label={`${product.featured ? 'Quitar de' : 'Marcar como'} destacado`}
                        title="Destacado"
                      >
                        <Icon name="estrella" size={16} />
                      </button>
                      <button
                        type="button"
                        className={`icon-btn${product.active ? ' is-on' : ''}`}
                        onClick={() => toggle(product, 'active')}
                        aria-label={product.active ? 'Ocultar producto' : 'Mostrar producto'}
                        title="Visible en la tienda"
                      >
                        <Icon name="check" size={16} strokeWidth={2.6} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn--danger"
                        onClick={() => remove(product)}
                        aria-label={`Eliminar ${product.name}`}
                        title="Eliminar"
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

      {totalPages > 1 && (
        <nav className="pagination" aria-label="Paginacion">
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => updateParam('page', String(page - 1))}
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
            onClick={() => updateParam('page', String(page + 1))}
            disabled={page >= totalPages}
          >
            Siguiente
            <Icon name="flecha" size={16} />
          </button>
        </nav>
      )}
    </>
  );
}
