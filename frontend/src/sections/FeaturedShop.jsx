import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { useReveal } from '../hooks/useReveal.js';
import { useSite } from '../context/SiteContext.jsx';

export default function FeaturedShop() {
  const { featuredProducts, status } = useSite();
  const headRef = useReveal();
  const gridRef = useReveal();

  if (status === 'ready' && !featuredProducts.length) return null;

  return (
    <section className="section featured" id="tienda">
      <div className="container">
        <div className="services__head reveal" ref={headRef}>
          <div className="section__head">
            <span className="label">Tienda Olympus</span>
            <h2 className="section__title">
              SUPLEMENTACION <span className="accent">DESTACADA</span>
            </h2>
          </div>
          <Link className="services__all" to="/tienda">
            Ir a la tienda
            <Icon name="flecha" size={18} />
          </Link>
        </div>

        <div className="featured__grid reveal" ref={gridRef}>
          {status === 'loading'
            ? Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="product card">
                  <div className="skeleton" style={{ aspectRatio: '1 / 1' }} />
                  <div className="product__body">
                    <div className="skeleton" style={{ height: 12, width: '40%' }} />
                    <div className="skeleton" style={{ height: 18, width: '85%' }} />
                    <div className="skeleton" style={{ height: 34, width: '100%' }} />
                  </div>
                </div>
              ))
            : featuredProducts.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
        </div>
      </div>
    </section>
  );
}
