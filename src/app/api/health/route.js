import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: 'saraf-erp-nextjs-api',
    timestamp: new Date().toISOString()
  });
}
