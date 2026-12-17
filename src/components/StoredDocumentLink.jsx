'use client';

import { useState } from 'react';
import { useErp } from '../hooks/useErp';
import { getAuthToken } from '../services/apiService';

function isInlineFile(fileName = '', url = '') {
  const target = `${fileName} ${url}`.toLowerCase();
  return /\.(pdf|png|jpg|jpeg|webp|gif)(\?|$|\s)/i.test(target);
}

function isManagedStorageUrl(url = '') {
  return (
    url.includes('res.cloudinary.com') ||
    url.includes('.r2.dev') ||
    url.includes('.r2.cloudflarestorage.com')
  );
}

export function StoredDocumentLink({ url, publicId = '', fileName = '', label, className = '' }) {
  const { addToast } = useErp();
  const [opening, setOpening] = useState(false);

  if (!url) return null;

  const displayLabel = label || fileName || 'View / Download File';
  const isManagedStorage = isManagedStorageUrl(url);

  if (!isManagedStorage) {
    return (
      <a href={url} target="_blank" rel="noreferrer" className={className} title={fileName || displayLabel}>
        {displayLabel}
      </a>
    );
  }

  const handleOpen = async (e) => {
    e.preventDefault();
    if (opening) return;

    const inline = isInlineFile(fileName, url);
    const previewTab = inline ? window.open('', '_blank') : null;
    if (previewTab) {
      previewTab.document.write('<p style="font-family:sans-serif;padding:24px;color:#334155;">Loading document...</p>');
    }

    setOpening(true);
    try {
      const token = getAuthToken();
      const response = await fetch('/api/files/view', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ url, publicId, name: fileName })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Failed to open document (${response.status})`);
      }

      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      if (inline && previewTab && !previewTab.closed) {
        previewTab.location.replace(blobUrl);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 300000);
      } else {
        if (previewTab && !previewTab.closed) previewTab.close();
        const anchor = document.createElement('a');
        anchor.href = blobUrl;
        anchor.download = fileName || 'document';
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 15000);
      }
    } catch (err) {
      if (previewTab && !previewTab.closed) previewTab.close();
      addToast(err.message || 'Unable to open document.', 'error');
    } finally {
      setOpening(false);
    }
  };

  return (
    <a
      href={url}
      onClick={handleOpen}
      className={className}
      title={fileName || displayLabel}
    >
      {opening ? 'Opening...' : displayLabel}
    </a>
  );
}
