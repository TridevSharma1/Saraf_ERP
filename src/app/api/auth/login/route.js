import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { logActivity } from '@/lib/server/activityLogger';
import { sanitizeAdmin, sanitizeStaff, signAdminToken } from '@/lib/server/auth';
import { connectDb } from '@/lib/server/db';
import { Admin } from '@/lib/server/models/Admin';
import { Staff } from '@/lib/server/models/Staff';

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
    if (admin && admin.passwordHash) {
      const matches = await bcrypt.compare(password, admin.passwordHash);
      if (!matches) {
        return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
      }
      const token = signAdminToken(admin, 'admin');
      const sanitized = sanitizeAdmin(admin);
      await logActivity('Signed in to ERP', sanitized, 'login', {
        section: 'auth',
        targetId: sanitized.id,
        targetTitle: sanitized.email
      });
      return NextResponse.json({
        token,
        admin: sanitized
      });
    }

    const staff = await Staff.findOne({ email: identifier });
    if (!staff || !staff.passwordHash) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const matches = await bcrypt.compare(password, staff.passwordHash);
    if (!matches) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    if (staff.status !== 'Active') {
      return NextResponse.json(
        { error: 'Your staff account is currently inactive. Please contact the administrator.' },
        { status: 403 }
      );
    }

    const token = signAdminToken(staff, 'staff');
    const sanitized = sanitizeStaff(staff);
    await logActivity('Signed in to ERP', sanitized, 'login', {
      section: 'auth',
      targetId: sanitized.staffId,
      targetTitle: sanitized.email
    });
    return NextResponse.json({
      token,
      admin: sanitized
    });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Failed to sign in.' }, { status: 500 });
  }
}
