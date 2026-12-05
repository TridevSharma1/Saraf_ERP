import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/server/auth';
import { connectDb } from '@/lib/server/db';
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

export async function GET(request) {
  const { errorResponse } = verifyAuth(request);
  if (errorResponse) return errorResponse;

  try {
    await connectDb();
    const [papers, theses, researchers, categories, departments, universities, journals, organization] =
      await Promise.all([
        ResearchPaper.find().lean(),
        Thesis.find().lean(),
        Researcher.find().lean(),
        Category.find().lean(),
        Department.find().lean(),
        University.find().lean(),
        Journal.find().lean(),
        Organization.findOne().lean()
      ]);

    return NextResponse.json({
      exportedAt: new Date().toISOString(),
      papers,
      theses,
      researchers,
      categories,
      departments,
      universities,
      journals,
      organization
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
