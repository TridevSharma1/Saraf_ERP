import { NextResponse } from 'next/server';
import { computeFieldChanges, logActivity } from '@/lib/server/activityLogger';
import { authorizeRequest } from '@/lib/server/auth';
import { generateNextId } from '@/lib/server/idGenerator';
import { ResearchPaper } from '@/lib/server/models/ResearchPaper';

export async function GET(request) {
  const { errorResponse } = await authorizeRequest(request, {
    permissions: ['papers', 'published-papers', 'dashboard']
  });
  if (errorResponse) return errorResponse;

  try {
    const papers = await ResearchPaper.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({ papers });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  const { user, errorResponse } = await authorizeRequest(request, {
    permissions: ['papers', 'published-papers']
  });
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const existing = await ResearchPaper.find({}, 'paperId').lean();
    const yearPrefix = new Date().getFullYear();
    const paperId =
      body.paperId?.trim() ||
      generateNextId(
        `SAR-RP-${yearPrefix}`,
        existing.map((p) => p.paperId),
        1
      );

    const publicationDate = body.publicationDate || new Date().toISOString().slice(0, 10);
    const year = Number(body.year) || Number(publicationDate.slice(0, 4)) || yearPrefix;

    const paper = await ResearchPaper.create({
      ...body,
      paperId,
      year
    });

    await logActivity(`Added Research Paper ${paperId}`, user, 'create', {
      section: 'papers',
      targetId: paperId,
      targetTitle: paper.title,
      changes: computeFieldChanges({}, paper.toObject())
    });
    return NextResponse.json({ paper }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
