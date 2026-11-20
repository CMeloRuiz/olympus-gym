'use strict';

const multer = require('multer');
const env = require('./env');

/** Multer en memoria: el archivo se reenvia a Supabase Storage sin tocar disco. */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.uploads.maxFileSize, files: env.uploads.maxImagesPerProduct },
  fileFilter: (_req, file, cb) => {
    if (!env.uploads.allowedMimeTypes.includes(file.mimetype)) {
      return cb(new Error('Formato no permitido. Usa JPG, PNG, WebP o AVIF.'));
    }
    return cb(null, true);
  },
});

module.exports = upload;
