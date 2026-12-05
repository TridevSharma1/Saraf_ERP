import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { sanitizeAdmin, signAdminToken } from '@/lib/server/auth';
import { connectDb } from '@/lib/server/db';
import { Admin } from '@/lib/server/models/Admin';

export async function POST(request) {
  try {
    await connectDb();
    const body = await request.json();
    const identifier = String(body.email || body.username || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!identifier || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const admin = await Admin.findOne({ email: identifier });
    if (!admin || !admin.passwordHash) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const matches = await bcrypt.compare(password, admin.passwordHash);
    if (!matches) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const token = signAdminToken(admin);
    return NextResponse.json({
      token,
      admin: sanitizeAdmin(admin)
    });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Failed to sign in.' }, { status: 500 });
  }
}
