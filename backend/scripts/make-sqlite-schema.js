/**
 * Genera prisma/schema.sqlite.prisma a partir del esquema de produccion.
 *
 * Sirve para levantar el proyecto en local sin crear todavia el proyecto de
 * Supabase: el esquema es identico, solo cambia el datasource.
 * Uso: npm run db:local  (y en .env -> LOCAL_DATABASE_URL="file:./dev.db")
 *
 * Usa una variable distinta (LOCAL_DATABASE_URL) para que DATABASE_URL pueda
 * seguir apuntando a Postgres/Supabase sin romper `prisma generate`.
 */
const fs = require('fs');
const path = require('path');

const source = path.join(__dirname, '..', 'prisma', 'schema.prisma');
const target = path.join(__dirname, '..', 'prisma', 'schema.sqlite.prisma');

const original = fs.readFileSync(source, 'utf8');

const converted = original.replace(
  /datasource db \{[\s\S]*?\n\}/,
  ['datasource db {', '  provider = "sqlite"', '  url      = env("LOCAL_DATABASE_URL")', '}'].join('\n')
);

if (converted === original) {
  console.error('No se pudo reemplazar el bloque datasource en schema.prisma');
  process.exit(1);
}

const header = [
  '// ARCHIVO GENERADO AUTOMATICAMENTE - no lo edites a mano.',
  '// Fuente: prisma/schema.prisma  |  Generador: scripts/make-sqlite-schema.js',
  '// Solo para desarrollo local con SQLite.',
  '',
].join('\n');

fs.writeFileSync(target, header + converted);
console.log('> prisma/schema.sqlite.prisma generado desde prisma/schema.prisma');
