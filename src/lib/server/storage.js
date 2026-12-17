import {
  deleteFromCloudinary,
  fetchCloudinaryDocument,
  isCloudinaryConfigured,
  uploadBufferToCloudinary
} from './cloudinary.js';
import {
  deleteFromR2,
  fetchR2Document,
  isR2Configured,
  isR2Url,
  r2ObjectExists,
  uploadBufferToR2
} from './r2.js';

export function isStorageConfigured() {
  return isR2Configured() || isCloudinaryConfigured();
}

export async function uploadBufferToStorage(buffer, originalName, folder = 'saraf-erp/documents', mimeType = '') {
  if (isR2Configured()) {
    return uploadBufferToR2(buffer, originalName, folder, mimeType);
  }
  if (isCloudinaryConfigured()) {
    return uploadBufferToCloudinary(buffer, originalName, folder);
  }
  throw new Error('File storage service is not configured.');
}

export async function fetchStoredDocument({ url = '', publicId = '', name = '' }) {
  if (url && url.includes('res.cloudinary.com')) {
    return fetchCloudinaryDocument({ url, publicId, name });
  }

  if (url && isR2Url(url)) {
    return fetchR2Document({ url, publicId, name });
  }

  if (url) {
    throw new Error('Invalid document URL.');
  }

  if (publicId && isR2Configured()) {
    try {
      return await fetchR2Document({ publicId, name });
    } catch (err) {
      if (isCloudinaryConfigured()) {
        return fetchCloudinaryDocument({ publicId, name });
      }
      throw err;
    }
  }

  if (publicId && isCloudinaryConfigured()) {
    return fetchCloudinaryDocument({ publicId, name });
  }

  throw new Error('No document identifier provided.');
}

export async function deleteFromStorage(publicId) {
  if (!publicId) return;

  if (isR2Configured()) {
    const existsInR2 = await r2ObjectExists(publicId);
    if (existsInR2) {
      await deleteFromR2(publicId);
      return;
    }
  }

  if (isCloudinaryConfigured()) {
    await deleteFromCloudinary(publicId);
  }
}
