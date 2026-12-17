import { NextResponse } from 'next/server';
import { authorizeRequest } from '@/lib/server/auth';
import { fetchStoredDocument } from '@/lib/server/storage';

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
  svg: 'image/svg+xml'
};

export async function POST(request) {
  const { errorResponse } = await authorizeRequest(request);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const url = String(body.url || '').trim();
    const publicId = String(body.publicId || '').trim();
    const name = String(body.name || 'document').trim();

    if (!url && !publicId) {
      return NextResponse.json({ error: 'Document URL or publicId is required.' }, { status: 400 });
    }

    const { buffer, contentType, ext } = await fetchStoredDocument({ url, publicId, name });
    const resolvedType = MIME_BY_EXT[ext] || contentType || 'application/octet-stream';
    const isInline = ['pdf', 'png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext) || resolvedType === 'application/pdf';
    const safeFilename = (name || `document${ext ? `.${ext}` : ''}`).replace(/["\r\n]/g, '_');

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': resolvedType,
        'Content-Disposition': `${isInline ? 'inline' : 'attachment'}; filename="${safeFilename}"`,
        'Cache-Control': 'private, max-age=300'
      }
    });
  } catch (err) {
    console.error('File proxy error:', err);
    return NextResponse.json({ error: err.message || 'Failed to open document.' }, { status: 500 });
  }
}
