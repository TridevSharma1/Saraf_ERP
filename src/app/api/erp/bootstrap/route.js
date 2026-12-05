import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { getRecentActivities } from '@/lib/server/activityLogger';
import { sanitizeAdmin, verifyAuth } from '@/lib/server/auth';
import { isCloudinaryConfigured } from '@/lib/server/cloudinary';
import { connectDb } from '@/lib/server/db';
import { isEmailConfigured } from '@/lib/server/mailer';
import { Admin } from '@/lib/server/models/Admin';
import {
  Category,
  Department,
  Journal,
  Researcher,
  University
} from '@/lib/server/models/Entities';
import { Organization } from '@/lib/server/models/Organization';
import { ResearchPaper } from '@/lib/server/models/ResearchPaper';
import { Thesis } from '@/lib/server/models/Thesis';

function withFallbackId(doc, key = 'id') {
  if (!doc) return doc;
  if (!doc[key] && doc._id) {
    return { ...doc, [key]: String(doc._id) };
  }
  return doc;
}

export async function GET(request) {
  const { admin: authAdmin, errorResponse } = verifyAuth(request);
  if (errorResponse) return errorResponse;

  try {
    await connectDb();
    const [
      papers,
      theses,
      researchers,
      categories,
      departments,
      universities,
      journals,
      organization,
      admin,
      activities
    ] = await Promise.all([
      ResearchPaper.find().sort({ createdAt: -1 }).lean(),
      Thesis.find().sort({ createdAt: -1 }).lean(),
      Researcher.find().sort({ createdAt: -1 }).lean(),
      Category.find().sort({ createdAt: -1 }).lean(),
      Department.find().sort({ createdAt: -1 }).lean(),
      University.find().sort({ createdAt: -1 }).lean(),
      Journal.find().sort({ createdAt: -1 }).lean(),
      Organization.findOne().lean(),
      Admin.findById(authAdmin.id).lean(),
      getRecentActivities(20)
    ]);

    return NextResponse.json({
      papers: papers.map((p) => withFallbackId(p, 'paperId')),
      theses: theses.map((t) => withFallbackId(t, 'thesisId')),
      researchers: researchers.map((r) => withFallbackId(r, 'id')),
      categories: categories.map((c) => withFallbackId(c, 'id')),
      departments: departments.map((d) => withFallbackId(d, 'id')),
      universities: universities.map((u) => withFallbackId(u, 'id')),
      journals: journals.map((j) => withFallbackId(j, 'id')),
      organization: organization || {},
      adminProfile: admin ? sanitizeAdmin(admin) : {},
      activities,
      integrations: {
        database: mongoose.connection.readyState === 1,
        cloudinary: isCloudinaryConfigured(),
        email: isEmailConfigured()
      }
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
