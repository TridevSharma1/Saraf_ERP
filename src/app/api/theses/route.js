import { NextResponse } from 'next/server';
import { computeFieldChanges, logActivity } from '@/lib/server/activityLogger';
import { authorizeRequest } from '@/lib/server/auth';
import { generateNextId } from '@/lib/server/idGenerator';
import { Thesis } from '@/lib/server/models/Thesis';

export async function GET(request) {
  const { errorResponse } = await authorizeRequest(request, {
    permissions: ['theses', 'published-theses', 'dashboard']
  });
  if (errorResponse) return errorResponse;

  try {
    const theses = await Thesis.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({ theses });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  const { user, errorResponse } = await authorizeRequest(request, {
    permissions: ['theses', 'published-theses']
  });
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const existing = await Thesis.find({}, 'thesisId').lean();
    const yearPrefix = new Date().getFullYear();
    const thesisId =
      body.thesisId?.trim() ||
      generateNextId(
        `SAR-TH-${yearPrefix}`,
        existing.map((t) => t.thesisId),
        501
      );

    const thesis = await Thesis.create({
      ...body,
      thesisId,
      year: Number(body.year) || yearPrefix
    });

    await logActivity(`Added Thesis ${thesisId}`, user, 'create', {
      section: 'theses',
      targetId: thesisId,
      targetTitle: thesis.title,
      changes: computeFieldChanges({}, thesis.toObject(), ['chapters', 'deliverables', 'payments', 'rpPublications', 'rpPresentations'])
    });
    return NextResponse.json({ thesis }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
