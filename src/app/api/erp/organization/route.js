import { NextResponse } from 'next/server';
import { computeFieldChanges, logActivity } from '@/lib/server/activityLogger';
import { authorizeRequest } from '@/lib/server/auth';
import { deleteFromCloudinary } from '@/lib/server/cloudinary';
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
  'darkMode',
  'logoUrl',
  'logoPublicId'
];

export async function PUT(request) {
  const { user, errorResponse } = await authorizeRequest(request, {
    permissions: ['settings']
  });
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const updates = {};
    for (const key of ALLOWED_ORG_FIELDS) {
      if (body[key] !== undefined) {
        updates[key] = typeof body[key] === 'string' ? body[key].trim() : body[key];
      }
    }

    let org = await Organization.findOne();
    const previousObj = org ? org.toObject() : {};
    const prevLogoPublicId = previousObj.logoPublicId || '';
    if (!org) {
      org = new Organization(updates);
    } else {
      Object.assign(org, updates);
    }
    await org.save();

    if (prevLogoPublicId && org.logoPublicId !== prevLogoPublicId) {
      await deleteFromCloudinary(prevLogoPublicId);
    }
    const changes = computeFieldChanges(previousObj, org.toObject());
    await logActivity('Updated Organization Settings', user, 'update', {
      section: 'settings',
      targetId: 'organization',
      targetTitle: org.businessName || org.projectName || 'Organization',
      changes
    });
    return NextResponse.json({ organization: org });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
