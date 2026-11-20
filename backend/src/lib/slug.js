'use strict';

/** Convierte un texto en un slug seguro para URL ("Proteina Whey 2 Lb" -> "proteina-whey-2-lb"). */
function slugify(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/**
 * Devuelve un slug unico consultando el modelo indicado.
 * @param {import('@prisma/client').PrismaClient} prisma
 * @param {'product'|'category'|'plan'} model
 */
async function uniqueSlug(prisma, model, text, currentId) {
  const base = slugify(text) || 'item';
  let candidate = base;
  let counter = 2;

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const found = await prisma[model].findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!found || found.id === currentId) return candidate;
    candidate = `${base}-${counter}`;
    counter += 1;
  }
}

module.exports = { slugify, uniqueSlug };
