import { NextResponse } from 'next/server';
import { logActivity, computeFieldChanges } from '@/lib/server/activityLogger';
import { authorizeRequest, deriveInitials, sanitizeAdmin, sanitizeStaff, signAdminToken } from '@/lib/server/auth';
import { Admin } from '@/lib/server/models/Admin';
import { Staff } from '@/lib/server/models/Staff';

export async function PUT(request) {
  const { user, accountType, errorResponse } = await authorizeRequest(request);
  if (errorResponse) return errorResponse;

  try {
    const { name, email, phone, avatarInitials, avatarUrl, role } = await request.json();
    const Model = accountType === 'staff' ? Staff : Admin;
    const account = await Model.findById(user.id);
    if (!account) {
      return NextResponse.json({ error: 'Account not found.' }, { status: 404 });
    }

    const previousObj = account.toObject();
    if (name !== undefined) {
      const trimmedName = String(name).trim();
      if (!trimmedName) {
        return NextResponse.json({ error: 'Full name is required.' }, { status: 400 });
      }
      account.name = trimmedName;
    }

    if (email !== undefined) {
      const normalizedEmail = String(email).trim().toLowerCase();
      if (normalizedEmail) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
          return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
        }
        if (normalizedEmail !== account.email) {
          const [dupAdmin, dupStaff] = await Promise.all([
            Admin.findOne({ email: normalizedEmail, ...(accountType === 'admin' ? { _id: { $ne: account._id } } : {}) }),
            Staff.findOne({ email: normalizedEmail, ...(accountType === 'staff' ? { _id: { $ne: account._id } } : {}) })
          ]);
          if (dupAdmin || dupStaff) {
            return NextResponse.json(
              { error: 'Another user already uses this email address.' },
              { status: 400 }
            );
          }
          account.email = normalizedEmail;
        }
      }
    }

    if (phone !== undefined) account.phone = String(phone).trim();
    if (accountType === 'admin' && role !== undefined) {
      account.role = String(role).trim() || 'Chief Administrator';
    }

    if (avatarInitials !== undefined) {
      const cleanInitials = String(avatarInitials).trim().toUpperCase().slice(0, 3);
      account.avatarInitials = cleanInitials || deriveInitials(account.name, accountType === 'staff' ? 'ST' : 'AS');
    }

    if (avatarUrl !== undefined) account.avatarUrl = String(avatarUrl).trim();

    await account.save();
    const token = signAdminToken(account, accountType);
    const sanitized = accountType === 'staff' ? sanitizeStaff(account) : sanitizeAdmin(account);
    const changes = computeFieldChanges(previousObj, account.toObject());
    await logActivity(
      `Updated ${accountType === 'staff' ? 'Staff' : 'Admin'} Profile`,
      sanitized,
      'update',
      {
        section: 'auth',
        targetId: sanitized.staffId || sanitized.id,
        targetTitle: sanitized.name,
        changes
      }
    );
    return NextResponse.json({ admin: sanitized, token });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
