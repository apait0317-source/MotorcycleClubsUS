import { validateContact, formatContactEmail } from '@/lib/contact';
import { sendEmail, EmailConfigError, EmailDeliveryError } from '@/lib/email';

export const runtime = 'nodejs';

/**
 * Receives the contact form and the club submission form. Validates, drops
 * honeypot hits silently, and forwards the message to CONTACT_TO_EMAIL through
 * Resend. Nothing is stored.
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    console.info('Contact form', 'invalid');
    return Response.json({ error: 'Invalid request' }, { status: 400 });
  }

  const result = validateContact(body);
  // Use fixed outcomes only. Never pass inputs or provider responses to logs.
  if (result.ok === 'honeypot') {
    console.info('Contact form', 'honeypot');
    return Response.json({ success: true });
  }
  if (result.ok === false) {
    console.info('Contact form', 'invalid');
    return Response.json({ error: result.error }, { status: 400 });
  }

  try {
    const { subject, text } = formatContactEmail(result.data);
    await sendEmail({ subject, text, replyTo: result.data.email });
    console.info('Contact form', 'provider-accepted');
    return Response.json({ success: true });
  } catch (error) {
    if (error instanceof EmailConfigError) {
      // The message names the missing variable only ("X is not set"), never a value.
      console.error(`Contact form is not configured: ${error.message}`);
      return Response.json({ error: 'Contact form is not configured' }, { status: 503 });
    }
    if (error instanceof EmailDeliveryError) {
      console.error('Contact form delivery failed', error.status, error.reason);
    } else {
      console.error('Contact form delivery failed', 'unacknowledged');
    }
    return Response.json({ error: 'Failed to send message' }, { status: 500 });
  }
}
