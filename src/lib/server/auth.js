import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';
import { sanitizePermissions, VALID_SECTION_IDS } from '@/utils/permissions';
import { getServerConfig } from './config';
import { connectDb } from './db';
import { Admin } from './models/Admin';
import { Staff } from './models/Staff';

export function deriveInitials(name, fallback = 'AS') {
  const letters = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
  return letters || fallback;
}

export function verifyAuth(request) {
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return {
      admin: null,
      errorResponse: NextResponse.json(
        { error: 'Authentication required. Please sign in.' },
        { status: 401 }
      )
    };
  }

  try {
    const decoded = jwt.verify(token, getServerConfig().jwtSecret);
    return { admin: decoded, errorResponse: null };
  } catch {
    return {
      admin: null,
      errorResponse: NextResponse.json(
        { error: 'Session expired or invalid token. Please sign in again.' },
        { status: 401 }
      )
    };
  }
}

export function sanitizeAdmin(admin) {
  return {
    id: String(admin._id),
    email: admin.email,
    name: admin.name,
    role: admin.role,
    phone: admin.phone,
    avatarInitials: admin.avatarInitials || deriveInitials(admin.name, 'AS'),
    avatarUrl: admin.avatarUrl || '',
    accountType: 'admin',
    permissions: VALID_SECTION_IDS
  };
}

export function sanitizeStaff(staff) {
  return {
    id: String(staff._id),
    staffId: staff.staffId,
    email: staff.email || '',
    name: staff.name,
    role: staff.designation || 'Staff Member',
    designation: staff.designation || 'Staff Member',
    department: staff.department || '',
    phone: staff.phone || '',
    joiningDate: staff.joiningDate || '',
    address: staff.address || '',
    notes: staff.notes || '',
    avatarInitials: staff.avatarInitials || deriveInitials(staff.name, 'ST'),
    avatarUrl: staff.avatarUrl || '',
    permissions: sanitizePermissions(staff.permissions),
    status: staff.status || 'Active',
    accountType: 'staff',
    createdAt: staff.createdAt
  };
}

export function signAdminToken(user, accountType = 'admin') {
  return jwt.sign(
    { id: user._id, email: user.email, name: user.name, accountType },
    getServerConfig().jwtSecret,
    { expiresIn: '7d' }
  );
}

export async function authorizeRequest(request, { adminOnly = false, permissions = null } = {}) {
  const { admin: decoded, errorResponse } = verifyAuth(request);
  if (errorResponse) {
    return { user: null, accountType: null, errorResponse };
  }

  await connectDb();
  const accountType = decoded.accountType === 'staff' ? 'staff' : 'admin';

  if (accountType === 'admin') {
    const adminDoc = await Admin.findById(decoded.id).lean();
    if (!adminDoc) {
      return {
        user: null,
        accountType: null,
        errorResponse: NextResponse.json(
          { error: 'Administrator account not found. Please sign in again.' },
          { status: 401 }
        )
      };
    }
    return { user: sanitizeAdmin(adminDoc), accountType: 'admin', errorResponse: null };
  }

  if (adminOnly) {
    return {
      user: null,
      accountType: null,
      errorResponse: NextResponse.json(
        { error: 'Administrator permission is required for this action.' },
        { status: 403 }
      )
    };
  }

  const staffDoc = await Staff.findById(decoded.id).lean();
  if (!staffDoc) {
    return {
      user: null,
      accountType: null,
      errorResponse: NextResponse.json(
        { error: 'Staff account not found. Please sign in again.' },
        { status: 401 }
      )
    };
  }

  if (staffDoc.status !== 'Active') {
    return {
      user: null,
      accountType: null,
      errorResponse: NextResponse.json(
        { error: 'Your staff account is inactive. Please contact the administrator.' },
        { status: 403 }
      )
    };
  }

  const sanitized = sanitizeStaff(staffDoc);
  if (Array.isArray(permissions) && permissions.length > 0) {
    const allowed = permissions.some((perm) => sanitized.permissions.includes(perm));
    if (!allowed) {
      return {
        user: null,
        accountType: null,
        errorResponse: NextResponse.json(
          { error: 'You do not have permission to access this section.' },
          { status: 403 }
        )
      };
    }
  }

  return { user: sanitized, accountType: 'staff', errorResponse: null };
}
