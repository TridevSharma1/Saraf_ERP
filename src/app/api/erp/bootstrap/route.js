import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { getRecentActivities } from '@/lib/server/activityLogger';
import { authorizeRequest, sanitizeStaff } from '@/lib/server/auth';
import { isR2Configured } from '@/lib/server/r2';
import { isStorageConfigured } from '@/lib/server/storage';
import { isEmailConfigured } from '@/lib/server/mailer';
import {
  Category,
  Department,
  Journal,
  Researcher,
  University
} from '@/lib/server/models/Entities';
import { Organization } from '@/lib/server/models/Organization';
import { ResearchPaper } from '@/lib/server/models/ResearchPaper';
import { Staff } from '@/lib/server/models/Staff';
import { Thesis } from '@/lib/server/models/Thesis';
import { hasSectionPermission, isAdminUser } from '@/utils/permissions';

function withFallbackId(doc, key = 'id') {
  if (!doc) return doc;
  if (!doc[key] && doc._id) {
    return { ...doc, [key]: String(doc._id) };
  }
  return doc;
}

export async function GET(request) {
  const { user, errorResponse } = await authorizeRequest(request);
  if (errorResponse) return errorResponse;

  try {
    const isAdmin = isAdminUser(user);
    const canSeePapers =
      hasSectionPermission(user, 'dashboard') ||
      hasSectionPermission(user, 'papers') ||
      hasSectionPermission(user, 'published-papers');
    const canSeeTheses =
      hasSectionPermission(user, 'dashboard') ||
      hasSectionPermission(user, 'theses') ||
      hasSectionPermission(user, 'published-theses');
    const canSeeResearchers =
      hasSectionPermission(user, 'dashboard') || hasSectionPermission(user, 'researchers');
    const canSeeActivities = hasSectionPermission(user, 'dashboard');

    const [
      papers,
      theses,
      researchers,
      categories,
      departments,
      universities,
      journals,
      staff,
      organization,
      activities
    ] = await Promise.all([
      canSeePapers ? ResearchPaper.find().sort({ createdAt: -1 }).lean() : Promise.resolve([]),
      canSeeTheses ? Thesis.find().sort({ createdAt: -1 }).lean() : Promise.resolve([]),
      canSeeResearchers ? Researcher.find().sort({ createdAt: -1 }).lean() : Promise.resolve([]),
      Category.find().sort({ createdAt: -1 }).lean(),
      Department.find().sort({ createdAt: -1 }).lean(),
      University.find().sort({ createdAt: -1 }).lean(),
      Journal.find().sort({ createdAt: -1 }).lean(),
      isAdmin ? Staff.find().sort({ createdAt: -1 }).lean() : Promise.resolve([]),
      Organization.findOne().lean(),
      canSeeActivities ? getRecentActivities(20) : Promise.resolve([])
    ]);

    return NextResponse.json({
      papers: papers.map((p) => withFallbackId(p, 'paperId')),
      theses: theses.map((t) => withFallbackId(t, 'thesisId')),
      researchers: researchers.map((r) => withFallbackId(r, 'id')),
      categories: categories.map((c) => withFallbackId(c, 'id')),
      departments: departments.map((d) => withFallbackId(d, 'id')),
      universities: universities.map((u) => withFallbackId(u, 'id')),
      journals: journals.map((j) => withFallbackId(j, 'id')),
      staff: staff.map(sanitizeStaff),
      organization: organization || {},
      adminProfile: user,
      activities,
      integrations: {
        database: mongoose.connection.readyState === 1,
        storage: isStorageConfigured(),
        r2: isR2Configured(),
        cloudinary: isStorageConfigured(),
        email: isEmailConfigured()
      }
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
