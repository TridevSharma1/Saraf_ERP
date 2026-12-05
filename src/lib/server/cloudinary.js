import { v2 as cloudinary } from 'cloudinary';
import { getServerConfig } from './config';

function configureCloudinary() {
  const { cloudinary: cfg } = getServerConfig();
  cloudinary.config({
    cloud_name: cfg.cloudName,
    api_key: cfg.apiKey,
    api_secret: cfg.apiSecret
  });
}

export function isCloudinaryConfigured() {
  const { cloudinary: cfg } = getServerConfig();
  return Boolean(cfg.cloudName && cfg.apiKey && cfg.apiSecret);
}

export function uploadBufferToCloudinary(buffer, originalName, folder = 'saraf-erp') {
  configureCloudinary();
  return new Promise((resolve, reject) => {
    if (!isCloudinaryConfigured()) {
      return reject(new Error('Cloudinary credentials are not configured in .env'));
    }

    const safeBase = (originalName || 'document')
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 60);

    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'auto',
        public_id: `${safeBase}_${Date.now()}`
      },
      (error, result) => {
        if (error) return reject(error);
        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
          originalName
        });
      }
    );

    stream.end(buffer);
  });
}

export async function deleteFromCloudinary(publicId) {
  if (!publicId || !isCloudinaryConfigured()) return;
  configureCloudinary();
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'raw' });
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  } catch {
    // Non-fatal cleanup error
  }
}
