'use strict';

const fs = require('fs');
const path = require('path');

/**
 * Detecta el motor con el que se genero el cliente de Prisma.
 * Permite usar Postgres (Supabase) en produccion y SQLite en local
 * sin cambiar el codigo de las consultas.
 */
function detectProvider() {
  const generated = path.join(__dirname, '..', '..', 'node_modules', '.prisma', 'client', 'schema.prisma');
  try {
    const schema = fs.readFileSync(generated, 'utf8');
    const match = schema.match(/provider\s*=\s*"(postgresql|sqlite|mysql|sqlserver)"/);
    if (match) return match[1];
  } catch {
    /* si no se puede leer, asumimos Postgres (produccion) */
  }
  return 'postgresql';
}

const provider = detectProvider();

/**
 * `mode: 'insensitive'` solo existe en Postgres/MySQL.
 * En SQLite el operador LIKE ya ignora mayusculas para ASCII.
 */
const insensitive = provider === 'postgresql' || provider === 'mysql' ? { mode: 'insensitive' } : {};

/** Filtro "contiene" independiente del motor. */
const contains = (value) => ({ contains: value, ...insensitive });

module.exports = { provider, insensitive, contains };
