import { NextResponse } from 'next/server';
import { connectDb } from '@/lib/server/db';
import { Organization } from '@/lib/server/models/Organization';

export async function GET() {
  try {
    await connectDb();
    const org = await Organization.findOne().lean();
    return NextResponse.json({ organization: org || {} });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
