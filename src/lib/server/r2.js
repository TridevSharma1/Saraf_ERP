import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client
} from '@aws-sdk/client-s3';
import { getServerConfig } from './config.js';

const MIME_BY_EXT = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  txt: 'text/plain',
  csv: 'text/csv',
  zip: 'application/zip',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  bmp: 'image/bmp',
  tif: 'image/tiff',
  tiff: 'image/tiff'
};

let cachedClient = null;
let cachedClientKey = '';

function getR2Client() {
  const { r2 } = getServerConfig();
  const clientKey = `${r2.endpoint}|${r2.accessKey}|${r2.secretKey}`;
  if (!cachedClient || cachedClientKey !== clientKey) {
    cachedClient = new S3Client({
      region: 'auto',
      endpoint: r2.endpoint,
      credentials: {
        accessKeyId: r2.accessKey,
        secretAccessKey: r2.secretKey
      }
    });
    cachedClientKey = clientKey;
  }
  return cachedClient;
}

export function isR2Configured() {
  const { r2 } = getServerConfig();
  return Boolean(r2.accessKey && r2.secretKey && r2.bucketName && r2.endpoint);
}

function sanitizeFolder(folder = 'saraf-erp/documents') {
  const cleaned = String(folder || 'saraf-erp/documents')
    .replace(/\\/g, '/')
    .split('/')
    .map((seg) => seg.trim())
    .filter((seg) => seg && seg !== '.' && seg !== '..')
    .map((seg) => seg.replace(/[^a-zA-Z0-9_-]/g, '_'))
    .join('/');
  return cleaned || 'saraf-erp/documents';
}

function buildR2Key(originalName, folder) {
  const cleanFolder = sanitizeFolder(folder);
  const safeBase =
    (originalName || 'document')
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 60) || 'document';

  const extMatch = (originalName || '').match(/(\.[a-zA-Z0-9]+)$/);
  const ext = extMatch ? extMatch[1].toLowerCase() : '';
  const suffix = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  return `${cleanFolder}/${safeBase}_${suffix}${ext}`;
}

export function isR2Url(url) {
  if (!url || typeof url !== 'string') return false;
  const { r2 } = getServerConfig();
  if (r2.publicUrl && url.startsWith(r2.publicUrl)) return true;
  if (r2.endpoint && url.startsWith(r2.endpoint)) return true;
  return /^https?:\/\/[^/]+\.(r2\.dev|r2\.cloudflarestorage\.com)(\/|$)/i.test(url);
}

function extractR2KeyFromUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const { r2 } = getServerConfig();

  if (r2.publicUrl && url.startsWith(`${r2.publicUrl}/`)) {
    return decodeURIComponent(url.slice(r2.publicUrl.length + 1).split('?')[0]);
  }
  if (r2.endpoint && url.startsWith(`${r2.endpoint}/`)) {
    const rest = url.slice(r2.endpoint.length + 1).split('?')[0];
    const prefix = `${r2.bucketName}/`;
    const keyPart = rest.startsWith(prefix) ? rest.slice(prefix.length) : rest;
    return decodeURIComponent(keyPart);
  }

  try {
    const parsed = new URL(url);
    return decodeURIComponent(parsed.pathname.replace(/^\/+/, ''));
  } catch {
    return '';
  }
}

export async function uploadBufferToR2(buffer, originalName, folder = 'saraf-erp/documents', mimeType = '') {
  if (!isR2Configured()) {
    throw new Error('Cloudflare R2 storage service is not configured.');
  }

  const { r2 } = getServerConfig();
  const key = buildR2Key(originalName, folder);
  const extMatch = key.match(/\.([a-z0-9]+)$/i);
  const ext = extMatch ? extMatch[1].toLowerCase() : '';
  const contentType = mimeType || MIME_BY_EXT[ext] || 'application/octet-stream';

  const client = getR2Client();
  await client.send(
    new PutObjectCommand({
      Bucket: r2.bucketName,
      Key: key,
      Body: buffer,
      ContentType: contentType
    })
  );

  const publicUrl = r2.publicUrl
    ? `${r2.publicUrl}/${key}`
    : `${r2.endpoint}/${r2.bucketName}/${key}`;

  return {
    url: publicUrl,
    publicId: key,
    originalName: originalName || 'document'
  };
}

export async function r2ObjectExists(key) {
  if (!key || !isR2Configured()) return false;
  const { r2 } = getServerConfig();
  try {
    await getR2Client().send(
      new HeadObjectCommand({
        Bucket: r2.bucketName,
        Key: key
      })
    );
    return true;
  } catch {
    return false;
  }
}

export async function fetchR2Document({ url = '', publicId = '', name = '' }) {
  if (!isR2Configured()) {
    throw new Error('Cloudflare R2 storage service is not configured.');
  }

  const { r2 } = getServerConfig();
  if (url) {
    const allowedPublic = r2.publicUrl && url.startsWith(`${r2.publicUrl}/`);
    const allowedEndpoint = r2.endpoint && url.startsWith(`${r2.endpoint}/`);
    if (!allowedPublic && !allowedEndpoint) {
      throw new Error('Document URL is not authorized for this workspace.');
    }
  }

  const key = (publicId && !publicId.startsWith('http') ? publicId : '') || extractR2KeyFromUrl(url);
  if (!key) {
    throw new Error('No R2 object key provided.');
  }

  const response = await getR2Client().send(
    new GetObjectCommand({
      Bucket: r2.bucketName,
      Key: key
    })
  );

  const bytes = await response.Body.transformToByteArray();
  const nameExtMatch = String(name || key || url || '').match(/\.([a-z0-9]+)(?:\?.*)?$/i);
  const ext = nameExtMatch ? nameExtMatch[1].toLowerCase() : '';

  return {
    buffer: Buffer.from(bytes),
    contentType: response.ContentType || MIME_BY_EXT[ext] || 'application/octet-stream',
    ext
  };
}

export async function deleteFromR2(key) {
  if (!key || !isR2Configured()) return;
  try {
    const { r2 } = getServerConfig();
    await getR2Client().send(
      new DeleteObjectCommand({
        Bucket: r2.bucketName,
        Key: key
      })
    );
  } catch {
    // Non-fatal cleanup error
  }
}
