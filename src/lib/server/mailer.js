import nodemailer from 'nodemailer';
import { getServerConfig } from './config';

let transporter = null;

export function isEmailConfigured() {
  const { email } = getServerConfig();
  return Boolean(email.host && email.user && email.pass);
}

function getTransporter() {
  if (transporter) return transporter;
  if (!isEmailConfigured()) return null;

  const { email } = getServerConfig();
  transporter = nodemailer.createTransport({
    host: email.host,
    port: email.port,
    secure: email.port === 465,
    requireTLS: email.useTls,
    auth: {
      user: email.user,
      pass: email.pass
    }
  });
  return transporter;
}

export async function sendMail({ to, subject, text, html }) {
  const client = getTransporter();
  if (!client || !to) {
    return { sent: false, reason: 'Email transport not configured or recipient missing' };
  }

  const { email } = getServerConfig();
  try {
    const info = await client.sendMail({
      from: email.from || email.user,
      to,
      subject,
      text,
      html
    });
    return { sent: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email send error:', error.message);
    return { sent: false, reason: error.message };
  }
}
