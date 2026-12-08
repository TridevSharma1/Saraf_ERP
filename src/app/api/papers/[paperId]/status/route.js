import { NextResponse } from 'next/server';
import { computeFieldChanges, logActivity } from '@/lib/server/activityLogger';
import { authorizeRequest } from '@/lib/server/auth';
import { sendMail } from '@/lib/server/mailer';
import { ResearchPaper } from '@/lib/server/models/ResearchPaper';

export async function PATCH(request, context) {
  const { user, errorResponse } = await authorizeRequest(request, {
    permissions: ['papers', 'published-papers']
  });
  if (errorResponse) return errorResponse;

  try {
    const { paperId } = await context.params;
    const { status, remarks } = await request.json();
    const paper = await ResearchPaper.findOne({ paperId });
    if (!paper) {
      return NextResponse.json({ error: 'Research paper not found.' }, { status: 404 });
    }

    const previousObj = paper.toObject();
    paper.status = status;
    if (remarks !== undefined) paper.remarks = remarks;
    if (status === 'Published') {
      paper.publicationDate = new Date().toISOString().slice(0, 10);
      paper.year = new Date().getFullYear();
    }
    await paper.save();

    await logActivity(
      `Marked Paper ${paperId} as ${status}`,
      user,
      status === 'Rejected' ? 'reject' : 'approve',
      {
        section: 'papers',
        targetId: paper.paperId || paperId,
        targetTitle: paper.title,
        changes: computeFieldChanges(previousObj, paper.toObject())
      }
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
