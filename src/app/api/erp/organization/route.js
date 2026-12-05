import { NextResponse } from 'next/server';
import { logActivity } from '@/lib/server/activityLogger';
import { verifyAuth } from '@/lib/server/auth';
import { connectDb } from '@/lib/server/db';
import { Organization } from '@/lib/server/models/Organization';

const ALLOWED_ORG_FIELDS = [
  'projectName',
  'clientName',
  'businessName',
  'businessType',
  'address',
  'landmark',
  'phone',
  'email',
  'primaryColor',
  'darkMode'
];

export async function PUT(request) {
  const { admin, errorResponse } = verifyAuth(request);
  if (errorResponse) return errorResponse;

  try {
    await connectDb();
    const body = await request.json();
    const updates = {};
    for (const key of ALLOWED_ORG_FIELDS) {
      if (body[key] !== undefined) {
        updates[key] = typeof body[key] === 'string' ? body[key].trim() : body[key];
      }
    }

    let org = await Organization.findOne();
    if (!org) {
      org = new Organization(updates);
    } else {
      Object.assign(org, updates);
    }
    await org.save();
    await logActivity('Updated Organization Settings', admin.name, 'update');
    return NextResponse.json({ organization: org });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
