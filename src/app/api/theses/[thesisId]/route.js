import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { computeFieldChanges, logActivity } from '@/lib/server/activityLogger';
import { authorizeRequest } from '@/lib/server/auth';
import { deleteFromCloudinary } from '@/lib/server/cloudinary';
import { Thesis } from '@/lib/server/models/Thesis';

function buildThesisQuery(thesisId) {
  if (mongoose.isValidObjectId(thesisId)) {
    return { $or: [{ thesisId }, { _id: thesisId }] };
  }
  return { thesisId };
}

function collectThesisPublicIds(thesis) {
  if (!thesis) return [];
  const ids = [];
  if (thesis.pdfPublicId) ids.push(thesis.pdfPublicId);
  for (const ch of thesis.chapters || []) {
    for (const doc of ch?.documents || []) {
      if (doc?.publicId) ids.push(doc.publicId);
    }
  }
  for (const rp of [...(thesis.rpPublications || []), ...(thesis.rpPresentations || [])]) {
    if (rp?.certificate?.publicId) ids.push(rp.certificate.publicId);
    if (rp?.paper?.publicId) ids.push(rp.paper.publicId);
  }
  const deliv = thesis.deliverables || {};
  for (const key of ['synopsis', 'thesisDoc', 'thesisForPrint', 'ppt']) {
    for (const doc of deliv[key]?.documents || []) {
      if (doc?.publicId) ids.push(doc.publicId);
    }
  }
  return [...new Set(ids)];
}

export async function PUT(request, context) {
  const { user, errorResponse } = await authorizeRequest(request, {
    permissions: ['theses', 'published-theses']
  });
  if (errorResponse) return errorResponse;

  try {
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

    const previousThesis = await Thesis.findOne(buildThesisQuery(thesisId)).lean();
    if (!previousThesis) {
      return NextResponse.json({ error: 'Thesis not found.' }, { status: 404 });
    }

    const thesis = await Thesis.findOneAndUpdate(buildThesisQuery(thesisId), updates, {
      new: true,
      runValidators: true
    });
    if (!thesis) {
      return NextResponse.json({ error: 'Thesis not found.' }, { status: 404 });
    }

    const nextIds = new Set(collectThesisPublicIds(thesis));
    const removedIds = collectThesisPublicIds(previousThesis).filter((id) => !nextIds.has(id));
    if (removedIds.length > 0) {
      await Promise.all(removedIds.map((id) => deleteFromCloudinary(id)));
    }

    const changes = computeFieldChanges(previousThesis, thesis.toObject());
    await logActivity(`Updated Thesis ${thesisId}`, user, 'update', {
      section: 'theses',
      targetId: thesis.thesisId || thesisId,
      targetTitle: thesis.title,
      changes
    });
    return NextResponse.json({ thesis });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

export async function DELETE(request, context) {
  const { user, errorResponse } = await authorizeRequest(request, {
    permissions: ['theses', 'published-theses']
  });
  if (errorResponse) return errorResponse;

  try {
    const { thesisId: rawId } = await context.params;
    const thesisId = decodeURIComponent(rawId);
    const thesis = await Thesis.findOneAndDelete(buildThesisQuery(thesisId));
    if (!thesis) {
      return NextResponse.json({ error: 'Thesis not found.' }, { status: 404 });
    }

    const publicIds = collectThesisPublicIds(thesis);
    if (publicIds.length > 0) {
      await Promise.all(publicIds.map((id) => deleteFromCloudinary(id)));
    }

    await logActivity(`Deleted Thesis ${thesisId}`, user, 'delete', {
      section: 'theses',
      targetId: thesis.thesisId || thesisId,
      targetTitle: thesis.title
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
