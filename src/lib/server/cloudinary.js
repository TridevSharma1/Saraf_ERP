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
      return reject(new Error('File storage service is not configured.'));
    }

    const safeBase = (originalName || 'document')
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 60);

    const extMatch = (originalName || '').match(/(\.[^/.]+)$/);
    const ext = extMatch ? extMatch[1].toLowerCase() : '';
    const isAutoImageOrPdf = ['.pdf', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.tif', '.tiff'].includes(ext);

    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: isAutoImageOrPdf ? 'auto' : 'raw',
        public_id: isAutoImageOrPdf ? `${safeBase}_${Date.now()}` : `${safeBase}_${Date.now()}${ext}`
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

function parseCloudinaryUrl(url) {
  if (!url || typeof url !== 'string') return null;
  const match = url.match(
    /^https?:\/\/res\.cloudinary\.com\/([^/]+)\/(image|raw|video)\/upload\/(?:v\d+\/)?(.+?)(?:\?.*)?$/i
  );
  if (!match) return null;

  const [, cloudName, resourceType, pathPart] = match;
  const decodedPath = decodeURIComponent(pathPart);
  const extMatch = decodedPath.match(/\.([a-z0-9]+)$/i);
  const ext = extMatch ? extMatch[1].toLowerCase() : '';
  const pathWithoutExt = ext ? decodedPath.slice(0, -(ext.length + 1)) : decodedPath;

  return {
    cloudName,
    resourceType: resourceType.toLowerCase(),
    publicIdWithExt: decodedPath,
    publicIdWithoutExt: pathWithoutExt,
    ext
  };
}

export async function fetchCloudinaryDocument({ url = '', publicId = '', name = '' }) {
  configureCloudinary();
  if (!isCloudinaryConfigured()) {
    throw new Error('File storage service is not configured.');
  }

  const { cloudinary: cfg } = getServerConfig();
  const parsed = parseCloudinaryUrl(url);
  if (url && !parsed) {
    throw new Error('Invalid document URL.');
  }
  if (parsed && parsed.cloudName !== cfg.cloudName) {
    throw new Error('Document URL is not authorized for this workspace.');
  }

  const nameExtMatch = String(name || url || '').match(/\.([a-z0-9]+)(?:\?.*)?$/i);
  const ext = parsed?.ext || (nameExtMatch ? nameExtMatch[1].toLowerCase() : '');
  const isImageOrPdfExt = ['pdf', 'png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'tif', 'tiff'].includes(ext);

  const candidates = [];
  const addCandidate = (rType, pid, fmt) => {
    if (!pid) return;
    if (!candidates.some((c) => c.rType === rType && c.pid === pid && c.fmt === fmt)) {
      candidates.push({ rType, pid, fmt });
    }
  };

  if (parsed) {
    if (parsed.resourceType === 'raw') {
      addCandidate('raw', publicId || parsed.publicIdWithExt, '');
      addCandidate('image', publicId || parsed.publicIdWithoutExt, ext);
    } else {
      addCandidate(parsed.resourceType, publicId || parsed.publicIdWithoutExt, ext);
      addCandidate('raw', publicId || parsed.publicIdWithExt, '');
    }
  } else if (publicId) {
    if (!isImageOrPdfExt) {
      addCandidate('raw', publicId, '');
      addCandidate('image', publicId.replace(/\.[^/.]+$/, ''), ext);
    } else {
      addCandidate('image', publicId.replace(/\.[^/.]+$/, ''), ext || 'pdf');
      addCandidate('raw', publicId, '');
    }
  }

  if (candidates.length === 0) {
    throw new Error('No document identifier provided.');
  }

  let lastStatus = 404;
  for (const cand of candidates) {
    const downloadUrl = cloudinary.utils.private_download_url(cand.pid, cand.fmt || undefined, {
      resource_type: cand.rType,
      type: 'upload',
      attachment: false
    });
    const res = await fetch(downloadUrl);
    if (res.ok) {
      const arrayBuffer = await res.arrayBuffer();
      return {
        buffer: Buffer.from(arrayBuffer),
        contentType: res.headers.get('content-type') || 'application/octet-stream',
        ext
      };
    }
    lastStatus = res.status;
  }

  throw new Error(`Unable to retrieve document (status ${lastStatus}).`);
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
