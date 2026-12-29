import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { computeFieldChanges, logActivity } from '@/lib/server/activityLogger';
import { authorizeRequest, deriveInitials, sanitizeStaff } from '@/lib/server/auth';
import { Admin } from '@/lib/server/models/Admin';
import { Staff } from '@/lib/server/models/Staff';
import { sanitizePermissions } from '@/utils/permissions';

function buildStaffQuery(id) {
  if (mongoose.isValidObjectId(id)) {
    return { $or: [{ staffId: id }, { _id: id }] };
  }
  return { staffId: id };
}

export async function PUT(request, context) {
  const { user, errorResponse } = await authorizeRequest(request, { adminOnly: true });
  if (errorResponse) return errorResponse;

  try {
    const { id: rawId } = await context.params;
    const id = decodeURIComponent(rawId);
    const staff = await Staff.findOne(buildStaffQuery(id));
    if (!staff) {
      return NextResponse.json({ error: 'Staff member not found.' }, { status: 404 });
    }
    const previousObj = staff.toObject();
    let passwordChanged = false;

    const body = await request.json();

    if (body.name !== undefined) {
      const trimmedName = String(body.name).trim();
      if (!trimmedName) {
        return NextResponse.json({ error: 'Staff full name is required.' }, { status: 400 });
      }
      staff.name = trimmedName;
    }

    if (body.email !== undefined) {
      const normalizedEmail = String(body.email).trim().toLowerCase();
      if (!normalizedEmail) {
        staff.email = undefined;
      } else {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
          return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
        }
        if (normalizedEmail !== staff.email) {
          const [dupAdmin, dupStaff] = await Promise.all([
            Admin.findOne({ email: normalizedEmail }).lean(),
            Staff.findOne({ email: normalizedEmail, _id: { $ne: staff._id } }).lean()
          ]);
          if (dupAdmin || dupStaff) {
            return NextResponse.json(
              { error: 'Another account already uses this email address.' },
              { status: 400 }
            );
          }
          staff.email = normalizedEmail;
        }
      }
    }

    if (body.password !== undefined && String(body.password).length > 0) {
      const newPassword = String(body.password);
      if (newPassword.length < 6) {
        return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 });
      }
      staff.passwordHash = await bcrypt.hash(newPassword, 10);
      passwordChanged = true;
    }

    if (body.phone !== undefined) staff.phone = String(body.phone).trim();
    if (body.designation !== undefined) {
      staff.designation = String(body.designation).trim() || 'Staff Member';
    }
    if (body.department !== undefined) staff.department = String(body.department).trim();
    if (body.joiningDate !== undefined) staff.joiningDate = String(body.joiningDate).trim();
    if (body.address !== undefined) staff.address = String(body.address).trim();
    if (body.notes !== undefined) staff.notes = String(body.notes).trim();
    if (body.avatarUrl !== undefined) staff.avatarUrl = String(body.avatarUrl).trim();
    if (body.avatarInitials !== undefined) {
      const cleanInitials = String(body.avatarInitials).trim().toUpperCase().slice(0, 3);
      staff.avatarInitials = cleanInitials || deriveInitials(staff.name, 'ST');
    } else if (!staff.avatarInitials) {
      staff.avatarInitials = deriveInitials(staff.name, 'ST');
    }
    if (body.permissions !== undefined) {
      staff.permissions = sanitizePermissions(body.permissions);
    }
    if (body.status !== undefined) {
      staff.status = body.status === 'Inactive' ? 'Inactive' : 'Active';
    }

    await staff.save();
    const changes = computeFieldChanges(previousObj, staff.toObject());
    if (passwordChanged) {
      changes.push({ field: 'password', label: 'Password', from: '••••••', to: 'Updated' });
    }
    await logActivity(`Updated Staff ${staff.name} (${staff.staffId})`, user, 'update', {
      section: 'staff',
      targetId: staff.staffId,
      targetTitle: staff.name,
      changes
    });
    return NextResponse.json({ staff: sanitizeStaff(staff) });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

export async function DELETE(request, context) {
  const { user, errorResponse } = await authorizeRequest(request, { adminOnly: true });
  if (errorResponse) return errorResponse;

  try {
    const { id: rawId } = await context.params;
    const id = decodeURIComponent(rawId);
    const staff = await Staff.findOneAndDelete(buildStaffQuery(id));
    if (!staff) {
      return NextResponse.json({ error: 'Staff member not found.' }, { status: 404 });
    }

    await logActivity(`Deleted Staff ${staff.name} (${staff.staffId})`, user, 'delete', {
      section: 'staff',
      targetId: staff.staffId,
      targetTitle: staff.name
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
