'use strict';

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

function required(name, fallback) {
  const value = process.env[name] || fallback;
  if (!value) {
    throw new Error(
      `Falta la variable de entorno ${name}. Copia backend/.env.example como backend/.env y completala.`
    );
  }
  return value;
}

const isProduction = process.env.NODE_ENV === 'production';

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction,
  port: Number(process.env.PORT || 4000),

  jwtSecret: required('JWT_SECRET', isProduction ? '' : 'olympus-dev-secret'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',

  adminEmail: process.env.ADMIN_EMAIL || '',
  adminPassword: process.env.ADMIN_PASSWORD || '',
  adminName: process.env.ADMIN_NAME || 'Administrador Olympus',

  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),

  whatsappNumber: process.env.WHATSAPP_NUMBER || '573000000000',

  supabase: {
    url: process.env.SUPABASE_URL || '',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    bucket: process.env.SUPABASE_BUCKET || 'products',
  },

  uploads: {
    maxFileSize: 3 * 1024 * 1024, // 3 MB
    maxImagesPerProduct: 4,
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
  },
};

env.storageDriver = env.supabase.url && env.supabase.serviceRoleKey ? 'supabase' : 'local';

if (isProduction && env.jwtSecret.length < 24) {
  throw new Error('JWT_SECRET es demasiado corto para produccion (minimo 24 caracteres).');
}

module.exports = env;
