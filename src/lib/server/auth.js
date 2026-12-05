import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';
import { getServerConfig } from './config';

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
    id: admin._id,
    email: admin.email,
    name: admin.name,
    role: admin.role,
    phone: admin.phone,
    avatarInitials: admin.avatarInitials,
    avatarUrl: admin.avatarUrl
  };
}

export function signAdminToken(admin) {
  return jwt.sign(
    { id: admin._id, email: admin.email, name: admin.name },
    getServerConfig().jwtSecret,
    { expiresIn: '7d' }
  );
}
