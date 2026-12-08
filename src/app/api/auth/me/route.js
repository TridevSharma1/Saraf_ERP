import { NextResponse } from 'next/server';
import { authorizeRequest } from '@/lib/server/auth';

export async function GET(request) {
  const { user, errorResponse } = await authorizeRequest(request);
  if (errorResponse) return errorResponse;
  return NextResponse.json({ admin: user });
}
