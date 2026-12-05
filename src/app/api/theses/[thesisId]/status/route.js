import { NextResponse } from 'next/server';
import { logActivity } from '@/lib/server/activityLogger';
import { verifyAuth } from '@/lib/server/auth';
import { connectDb } from '@/lib/server/db';
import { Thesis } from '@/lib/server/models/Thesis';

export async function PATCH(request, context) {
  const { admin, errorResponse } = verifyAuth(request);
  if (errorResponse) return errorResponse;

  try {
    await connectDb();
    const { thesisId } = await context.params;
    const { status, remarks } = await request.json();
    const thesis = await Thesis.findOne({ thesisId });
    if (!thesis) {
      return NextResponse.json({ error: 'Thesis not found.' }, { status: 404 });
    }

    thesis.status = status;
    if (remarks !== undefined) thesis.remarks = remarks;
    if (status === 'Approved' || status === 'Published') {
      thesis.approvalDate = thesis.approvalDate || new Date().toISOString().slice(0, 10);
    }
    await thesis.save();

    await logActivity(
      `Marked Thesis ${thesisId} as ${status}`,
      admin.name,
      status === 'Rejected' ? 'reject' : 'approve'
    );
    return NextResponse.json({ thesis });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
