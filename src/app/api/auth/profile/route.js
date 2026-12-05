import { NextResponse } from 'next/server';
import { logActivity } from '@/lib/server/activityLogger';
import { sanitizeAdmin, signAdminToken, verifyAuth } from '@/lib/server/auth';
import { connectDb } from '@/lib/server/db';
import { Admin } from '@/lib/server/models/Admin';

export async function PUT(request) {
  const { admin: authAdmin, errorResponse } = verifyAuth(request);
  if (errorResponse) return errorResponse;

  try {
    await connectDb();
    const { name, email, phone, avatarInitials, avatarUrl, role } = await request.json();
    const admin = await Admin.findById(authAdmin.id);
    if (!admin) {
      return NextResponse.json({ error: 'Admin account not found.' }, { status: 404 });
    }

    if (name !== undefined) {
      const trimmedName = String(name).trim();
      if (!trimmedName) {
        return NextResponse.json({ error: 'Full name is required.' }, { status: 400 });
      }
      admin.name = trimmedName;
    }

    if (email !== undefined) {
      const normalizedEmail = String(email).trim().toLowerCase();
      if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
      }
      if (normalizedEmail !== admin.email) {
        const duplicate = await Admin.findOne({ email: normalizedEmail, _id: { $ne: admin._id } });
        if (duplicate) {
          return NextResponse.json(
            { error: 'Another administrator already uses this email.' },
            { status: 400 }
          );
        }
        admin.email = normalizedEmail;
      }
    }

    if (phone !== undefined) admin.phone = String(phone).trim();
    if (role !== undefined) admin.role = String(role).trim() || 'Chief Administrator';

    if (avatarInitials !== undefined) {
      const cleanInitials = String(avatarInitials).trim().toUpperCase().slice(0, 3);
      if (cleanInitials) {
        admin.avatarInitials = cleanInitials;
      } else {
        const derived = (admin.name || 'AS')
          .split(' ')
          .filter(Boolean)
          .map((x) => x[0])
          .join('')
          .toUpperCase()
          .slice(0, 2);
        admin.avatarInitials = derived || 'AS';
      }
    }

    if (avatarUrl !== undefined) admin.avatarUrl = String(avatarUrl).trim();

    await admin.save();
    await logActivity('Updated Admin Profile', admin.name, 'update');

    const token = signAdminToken(admin);
    return NextResponse.json({ admin: sanitizeAdmin(admin), token });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
