import { NextResponse } from 'next/server';
import { logActivity } from '@/lib/server/activityLogger';
import { verifyAuth } from '@/lib/server/auth';
import { connectDb } from '@/lib/server/db';
import { generateNextId } from '@/lib/server/idGenerator';
import { Thesis } from '@/lib/server/models/Thesis';

export async function GET(request) {
  const { errorResponse } = verifyAuth(request);
  if (errorResponse) return errorResponse;

  try {
    await connectDb();
    const theses = await Thesis.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({ theses });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  const { admin, errorResponse } = verifyAuth(request);
  if (errorResponse) return errorResponse;

  try {
    await connectDb();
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

    await logActivity(`Added Thesis ${thesisId}`, admin.name, 'create');
    return NextResponse.json({ thesis }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
