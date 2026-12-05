import { NextResponse } from 'next/server';
import { sanitizeAdmin, verifyAuth } from '@/lib/server/auth';
import { connectDb } from '@/lib/server/db';
import { Admin } from '@/lib/server/models/Admin';

export async function GET(request) {
  const { admin: authAdmin, errorResponse } = verifyAuth(request);
  if (errorResponse) return errorResponse;

  try {
    await connectDb();
    const admin = await Admin.findById(authAdmin.id);
    if (!admin) {
      return NextResponse.json({ error: 'Admin account not found.' }, { status: 404 });
    }
    return NextResponse.json({ admin: sanitizeAdmin(admin) });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
