import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/server/auth';
import { uploadBufferToCloudinary } from '@/lib/server/cloudinary';

const MAX_FILE_SIZE = 25 * 1024 * 1024;

export async function POST(request) {
  const { errorResponse } = verifyAuth(request);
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
    const result = await uploadBufferToCloudinary(buffer, file.name || 'document', folder);

    return NextResponse.json(result);
  } catch (err) {
    console.error('Upload error:', err);
    return NextResponse.json({ error: err.message || 'File upload failed.' }, { status: 500 });
  }
}
