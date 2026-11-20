'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const env = require('./env');
const { ApiError } = require('./http');

const LOCAL_DIR = path.join(__dirname, '..', '..', 'uploads');

let supabaseClient = null;
function getSupabase() {
  if (!supabaseClient) {
    const { createClient } = require('@supabase/supabase-js');
    supabaseClient = createClient(env.supabase.url, env.supabase.serviceRoleKey, {
      auth: { persistSession: false },
    });
  }
  return supabaseClient;
}

function extensionFor(mimetype, originalName) {
  const fromName = path.extname(originalName || '').toLowerCase();
  if (fromName && fromName.length <= 5) return fromName;
  const map = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/avif': '.avif',
  };
  return map[mimetype] || '.bin';
}

function assertValidImage(file) {
  if (!file) throw ApiError.badRequest('No se recibio ningun archivo.');
  if (!env.uploads.allowedMimeTypes.includes(file.mimetype)) {
    throw ApiError.badRequest('Formato no permitido. Usa JPG, PNG, WebP o AVIF.');
  }
  if (file.size > env.uploads.maxFileSize) {
    throw ApiError.badRequest('La imagen supera el maximo de 3 MB.');
  }
}

/**
 * Sube un archivo en memoria (multer) y devuelve { url, path }.
 * Usa Supabase Storage si hay credenciales; si no, guarda en backend/uploads
 * para poder trabajar en local sin configurar la nube.
 */
async function uploadImage(file, folder = 'products') {
  assertValidImage(file);

  const name = `${folder}/${Date.now()}-${crypto.randomBytes(6).toString('hex')}${extensionFor(
    file.mimetype,
    file.originalname
  )}`;

  if (env.storageDriver === 'supabase') {
    const { error } = await getSupabase()
      .storage.from(env.supabase.bucket)
      .upload(name, file.buffer, { contentType: file.mimetype, upsert: false });

    if (error) {
      throw new ApiError(502, `No se pudo subir la imagen a Supabase Storage: ${error.message}`);
    }

    const { data } = getSupabase().storage.from(env.supabase.bucket).getPublicUrl(name);
    return { url: data.publicUrl, path: name };
  }

  const target = path.join(LOCAL_DIR, name);
  await fs.promises.mkdir(path.dirname(target), { recursive: true });
  await fs.promises.writeFile(target, file.buffer);
  return { url: `/uploads/${name}`, path: name };
}

/** Borra un archivo previamente subido. Nunca lanza: el borrado es best-effort. */
async function deleteImage(storedPath) {
  if (!storedPath) return;
  try {
    if (env.storageDriver === 'supabase') {
      await getSupabase().storage.from(env.supabase.bucket).remove([storedPath]);
      return;
    }
    await fs.promises.unlink(path.join(LOCAL_DIR, storedPath));
  } catch {
    /* el archivo ya no existe: no es un error para el usuario */
  }
}

module.exports = { uploadImage, deleteImage, assertValidImage, LOCAL_DIR };
