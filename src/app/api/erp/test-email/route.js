import { NextResponse } from 'next/server';
import { logActivity } from '@/lib/server/activityLogger';
import { authorizeRequest } from '@/lib/server/auth';
import { sendMail } from '@/lib/server/mailer';

export async function POST(request) {
  const { user, errorResponse } = await authorizeRequest(request, {
    permissions: ['settings']
  });
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const to = body.to || user.email;
    const result = await sendMail({
      to,
      subject: 'Saraf Academy Research ERP — Email Configuration Verified',
      text: `Hello,\n\nThis is a verification email from Saraf Academy Research ERP confirming your email settings are working properly.\n\nSent at: ${new Date().toISOString()}`
    });

    if (!result.sent) {
      return NextResponse.json(
        { error: result.reason || 'Failed to send test email.' },
        { status: 400 }
      );
    }

    await logActivity(`Sent test email to ${to}`, user, 'update', {
      section: 'settings',
      targetId: 'email',
      targetTitle: to
    });
    return NextResponse.json({ ok: true, message: `Test email sent to ${to}` });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
