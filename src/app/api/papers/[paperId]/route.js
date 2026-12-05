import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { logActivity } from '@/lib/server/activityLogger';
import { verifyAuth } from '@/lib/server/auth';
import { deleteFromCloudinary } from '@/lib/server/cloudinary';
import { connectDb } from '@/lib/server/db';
import { ResearchPaper } from '@/lib/server/models/ResearchPaper';

function buildPaperQuery(paperId) {
  if (mongoose.isValidObjectId(paperId)) {
    return { $or: [{ paperId }, { _id: paperId }] };
  }
  return { paperId };
}

export async function PUT(request, context) {
  const { admin, errorResponse } = verifyAuth(request);
  if (errorResponse) return errorResponse;

  try {
    await connectDb();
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

    const paper = await ResearchPaper.findOneAndUpdate(buildPaperQuery(paperId), updates, {
      new: true,
      runValidators: true
    });
    if (!paper) {
      return NextResponse.json({ error: 'Research paper not found.' }, { status: 404 });
    }

    await logActivity(`Updated Research Paper ${paperId}`, admin.name, 'update');
    return NextResponse.json({ paper });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

export async function DELETE(request, context) {
  const { admin, errorResponse } = verifyAuth(request);
  if (errorResponse) return errorResponse;

  try {
    await connectDb();
    const { paperId: rawId } = await context.params;
    const paperId = decodeURIComponent(rawId);
    const paper = await ResearchPaper.findOneAndDelete(buildPaperQuery(paperId));
    if (!paper) {
      return NextResponse.json({ error: 'Research paper not found.' }, { status: 404 });
    }

    if (paper.paperPdfPublicId) {
      await deleteFromCloudinary(paper.paperPdfPublicId);
    }

    await logActivity(`Deleted Research Paper ${paperId}`, admin.name, 'delete');
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
