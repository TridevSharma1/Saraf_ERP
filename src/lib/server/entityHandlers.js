import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { computeFieldChanges, logActivity } from './activityLogger';
import { authorizeRequest } from './auth';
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

export function createEntityCollectionHandlers(Model, idPrefix, label, requiredPermissions = null) {
  async function GET(request) {
    const { errorResponse } = await authorizeRequest(request, {
      permissions: requiredPermissions?.read || null
    });
    if (errorResponse) return errorResponse;
    try {
      const items = await Model.find().sort({ createdAt: -1 }).lean();
      return NextResponse.json({ items: items.map(normalizeEntity) });
    } catch (err) {
      return NextResponse.json({ error: err.message }, { status: 500 });
    }
  }

  async function POST(request) {
    const { user, errorResponse } = await authorizeRequest(request, {
      permissions: requiredPermissions?.write || requiredPermissions || null
    });
    if (errorResponse) return errorResponse;
    try {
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
      const sectionKey = `${label.toLowerCase()}s`.replace(/ys$/, 'ies');
      await logActivity(`Added ${label}: ${item.name || item.title || id}`, user, 'create', {
        section: sectionKey,
        targetId: id,
        targetTitle: item.name || item.title || id,
        changes: computeFieldChanges({}, item.toObject())
      });
      return NextResponse.json({ item: normalizeEntity(item) }, { status: 201 });
    } catch (err) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
  }

  return { GET, POST };
}

export function createEntityItemHandlers(Model, label, requiredPermissions = null) {
  async function PUT(request, context) {
    const { user, errorResponse } = await authorizeRequest(request, {
      permissions: requiredPermissions?.write || requiredPermissions || null
    });
    if (errorResponse) return errorResponse;
    try {
      const { id: rawId } = await context.params;
      const id = decodeURIComponent(rawId);
      const body = await request.json();
      const updates = { ...body };
      delete updates._id;
      delete updates.id;
      delete updates.__v;
      delete updates.createdAt;
      delete updates.updatedAt;

      const previousItem = await Model.findOne(buildIdQuery(id)).lean();
      if (!previousItem) {
        return NextResponse.json({ error: `${label} not found.` }, { status: 404 });
      }

      const item = await Model.findOneAndUpdate(buildIdQuery(id), updates, {
        new: true,
        runValidators: true
      });
      if (!item) {
        return NextResponse.json({ error: `${label} not found.` }, { status: 404 });
      }

      const sectionKey = `${label.toLowerCase()}s`.replace(/ys$/, 'ies');
      const changes = computeFieldChanges(previousItem, item.toObject());
      await logActivity(`Updated ${label} ${id}`, user, 'update', {
        section: sectionKey,
        targetId: item.id || id,
        targetTitle: item.name || item.title || id,
        changes
      });
      return NextResponse.json({ item: normalizeEntity(item) });
    } catch (err) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
  }

  async function DELETE(request, context) {
    const { user, errorResponse } = await authorizeRequest(request, {
      permissions: requiredPermissions?.write || requiredPermissions || null
    });
    if (errorResponse) return errorResponse;
    try {
      const { id: rawId } = await context.params;
      const id = decodeURIComponent(rawId);
      const item = await Model.findOneAndDelete(buildIdQuery(id));
      if (!item) {
        return NextResponse.json({ error: `${label} not found.` }, { status: 404 });
      }

      const sectionKey = `${label.toLowerCase()}s`.replace(/ys$/, 'ies');
      await logActivity(`Deleted ${label} ${id}`, user, 'delete', {
        section: sectionKey,
        targetId: item.id || id,
        targetTitle: item.name || item.title || id
      });
      return NextResponse.json({ ok: true });
    } catch (err) {
      return NextResponse.json({ error: err.message }, { status: 500 });
    }
  }

  return { PUT, DELETE };
}
