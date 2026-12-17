import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { computeFieldChanges, logActivity } from '@/lib/server/activityLogger';
import { authorizeRequest } from '@/lib/server/auth';
import { deleteFromStorage } from '@/lib/server/storage';
import { ResearchPaper } from '@/lib/server/models/ResearchPaper';

function buildPaperQuery(paperId) {
  if (mongoose.isValidObjectId(paperId)) {
    return { $or: [{ paperId }, { _id: paperId }] };
  }
  return { paperId };
}

export async function PUT(request, context) {
  const { user, errorResponse } = await authorizeRequest(request, {
    permissions: ['papers', 'published-papers']
  });
  if (errorResponse) return errorResponse;

  try {
    const { paperId: rawId } = await context.params;
    const paperId = decodeURIComponent(rawId);
    const body = await request.json();
    const updates = { ...body };
    delete updates._id;
    delete updates.paperId;
    delete updates.__v;
    delete updates.createdAt;
    delete updates.updatedAt;

    if (updates.publicationDate && !updates.year) {
      updates.year = Number(updates.publicationDate.slice(0, 4)) || new Date().getFullYear();
    }

    const previousPaper = await ResearchPaper.findOne(buildPaperQuery(paperId)).lean();
    if (!previousPaper) {
      return NextResponse.json({ error: 'Research paper not found.' }, { status: 404 });
    }

    const paper = await ResearchPaper.findOneAndUpdate(buildPaperQuery(paperId), updates, {
      new: true,
      runValidators: true
    });
    if (!paper) {
      return NextResponse.json({ error: 'Research paper not found.' }, { status: 404 });
    }

    if (
      previousPaper.paperPdfPublicId &&
      paper.paperPdfPublicId !== previousPaper.paperPdfPublicId
    ) {
      await deleteFromStorage(previousPaper.paperPdfPublicId);
    }

    const changes = computeFieldChanges(previousPaper, paper.toObject());
    await logActivity(`Updated Research Paper ${paperId}`, user, 'update', {
      section: 'papers',
      targetId: paper.paperId || paperId,
      targetTitle: paper.title,
      changes
    });
    return NextResponse.json({ paper });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

export async function DELETE(request, context) {
  const { user, errorResponse } = await authorizeRequest(request, {
    permissions: ['papers', 'published-papers']
  });
  if (errorResponse) return errorResponse;

  try {
    const { paperId: rawId } = await context.params;
    const paperId = decodeURIComponent(rawId);
    const paper = await ResearchPaper.findOneAndDelete(buildPaperQuery(paperId));
    if (!paper) {
      return NextResponse.json({ error: 'Research paper not found.' }, { status: 404 });
    }

    if (paper.paperPdfPublicId) {
      await deleteFromStorage(paper.paperPdfPublicId);
    }

    await logActivity(`Deleted Research Paper ${paperId}`, user, 'delete', {
      section: 'papers',
      targetId: paper.paperId || paperId,
      targetTitle: paper.title
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
