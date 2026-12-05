import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { logActivity } from '@/lib/server/activityLogger';
import { verifyAuth } from '@/lib/server/auth';
import { deleteFromCloudinary } from '@/lib/server/cloudinary';
import { connectDb } from '@/lib/server/db';
import { Thesis } from '@/lib/server/models/Thesis';

function buildThesisQuery(thesisId) {
  if (mongoose.isValidObjectId(thesisId)) {
    return { $or: [{ thesisId }, { _id: thesisId }] };
  }
  return { thesisId };
}

export async function PUT(request, context) {
  const { admin, errorResponse } = verifyAuth(request);
  if (errorResponse) return errorResponse;

  try {
    await connectDb();
    const { thesisId: rawId } = await context.params;
    const thesisId = decodeURIComponent(rawId);
    const body = await request.json();
    const updates = { ...body };
    delete updates._id;
    delete updates.thesisId;
    delete updates.__v;
    delete updates.createdAt;
    delete updates.updatedAt;
    if (Array.isArray(updates.chapters)) {
      updates.totalChapters = updates.chapters.length;
    }

    const thesis = await Thesis.findOneAndUpdate(buildThesisQuery(thesisId), updates, {
      new: true,
      runValidators: true
    });
    if (!thesis) {
      return NextResponse.json({ error: 'Thesis not found.' }, { status: 404 });
    }

    await logActivity(`Updated Thesis ${thesisId}`, admin.name, 'update');
    return NextResponse.json({ thesis });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

export async function DELETE(request, context) {
  const { admin, errorResponse } = verifyAuth(request);
  if (errorResponse) return errorResponse;

  try {
    await connectDb();
    const { thesisId: rawId } = await context.params;
    const thesisId = decodeURIComponent(rawId);
    const thesis = await Thesis.findOneAndDelete(buildThesisQuery(thesisId));
    if (!thesis) {
      return NextResponse.json({ error: 'Thesis not found.' }, { status: 404 });
    }

    if (thesis.pdfPublicId) {
      await deleteFromCloudinary(thesis.pdfPublicId);
    }

    await logActivity(`Deleted Thesis ${thesisId}`, admin.name, 'delete');
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
