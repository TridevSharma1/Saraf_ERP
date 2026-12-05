import { NextResponse } from 'next/server';
import { logActivity } from '@/lib/server/activityLogger';
import { verifyAuth } from '@/lib/server/auth';
import { connectDb } from '@/lib/server/db';
import { sendMail } from '@/lib/server/mailer';

export async function POST(request) {
  const { admin, errorResponse } = verifyAuth(request);
  if (errorResponse) return errorResponse;

  try {
    await connectDb();
    const body = await request.json();
    const to = body.to || admin.email;
    const result = await sendMail({
      to,
      subject: 'Saraf Academy Research ERP — Email Configuration Verified',
      text: `Hello,\n\nThis is a verification email from Saraf Academy Research ERP confirming your SMTP settings are working properly.\n\nSent at: ${new Date().toISOString()}`
    });

    if (!result.sent) {
      return NextResponse.json(
        { error: result.reason || 'Failed to send test email.' },
        { status: 400 }
      );
    }

    await logActivity(`Sent test email to ${to}`, admin.name, 'update');
    return NextResponse.json({ ok: true, message: `Test email sent to ${to}` });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
