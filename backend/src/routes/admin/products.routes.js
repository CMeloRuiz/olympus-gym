'use strict';

const express = require('express');
const { z } = require('zod');
const prisma = require('../../lib/prisma');
const { contains } = require('../../lib/db');
const env = require('../../lib/env');
const upload = require('../../lib/upload');
const { uploadImage, deleteImage } = require('../../lib/storage');
const { ApiError, asyncHandler } = require('../../lib/http');
const { validateBody } = require('../../middleware/validate');
const { uniqueSlug } = require('../../lib/slug');
const { boolish } = require('../../lib/zod-helpers');
const { serializeProduct } = require('../../lib/serialize');

const router = express.Router();

const INCLUDE = {
  category: { select: { id: true, name: true, slug: true } },
  images: { orderBy: { position: 'asc' } },
};

const productSchema = z.object({
  name: z.string().trim().min(2, 'El nombre es obligatorio.').max(120),
  slug: z.string().trim().max(90).optional().or(z.literal('')),
  description: z.string().trim().min(10, 'Escribe una descripcion de al menos 10 caracteres.').max(2000),
  priceCop: z.coerce.number().int().min(0, 'El precio no puede ser negativo.').max(99999999),
  stock: z.coerce.number().int().min(0).max(100000).default(0),
  categoryId: z.string().trim().min(1, 'Selecciona una categoria.'),
  brand: z.string().trim().max(80).optional().or(z.literal('')),
  inStock: boolish.default(true),
  featured: boolish.default(false),
  active: boolish.default(true),
  position: z.coerce.number().int().min(0).max(9999).default(0),
});

/* --------------------------------- Listado -------------------------------- */

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const perPage = Math.min(50, Math.max(5, Number(req.query.perPage) || 10));
    const search = String(req.query.search || '').trim();
    const category = String(req.query.category || '').trim();
    const status = String(req.query.status || '').trim();

    const where = {};
    if (search) {
      where.OR = [{ name: contains(search) }, { brand: contains(search) }, { slug: contains(search) }];
    }
    if (category) where.categoryId = category;
    if (status === 'activos') where.active = true;
    if (status === 'inactivos') where.active = false;
    if (status === 'agotados') where.AND = [{ OR: [{ inStock: false }, { stock: { lte: 0 } }] }];
    if (status === 'destacados') where.featured = true;

    const [total, products] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        include: INCLUDE,
        orderBy: [{ updatedAt: 'desc' }],
        skip: (page - 1) * perPage,
        take: perPage,
      }),
    ]);

    res.json({
      products: products.map(serializeProduct),
      pagination: { page, perPage, total, totalPages: Math.max(1, Math.ceil(total / perPage)) },
    });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const product = await prisma.product.findUnique({ where: { id: req.params.id }, include: INCLUDE });
    if (!product) throw ApiError.notFound('Producto no encontrado.');
    res.json({ product: serializeProduct(product) });
  })
);

/* ---------------------------------- Crear --------------------------------- */

router.post(
  '/',
  validateBody(productSchema),
  asyncHandler(async (req, res) => {
    const data = req.body;
    const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!category) throw ApiError.badRequest('La categoria seleccionada no existe.');

    const product = await prisma.product.create({
      data: {
        name: data.name,
        slug: await uniqueSlug(prisma, 'product', data.slug || data.name),
        description: data.description,
        priceCop: data.priceCop,
        stock: data.stock,
        inStock: data.inStock,
        featured: data.featured,
        active: data.active,
        brand: data.brand || null,
        position: data.position,
        categoryId: data.categoryId,
      },
      include: INCLUDE,
    });

    res.status(201).json({ product: serializeProduct(product) });
  })
);

/* -------------------------------- Actualizar ------------------------------ */

router.put(
  '/:id',
  validateBody(productSchema),
  asyncHandler(async (req, res) => {
    const data = req.body;
    const existing = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (!existing) throw ApiError.notFound('Producto no encontrado.');

    const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!category) throw ApiError.badRequest('La categoria seleccionada no existe.');

    const slugSource = data.slug || data.name;
    const slug =
      slugSource === existing.slug
        ? existing.slug
        : await uniqueSlug(prisma, 'product', slugSource, existing.id);

    const product = await prisma.product.update({
      where: { id: existing.id },
      data: {
        name: data.name,
        slug,
        description: data.description,
        priceCop: data.priceCop,
        stock: data.stock,
        inStock: data.inStock,
        featured: data.featured,
        active: data.active,
        brand: data.brand || null,
        position: data.position,
        categoryId: data.categoryId,
      },
      include: INCLUDE,
    });

    res.json({ product: serializeProduct(product) });
  })
);

/** Cambios rapidos desde la tabla (activar, destacar, agotar). */
const toggleSchema = z.object({
  active: z.boolean().optional(),
  featured: z.boolean().optional(),
  inStock: z.boolean().optional(),
});

router.patch(
  '/:id',
  validateBody(toggleSchema),
  asyncHandler(async (req, res) => {
    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: req.body,
      include: INCLUDE,
    });
    res.json({ product: serializeProduct(product) });
  })
);

/* -------------------------------- Eliminar -------------------------------- */

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: { images: true },
    });
    if (!product) throw ApiError.notFound('Producto no encontrado.');

    await Promise.all(product.images.map((image) => deleteImage(image.path)));
    await prisma.product.delete({ where: { id: product.id } });

    res.json({ ok: true });
  })
);

/* --------------------------------- Imagenes ------------------------------- */

router.post(
  '/:id/images',
  upload.array('images', env.uploads.maxImagesPerProduct),
  asyncHandler(async (req, res) => {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: { images: true },
    });
    if (!product) throw ApiError.notFound('Producto no encontrado.');

    const files = req.files || [];
    if (!files.length) throw ApiError.badRequest('Selecciona al menos una imagen.');

    const available = env.uploads.maxImagesPerProduct - product.images.length;
    if (files.length > available) {
      throw ApiError.badRequest(
        `Este producto admite ${env.uploads.maxImagesPerProduct} imagenes en total. Puedes subir ${Math.max(
          0,
          available
        )} mas.`
      );
    }

    let position = product.images.length;
    for (const file of files) {
      const stored = await uploadImage(file, 'products');
      // eslint-disable-next-line no-await-in-loop
      await prisma.productImage.create({
        data: {
          productId: product.id,
          url: stored.url,
          path: stored.path,
          alt: product.name,
          position,
        },
      });
      position += 1;
    }

    const updated = await prisma.product.findUnique({ where: { id: product.id }, include: INCLUDE });
    res.status(201).json({ product: serializeProduct(updated) });
  })
);

router.delete(
  '/:id/images/:imageId',
  asyncHandler(async (req, res) => {
    const image = await prisma.productImage.findUnique({ where: { id: req.params.imageId } });
    if (!image || image.productId !== req.params.id) throw ApiError.notFound('Imagen no encontrada.');

    await deleteImage(image.path);
    await prisma.productImage.delete({ where: { id: image.id } });

    const remaining = await prisma.productImage.findMany({
      where: { productId: req.params.id },
      orderBy: { position: 'asc' },
    });
    await Promise.all(
      remaining.map((item, index) =>
        prisma.productImage.update({ where: { id: item.id }, data: { position: index } })
      )
    );

    const updated = await prisma.product.findUnique({ where: { id: req.params.id }, include: INCLUDE });
    res.json({ product: serializeProduct(updated) });
  })
);

const reorderSchema = z.object({ imageIds: z.array(z.string().min(1)).min(1).max(8) });

router.patch(
  '/:id/images/order',
  validateBody(reorderSchema),
  asyncHandler(async (req, res) => {
    const images = await prisma.productImage.findMany({ where: { productId: req.params.id } });
    const ids = new Set(images.map((image) => image.id));

    if (req.body.imageIds.some((id) => !ids.has(id))) {
      throw ApiError.badRequest('Las imagenes enviadas no corresponden a este producto.');
    }

    await Promise.all(
      req.body.imageIds.map((id, index) =>
        prisma.productImage.update({ where: { id }, data: { position: index } })
      )
    );

    const updated = await prisma.product.findUnique({ where: { id: req.params.id }, include: INCLUDE });
    res.json({ product: serializeProduct(updated) });
  })
);

module.exports = router;
