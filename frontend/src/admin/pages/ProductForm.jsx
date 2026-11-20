import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import Icon from '../../components/Icon.jsx';
import { PageHeader, useAdminUI } from '../components/AdminUI.jsx';
import { adminApi, resolveImage } from '../../services/api';
import { formatCop, slugify } from '../../utils/format.js';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';

const EMPTY = {
  name: '',
  slug: '',
  description: '',
  priceCop: '',
  stock: '0',
  categoryId: '',
  brand: '',
  inStock: true,
  featured: false,
  active: true,
  position: '0',
};

const MAX_IMAGES = 4;
const MAX_SIZE = 3 * 1024 * 1024;

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { notify, confirm } = useAdminUI();
  const fileRef = useRef(null);

  useDocumentMeta(isEdit ? 'Editar producto' : 'Nuevo producto');

  const [form, setForm] = useState(EMPTY);
  const [images, setImages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    adminApi
      .categories()
      .then((response) => {
        setCategories(response.categories);
        setForm((current) =>
          current.categoryId || !response.categories.length
            ? current
            : { ...current, categoryId: response.categories[0].id }
        );
      })
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    adminApi
      .product(id)
      .then((response) => {
        const product = response.product;
        setForm({
          name: product.name,
          slug: product.slug,
          description: product.description,
          priceCop: String(product.priceCop),
          stock: String(product.stock),
          categoryId: product.categoryId,
          brand: product.brand || '',
          inStock: product.inStock,
          featured: product.featured,
          active: product.active,
          position: String(product.position ?? 0),
        });
        setImages(product.images);
      })
      .catch((apiError) => notify(apiError.message, 'error'))
      .finally(() => setLoading(false));
  }, [id, isEdit, notify]);

  const update = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Escribe el nombre del producto.';
    if (form.description.trim().length < 10) next.description = 'La descripcion es muy corta.';
    if (form.priceCop === '' || Number(form.priceCop) < 0) next.priceCop = 'Escribe un precio valido.';
    if (!form.categoryId) next.categoryId = 'Selecciona una categoria.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const save = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim(),
      priceCop: Number(form.priceCop),
      stock: Number(form.stock) || 0,
      categoryId: form.categoryId,
      brand: form.brand.trim(),
      inStock: form.inStock,
      featured: form.featured,
      active: form.active,
      position: Number(form.position) || 0,
    };

    setSaving(true);
    try {
      if (isEdit) {
        await adminApi.updateProduct(id, payload);
        notify('Producto guardado.');
      } else {
        const response = await adminApi.createProduct(payload);
        notify('Producto creado. Ahora puedes subir sus imagenes.');
        navigate(`/admin/productos/${response.product.id}`, { replace: true });
      }
    } catch (apiError) {
      notify(apiError.message, 'error');
      if (apiError.details) {
        const mapped = {};
        apiError.details.forEach((detail) => {
          mapped[detail.field] = detail.message;
        });
        setErrors(mapped);
      }
    } finally {
      setSaving(false);
    }
  };

  const upload = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    if (images.length + files.length > MAX_IMAGES) {
      notify(`Maximo ${MAX_IMAGES} imagenes por producto.`, 'error');
      event.target.value = '';
      return;
    }

    const tooBig = files.find((file) => file.size > MAX_SIZE);
    if (tooBig) {
      notify(`"${tooBig.name}" supera los 3 MB.`, 'error');
      event.target.value = '';
      return;
    }

    const data = new FormData();
    files.forEach((file) => data.append('images', file));

    setUploading(true);
    try {
      const response = await adminApi.uploadProductImages(id, data);
      setImages(response.product.images);
      notify('Imagenes subidas.');
    } catch (apiError) {
      notify(apiError.message, 'error');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const removeImage = async (image) => {
    const ok = await confirm({
      title: 'Eliminar imagen',
      message: 'La imagen se borrara del almacenamiento. No se puede deshacer.',
      confirmLabel: 'Eliminar',
      danger: true,
    });
    if (!ok) return;

    try {
      const response = await adminApi.deleteProductImage(id, image.id);
      setImages(response.product.images);
      notify('Imagen eliminada.');
    } catch (apiError) {
      notify(apiError.message, 'error');
    }
  };

  const move = async (index, direction) => {
    const next = [...images];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setImages(next);

    try {
      await adminApi.reorderProductImages(
        id,
        next.map((image) => image.id)
      );
    } catch (apiError) {
      notify(apiError.message, 'error');
    }
  };

  if (loading) {
    return (
      <>
        <PageHeader title="Editar producto" />
        <div className="skeleton" style={{ height: 360 }} />
      </>
    );
  }

  const previewSlug = form.slug.trim() || slugify(form.name) || 'nombre-del-producto';

  return (
    <>
      <PageHeader
        title={isEdit ? 'Editar producto' : 'Nuevo producto'}
        subtitle={isEdit ? 'Actualiza la informacion y las imagenes.' : 'Completa los datos del producto.'}
      >
        <Link to="/admin/productos" className="btn btn--ghost btn--sm">
          <Icon name="flechaIzq" size={16} />
          Volver
        </Link>
      </PageHeader>

      <form className="admin-form" onSubmit={save} noValidate>
        <div className="admin-form__grid">
          <section className="admin-form__main card">
            <h2 className="admin-form__title">Informacion</h2>

            <div className="field">
              <label className="field__label" htmlFor="p-name">
                Nombre
              </label>
              <input
                id="p-name"
                className="input"
                value={form.name}
                onChange={(event) => update('name', event.target.value)}
                aria-invalid={Boolean(errors.name)}
                placeholder="Proteina Whey Isolate 2 lb"
              />
              {errors.name && <span className="field__error">{errors.name}</span>}
              <span className="field__hint">URL en la tienda: /tienda/{previewSlug}</span>
            </div>

            <div className="field">
              <label className="field__label" htmlFor="p-slug">
                Slug (opcional)
              </label>
              <input
                id="p-slug"
                className="input"
                value={form.slug}
                onChange={(event) => update('slug', event.target.value)}
                placeholder="Se genera solo desde el nombre"
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="p-description">
                Descripcion
              </label>
              <textarea
                id="p-description"
                className="textarea"
                rows={6}
                value={form.description}
                onChange={(event) => update('description', event.target.value)}
                aria-invalid={Boolean(errors.description)}
                placeholder="Para que sirve, presentacion, sabor..."
              />
              {errors.description && <span className="field__error">{errors.description}</span>}
            </div>

            <div className="admin-form__row">
              <div className="field">
                <label className="field__label" htmlFor="p-price">
                  Precio (COP)
                </label>
                <input
                  id="p-price"
                  className="input"
                  type="number"
                  min="0"
                  step="500"
                  value={form.priceCop}
                  onChange={(event) => update('priceCop', event.target.value)}
                  aria-invalid={Boolean(errors.priceCop)}
                />
                {errors.priceCop ? (
                  <span className="field__error">{errors.priceCop}</span>
                ) : (
                  <span className="field__hint">Se vera como {formatCop(Number(form.priceCop) || 0)}</span>
                )}
              </div>

              <div className="field">
                <label className="field__label" htmlFor="p-stock">
                  Stock
                </label>
                <input
                  id="p-stock"
                  className="input"
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={(event) => update('stock', event.target.value)}
                />
              </div>
            </div>

            <div className="admin-form__row">
              <div className="field">
                <label className="field__label" htmlFor="p-category">
                  Categoria
                </label>
                <select
                  id="p-category"
                  className="select"
                  value={form.categoryId}
                  onChange={(event) => update('categoryId', event.target.value)}
                >
                  <option value="">Selecciona...</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                {errors.categoryId && <span className="field__error">{errors.categoryId}</span>}
              </div>

              <div className="field">
                <label className="field__label" htmlFor="p-brand">
                  Marca (opcional)
                </label>
                <input
                  id="p-brand"
                  className="input"
                  value={form.brand}
                  onChange={(event) => update('brand', event.target.value)}
                />
              </div>
            </div>
          </section>

          <aside className="admin-form__side">
            <section className="card admin-form__box">
              <h2 className="admin-form__title">Publicacion</h2>

              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(event) => update('active', event.target.checked)}
                />
                Visible en la tienda
              </label>
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={form.inStock}
                  onChange={(event) => update('inStock', event.target.checked)}
                />
                Disponible (hay existencias)
              </label>
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(event) => update('featured', event.target.checked)}
                />
                Destacado en el inicio
              </label>

              <div className="field">
                <label className="field__label" htmlFor="p-position">
                  Orden
                </label>
                <input
                  id="p-position"
                  className="input"
                  type="number"
                  min="0"
                  value={form.position}
                  onChange={(event) => update('position', event.target.value)}
                />
                <span className="field__hint">Menor numero aparece primero.</span>
              </div>

              <button type="submit" className="btn btn--block" disabled={saving}>
                {saving ? (
                  <>
                    <span className="spinner" />
                    Guardando...
                  </>
                ) : (
                  'Guardar producto'
                )}
              </button>
            </section>

            <section className="card admin-form__box">
              <h2 className="admin-form__title">Imagenes</h2>

              {!isEdit ? (
                <p className="field__hint">
                  Guarda el producto primero y despues podras subir hasta {MAX_IMAGES} imagenes.
                </p>
              ) : (
                <>
                  <ul className="image-grid">
                    {images.map((image, index) => (
                      <li key={image.id} className="image-grid__item">
                        <img src={resolveImage(image.url)} alt="" loading="lazy" />
                        {index === 0 && <span className="image-grid__main">Principal</span>}
                        <div className="image-grid__tools">
                          <button
                            type="button"
                            onClick={() => move(index, -1)}
                            disabled={index === 0}
                            aria-label="Mover a la izquierda"
                          >
                            <Icon name="flechaIzq" size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => move(index, 1)}
                            disabled={index === images.length - 1}
                            aria-label="Mover a la derecha"
                          >
                            <Icon name="flecha" size={14} />
                          </button>
                          <button
                            type="button"
                            className="is-danger"
                            onClick={() => removeImage(image)}
                            aria-label="Eliminar imagen"
                          >
                            <Icon name="basura" size={14} />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {images.length < MAX_IMAGES && (
                    <>
                      <input
                        ref={fileRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        multiple
                        className="sr-only"
                        onChange={upload}
                      />
                      <button
                        type="button"
                        className="btn btn--ghost btn--block"
                        onClick={() => fileRef.current?.click()}
                        disabled={uploading}
                      >
                        {uploading ? (
                          <>
                            <span className="spinner" />
                            Subiendo...
                          </>
                        ) : (
                          <>
                            <Icon name="imagen" size={16} />
                            Subir imagenes
                          </>
                        )}
                      </button>
                    </>
                  )}
                  <span className="field__hint">
                    JPG, PNG, WebP o AVIF. Maximo 3 MB por imagen y {MAX_IMAGES} en total.
                  </span>
                </>
              )}
            </section>
          </aside>
        </div>
      </form>
    </>
  );
}
