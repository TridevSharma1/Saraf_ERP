import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { logActivity } from '@/lib/server/activityLogger';
import { verifyAuth } from '@/lib/server/auth';
import { connectDb } from '@/lib/server/db';
import { Admin } from '@/lib/server/models/Admin';

export async function PUT(request) {
  const { admin: authAdmin, errorResponse } = verifyAuth(request);
  if (errorResponse) return errorResponse;

  try {
    await connectDb();
    const { currentPassword, newPassword } = await request.json();
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return NextResponse.json(
        { error: 'New password must be at least 6 characters.' },
        { status: 400 }
      );
    }

    const admin = await Admin.findById(authAdmin.id);
    if (!admin) {
      return NextResponse.json({ error: 'Admin account not found.' }, { status: 404 });
    }

    const matches = await bcrypt.compare(currentPassword, admin.passwordHash);
    if (!matches) {
      return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 });
    }

    admin.passwordHash = await bcrypt.hash(newPassword, 10);
    admin.passwordSource = 'custom';
    await admin.save();
    await logActivity('Updated Admin Password', admin.name, 'update');

    return NextResponse.json({ ok: true, message: 'Password updated successfully.' });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
