import { useCallback, useEffect, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { Modal, PageHeader, TableState, useAdminUI } from '../components/AdminUI.jsx';
import { adminApi } from '../../services/api';
import { formatCop, formatDateTime, whatsappLink } from '../../utils/format.js';
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

const STATUSES = ['NUEVO', 'CONTACTADO', 'ENTREGADO', 'CANCELADO'];

const TONE = {
  NUEVO: 'badge--yellow',
  CONTACTADO: 'badge--warn',
  ENTREGADO: 'badge--ok',
  CANCELADO: 'badge--danger',
};

export default function AdminOrders() {
  useDocumentMeta('Pedidos');

  const { notify, confirm } = useAdminUI();

  const [searchInput, setSearchInput] = useState('');
  const search = useDebouncedValue(searchInput.trim(), 400);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const [data, setData] = useState({ orders: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    adminApi
      .orders({ search, status, page, perPage: 10 })
      .then(setData)
      .catch((apiError) => notify(apiError.message, 'error'))
      .finally(() => setLoading(false));
  }, [search, status, page, notify]);

  useEffect(load, [load]);

  useEffect(() => {
    setPage(1);
  }, [search, status]);

  const changeStatus = async (order, nextStatus) => {
    try {
      const response = await adminApi.updateOrderStatus(order.id, nextStatus);
      notify(`Pedido ${order.code} marcado como ${nextStatus.toLowerCase()}.`);
      if (detail && detail.id === order.id) setDetail(response.order);
      load();
    } catch (apiError) {
      notify(apiError.message, 'error');
    }
  };

  const remove = async (order) => {
    const ok = await confirm({
      title: `Eliminar pedido ${order.code}`,
      message: 'Se borrara el pedido y su detalle. No se puede deshacer.',
      confirmLabel: 'Eliminar',
      danger: true,
    });
    if (!ok) return;

    try {
      await adminApi.deleteOrder(order.id);
      notify('Pedido eliminado.');
      setDetail(null);
      load();
    } catch (apiError) {
      notify(apiError.message, 'error');
    }
  };

  const totalPages = data.pagination ? data.pagination.totalPages : 1;

  const customerLink = (order) =>
    whatsappLink(
      order.customerPhone.replace(/\D/g, '').length <= 10
        ? `57${order.customerPhone.replace(/\D/g, '')}`
        : order.customerPhone,
      `Hola ${order.customerName}, te escribimos de Olympus Gym por tu pedido ${order.code}.`
    );

  return (
    <>
      <PageHeader title="Pedidos" subtitle="Solicitudes recibidas desde la tienda." />

      <div className="admin-filters">
        <div className="shop__search">
          <Icon name="buscar" size={18} />
          <input
            className="input"
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Buscar por codigo, nombre o telefono"
            aria-label="Buscar pedidos"
          />
        </div>

        <select
          className="select"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          aria-label="Filtrar por estado"
        >
          <option value="">Todos los estados</option>
          {STATUSES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Codigo</th>
              <th>Cliente</th>
              <th>Productos</th>
              <th>Total</th>
              <th>Estado</th>
              <th className="table__actions-head">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <TableState
              loading={loading}
              empty={!loading && data.orders.length === 0}
              emptyTitle="Sin pedidos"
              emptyText="Cuando alguien solicite por WhatsApp, el pedido aparecera aqui."
              colSpan={6}
            />

            {!loading &&
              data.orders.map((order) => (
                <tr key={order.id}>
                  <td data-label="Codigo">
                    <strong>{order.code}</strong>
                    <small className="table__sub">{formatDateTime(order.createdAt)}</small>
                  </td>
                  <td data-label="Cliente">
                    {order.customerName}
                    <small className="table__sub">{order.customerPhone}</small>
                  </td>
                  <td data-label="Productos">{order.itemCount}</td>
                  <td data-label="Total">{formatCop(order.totalCop)}</td>
                  <td data-label="Estado">
                    <select
                      className="select select--sm"
                      value={order.status}
                      onChange={(event) => changeStatus(order, event.target.value)}
                      aria-label={`Estado del pedido ${order.code}`}
                    >
                      {STATUSES.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td data-label="Acciones">
                    <div className="table__actions">
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => setDetail(order)}
                        aria-label={`Ver detalle del pedido ${order.code}`}
                      >
                        <Icon name="buscar" size={16} />
                      </button>
                      <a
                        className="icon-btn"
                        href={customerLink(order)}
                        target="_blank"
                        rel="noreferrer noopener"
                        aria-label={`Escribir a ${order.customerName} por WhatsApp`}
                      >
                        <Icon name="whatsapp" size={16} />
                      </a>
                      <button
                        type="button"
                        className="icon-btn icon-btn--danger"
                        onClick={() => remove(order)}
                        aria-label={`Eliminar pedido ${order.code}`}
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
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setPage(page - 1)} disabled={page <= 1}>
            <Icon name="flechaIzq" size={16} />
            Anterior
          </button>
          <span className="pagination__status">
            Pagina {page} de {totalPages}
          </span>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => setPage(page + 1)}
            disabled={page >= totalPages}
          >
            Siguiente
            <Icon name="flecha" size={16} />
          </button>
        </nav>
      )}

      {detail && (
        <Modal title={`Pedido ${detail.code}`} onClose={() => setDetail(null)}>
          <div className="order-detail">
            <div className="order-detail__head">
              <span className={`badge ${TONE[detail.status] || 'badge--muted'}`}>{detail.status}</span>
              <span className="text-muted">{formatDateTime(detail.createdAt)}</span>
            </div>

            <dl className="order-detail__data">
              <div>
                <dt>Cliente</dt>
                <dd>{detail.customerName}</dd>
              </div>
              <div>
                <dt>Telefono</dt>
                <dd>{detail.customerPhone}</dd>
              </div>
              {detail.note && (
                <div>
                  <dt>Nota</dt>
                  <dd>{detail.note}</dd>
                </div>
              )}
            </dl>

            <ul className="order-detail__items">
              {detail.items.map((item) => (
                <li key={item.id}>
                  <span>
                    <strong>{item.quantity}x</strong> {item.productName}
                  </span>
                  <span>{formatCop(item.subtotalCop)}</span>
                </li>
              ))}
            </ul>

            <div className="order-detail__total">
              <span>Total</span>
              <strong>{formatCop(detail.totalCop)}</strong>
            </div>

            <div className="modal__actions">
              <a className="btn btn--ghost" href={customerLink(detail)} target="_blank" rel="noreferrer noopener">
                <Icon name="whatsapp" size={16} />
                Escribir al cliente
              </a>
              {detail.status !== 'ENTREGADO' && (
                <button type="button" className="btn" onClick={() => changeStatus(detail, 'ENTREGADO')}>
                  Marcar entregado
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
