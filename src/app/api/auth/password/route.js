import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { logActivity } from '@/lib/server/activityLogger';
import { authorizeRequest } from '@/lib/server/auth';
import { Admin } from '@/lib/server/models/Admin';
import { Staff } from '@/lib/server/models/Staff';

export async function PUT(request) {
  const { user, accountType, errorResponse } = await authorizeRequest(request);
  if (errorResponse) return errorResponse;

  try {
    const { currentPassword, newPassword } = await request.json();
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return NextResponse.json(
        { error: 'New password must be at least 6 characters.' },
        { status: 400 }
      );
    }

    const Model = accountType === 'staff' ? Staff : Admin;
    const account = await Model.findById(user.id);
    if (!account) {
      return NextResponse.json({ error: 'Account not found.' }, { status: 404 });
    }

    const matches = await bcrypt.compare(currentPassword, account.passwordHash);
    if (!matches) {
      return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 });
    }

    account.passwordHash = await bcrypt.hash(newPassword, 10);
    if (accountType === 'admin') {
      account.passwordSource = 'custom';
    }
    await account.save();
    await logActivity(`Updated ${accountType === 'staff' ? 'Staff' : 'Admin'} Password`, user, 'update', {
      section: 'auth',
      targetId: user.staffId || user.id,
      targetTitle: user.email,
      details: 'Account password changed'
    });

    return NextResponse.json({ ok: true, message: 'Password updated successfully.' });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
