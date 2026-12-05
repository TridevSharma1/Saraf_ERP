import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { logActivity } from './activityLogger';
import { verifyAuth } from './auth';
import { connectDb } from './db';
import { generateNextId } from './idGenerator';

function buildIdQuery(id) {
  if (mongoose.isValidObjectId(id)) {
    return { $or: [{ id }, { _id: id }] };
  }
  return { id };
}

function normalizeEntity(doc) {
  if (!doc) return doc;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  if (!obj.id && obj._id) {
    obj.id = String(obj._id);
  }
  return obj;
}

export function createEntityCollectionHandlers(Model, idPrefix, label) {
  async function GET(request) {
    const { errorResponse } = verifyAuth(request);
    if (errorResponse) return errorResponse;
    try {
      await connectDb();
      const items = await Model.find().sort({ createdAt: -1 }).lean();
      return NextResponse.json({ items: items.map(normalizeEntity) });
    } catch (err) {
      return NextResponse.json({ error: err.message }, { status: 500 });
    }
  }

  async function POST(request) {
    const { admin, errorResponse } = verifyAuth(request);
    if (errorResponse) return errorResponse;
    try {
      await connectDb();
      const body = await request.json();
      const existing = await Model.find({}, 'id').lean();
      const id =
        body.id?.trim() ||
        generateNextId(
          idPrefix,
          existing.map((x) => x.id).filter(Boolean),
          1
        );
      const item = await Model.create({ ...body, id });
      await logActivity(`Added ${label}: ${item.name || item.title || id}`, admin.name, 'create');
      return NextResponse.json({ item: normalizeEntity(item) }, { status: 201 });
    } catch (err) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
  }

  return { GET, POST };
}

export function createEntityItemHandlers(Model, label) {
  async function PUT(request, context) {
    const { admin, errorResponse } = verifyAuth(request);
    if (errorResponse) return errorResponse;
    try {
      await connectDb();
      const { id: rawId } = await context.params;
      const id = decodeURIComponent(rawId);
      const body = await request.json();
      const updates = { ...body };
      delete updates._id;
      delete updates.id;
      delete updates.__v;
      delete updates.createdAt;
      delete updates.updatedAt;

      const item = await Model.findOneAndUpdate(buildIdQuery(id), updates, {
        new: true,
        runValidators: true
      });
      if (!item) {
        return NextResponse.json({ error: `${label} not found.` }, { status: 404 });
      }

      await logActivity(`Updated ${label} ${id}`, admin.name, 'update');
      return NextResponse.json({ item: normalizeEntity(item) });
    } catch (err) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
  }

  async function DELETE(request, context) {
    const { admin, errorResponse } = verifyAuth(request);
    if (errorResponse) return errorResponse;
    try {
      await connectDb();
      const { id: rawId } = await context.params;
      const id = decodeURIComponent(rawId);
      const item = await Model.findOneAndDelete(buildIdQuery(id));
      if (!item) {
        return NextResponse.json({ error: `${label} not found.` }, { status: 404 });
      }

      await logActivity(`Deleted ${label} ${id}`, admin.name, 'delete');
      return NextResponse.json({ ok: true });
    } catch (err) {
      return NextResponse.json({ error: err.message }, { status: 500 });
    }
  }

  return { PUT, DELETE };
}
