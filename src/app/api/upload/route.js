import { NextResponse } from 'next/server';
import { logActivity } from '@/lib/server/activityLogger';
import { authorizeRequest } from '@/lib/server/auth';
import { uploadBufferToStorage } from '@/lib/server/storage';

const MAX_FILE_SIZE = 25 * 1024 * 1024;

export async function POST(request) {
  const { user, errorResponse } = await authorizeRequest(request);
  if (errorResponse) return errorResponse;

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'File exceeds 25 MB upload limit.' }, { status: 400 });
    }

    const folder = String(formData.get('folder') || 'saraf-erp/documents');
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const result = await uploadBufferToStorage(
      buffer,
      file.name || 'document',
      folder,
      file.type || ''
    );

    await logActivity(`Uploaded file "${result.originalName}"`, user, 'upload', {
      section: 'upload',
      targetId: result.publicId || '',
      targetTitle: result.originalName,
      details: `Folder: ${folder}`
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error('Upload error:', err);
    return NextResponse.json({ error: err.message || 'File upload failed.' }, { status: 500 });
  }
}
