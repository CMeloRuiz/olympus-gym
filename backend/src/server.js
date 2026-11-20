'use strict';

const env = require('./lib/env');
const app = require('./app');
const prisma = require('./lib/prisma');

const server = app.listen(env.port, () => {
  console.log(`Olympus Gym API escuchando en http://localhost:${env.port}`);
  console.log(`Origenes permitidos: ${env.clientOrigins.join(', ')}`);
  console.log(`Almacenamiento de imagenes: ${env.storageDriver}`);
});

async function shutdown(signal) {
  console.log(`\n${signal} recibido, cerrando servidor...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
