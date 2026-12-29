import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { computeFieldChanges, logActivity } from '@/lib/server/activityLogger';
import { authorizeRequest, deriveInitials, sanitizeStaff } from '@/lib/server/auth';
import { generateNextId } from '@/lib/server/idGenerator';
import { Admin } from '@/lib/server/models/Admin';
import { Staff } from '@/lib/server/models/Staff';
import { sanitizePermissions } from '@/utils/permissions';

export async function GET(request) {
  const { errorResponse } = await authorizeRequest(request, { adminOnly: true });
  if (errorResponse) return errorResponse;

  try {
    const staffList = await Staff.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({ staff: staffList.map(sanitizeStaff) });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  const { user, errorResponse } = await authorizeRequest(request, { adminOnly: true });
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!name) {
      return NextResponse.json({ error: 'Staff full name is required.' }, { status: 400 });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (password && password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 });
    }

    if (email) {
      const [dupAdmin, dupStaff] = await Promise.all([
        Admin.findOne({ email }).lean(),
        Staff.findOne({ email }).lean()
      ]);
      if (dupAdmin || dupStaff) {
        return NextResponse.json(
          { error: 'An account with this email address already exists.' },
          { status: 400 }
        );
      }
    }

    const existing = await Staff.find({}, 'staffId').lean();
    const staffId =
      body.staffId?.trim() ||
      generateNextId(
        'SAR-STF-',
        existing.map((s) => s.staffId).filter(Boolean),
        1
      );

    const passwordHash = password ? await bcrypt.hash(password, 10) : '';
    const staffPayload = {
      staffId,
      name,
      passwordHash,
      phone: String(body.phone || '').trim(),
      designation: String(body.designation || 'Staff Member').trim() || 'Staff Member',
      department: String(body.department || '').trim(),
      joiningDate: String(body.joiningDate || '').trim(),
      address: String(body.address || '').trim(),
      notes: String(body.notes || '').trim(),
      avatarInitials: String(body.avatarInitials || '').trim().toUpperCase().slice(0, 3) || deriveInitials(name, 'ST'),
      avatarUrl: String(body.avatarUrl || '').trim(),
      permissions: sanitizePermissions(body.permissions),
      status: body.status === 'Inactive' ? 'Inactive' : 'Active'
    };
    if (email) {
      staffPayload.email = email;
    }

    const staff = await Staff.create(staffPayload);

    await logActivity(`Created Staff ${staff.name} (${staffId})`, user, 'create', {
      section: 'staff',
      targetId: staffId,
      targetTitle: staff.name,
      changes: computeFieldChanges({}, staff.toObject())
    });
    return NextResponse.json({ staff: sanitizeStaff(staff) }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
