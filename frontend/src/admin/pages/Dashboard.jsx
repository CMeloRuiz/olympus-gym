import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon.jsx';
import { PageHeader } from '../components/AdminUI.jsx';
import { adminApi } from '../../services/api';
import { formatCop, formatDateTime } from '../../utils/format.js';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

const STATUS_TONE = {
  NUEVO: 'badge--yellow',
  CONTACTADO: 'badge--warn',
  ENTREGADO: 'badge--ok',
  CANCELADO: 'badge--danger',
};

export default function Dashboard() {
  useDocumentMeta('Dashboard');

  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi
      .stats()
      .then(setData)
      .catch((apiError) => setError(apiError.message));
  }, []);

  const cards = data
    ? [
        { label: 'Productos', value: data.stats.products, icon: 'caja', to: '/admin/productos' },
        { label: 'Agotados', value: data.stats.outOfStock, icon: 'fuego', to: '/admin/productos?status=agotados' },
        { label: 'Pedidos nuevos', value: data.stats.newOrders, icon: 'megafono', to: '/admin/pedidos' },
        { label: 'Pedidos del mes', value: data.stats.monthOrders, icon: 'grafico', to: '/admin/pedidos' },
      ]
    : [];

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Resumen de la tienda y los pedidos recibidos." />

      {error && <div className="alert alert--error">{error}</div>}

      <div className="admin-cards">
        {(data ? cards : Array.from({ length: 4 })).map((card, index) => (
          <Link key={index} to={card?.to || '#'} className="admin-card card">
            {card ? (
              <>
                <span className="icon-circle icon-circle--sm">
                  <Icon name={card.icon} size={18} />
                </span>
                <strong>{card.value}</strong>
                <span>{card.label}</span>
              </>
            ) : (
              <div className="skeleton" style={{ height: 70 }} />
            )}
          </Link>
        ))}
      </div>

      {data && (
        <div className="admin-card admin-card--wide card">
          <span className="icon-circle icon-circle--sm">
            <Icon name="grafico" size={18} />
          </span>
          <strong>{formatCop(data.stats.monthRevenueCop)}</strong>
          <span>Valor de los pedidos de este mes (sin contar cancelados)</span>
        </div>
      )}

      <section className="admin-section">
        <div className="admin-section__head">
          <h2>Ultimos pedidos</h2>
          <Link to="/admin/pedidos" className="admin-link">
            Ver todos
            <Icon name="flecha" size={15} />
          </Link>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Codigo</th>
                <th>Cliente</th>
                <th>Total</th>
                <th>Estado</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {!data && (
                <tr>
                  <td colSpan={5}>
                    <div className="skeleton" style={{ height: 18, margin: '8px 0' }} />
                    <div className="skeleton" style={{ height: 18, margin: '8px 0', width: '70%' }} />
                  </td>
                </tr>
              )}

              {data && data.latestOrders.length === 0 && (
                <tr>
                  <td colSpan={5}>
                    <div className="admin-empty">
                      <strong>Todavia no hay pedidos</strong>
                      <span>Cuando alguien pida por la tienda, lo veras aqui.</span>
                    </div>
                  </td>
                </tr>
              )}

              {data &&
                data.latestOrders.map((order) => (
                  <tr key={order.id}>
                    <td data-label="Codigo">
                      <Link to="/admin/pedidos" className="admin-link">
                        {order.code}
                      </Link>
                    </td>
                    <td data-label="Cliente">
                      {order.customerName}
                      <small className="table__sub">{order.customerPhone}</small>
                    </td>
                    <td data-label="Total">{formatCop(order.totalCop)}</td>
                    <td data-label="Estado">
                      <span className={`badge ${STATUS_TONE[order.status] || 'badge--muted'}`}>
                        {order.status}
                      </span>
                    </td>
                    <td data-label="Fecha">{formatDateTime(order.createdAt)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
