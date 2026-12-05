import { NextResponse } from 'next/server';
import { logActivity } from '@/lib/server/activityLogger';
import { verifyAuth } from '@/lib/server/auth';
import { connectDb } from '@/lib/server/db';
import { sendMail } from '@/lib/server/mailer';
import { ResearchPaper } from '@/lib/server/models/ResearchPaper';

export async function PATCH(request, context) {
  const { admin, errorResponse } = verifyAuth(request);
  if (errorResponse) return errorResponse;

  try {
    await connectDb();
    const { paperId } = await context.params;
    const { status, remarks } = await request.json();
    const paper = await ResearchPaper.findOne({ paperId });
    if (!paper) {
      return NextResponse.json({ error: 'Research paper not found.' }, { status: 404 });
    }

    paper.status = status;
    if (remarks !== undefined) paper.remarks = remarks;
    if (status === 'Published') {
      paper.publicationDate = new Date().toISOString().slice(0, 10);
      paper.year = new Date().getFullYear();
    }
    await paper.save();

    await logActivity(
      `Marked Paper ${paperId} as ${status}`,
      admin.name,
      status === 'Rejected' ? 'reject' : 'approve'
    );

    if (paper.email) {
      sendMail({
        to: paper.email,
        subject: `Research Paper ${paperId} Status Update: ${status}`,
        text: `Dear ${paper.researcherName || 'Researcher'},\n\nYour research paper "${paper.title}" (${paperId}) status has been updated to: ${status}.\n${
          paper.remarks ? `\nRemarks: ${paper.remarks}\n` : ''
        }\nRegards,\nSaraf Academy Research ERP`
      });
    }

    return NextResponse.json({ paper });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
