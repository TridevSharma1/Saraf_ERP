import { NextResponse } from 'next/server';
import { computeFieldChanges, logActivity } from '@/lib/server/activityLogger';
import { authorizeRequest } from '@/lib/server/auth';
import { Thesis } from '@/lib/server/models/Thesis';

export async function PATCH(request, context) {
  const { user, errorResponse } = await authorizeRequest(request, {
    permissions: ['theses', 'published-theses']
  });
  if (errorResponse) return errorResponse;

  try {
    const { thesisId } = await context.params;
    const { status, remarks } = await request.json();
    const thesis = await Thesis.findOne({ thesisId });
    if (!thesis) {
      return NextResponse.json({ error: 'Thesis not found.' }, { status: 404 });
    }

    const previousObj = thesis.toObject();
    thesis.status = status;
    if (remarks !== undefined) thesis.remarks = remarks;
    if (status === 'Approved' || status === 'Published') {
      thesis.approvalDate = thesis.approvalDate || new Date().toISOString().slice(0, 10);
    }
    await thesis.save();

    await logActivity(
      `Marked Thesis ${thesisId} as ${status}`,
      user,
      status === 'Rejected' ? 'reject' : 'approve',
      {
        section: 'theses',
        targetId: thesis.thesisId || thesisId,
        targetTitle: thesis.title,
        changes: computeFieldChanges(previousObj, thesis.toObject())
      }
    );
    return NextResponse.json({ thesis });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
