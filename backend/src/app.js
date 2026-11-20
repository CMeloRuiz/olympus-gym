'use strict';

const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const morgan = require('morgan');

const env = require('./lib/env');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

app.set('trust proxy', 1);

app.use(
  helmet({
    // Las imagenes se sirven desde Supabase Storage (otro origen).
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);

app.use(
  cors({
    origin(origin, callback) {
      // Permite herramientas sin origen (curl, Postman, health checks de Render).
      if (!origin) return callback(null, true);
      if (env.clientOrigins.includes(origin)) return callback(null, true);
      return callback(new Error('ORIGIN_NOT_ALLOWED'));
    },
    credentials: true,
  })
);

app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(morgan(env.isProduction ? 'combined' : 'dev'));

// Respaldo local de imagenes cuando no hay credenciales de Supabase Storage.
if (env.storageDriver === 'local') {
  app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads'), { maxAge: '7d' }));
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'olympus-gym-api',
    storage: env.storageDriver,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/config', (_req, res) => {
  res.json({ whatsappNumber: env.whatsappNumber });
});

app.use('/api/public', require('./routes/public.routes'));
app.use('/api/admin/auth', require('./routes/auth.routes'));
app.use('/api/admin', require('./routes/admin'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
