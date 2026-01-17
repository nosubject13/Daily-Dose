import { Resend } from 'resend';

let connectionSettings: any;

async function getCredentials() {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=resend',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  if (!connectionSettings || (!connectionSettings.settings.api_key)) {
    throw new Error('Resend not connected');
  }
  return {
    apiKey: connectionSettings.settings.api_key, 
    fromEmail: connectionSettings.settings.from_email
  };
}

export async function sendPasswordResetEmail(toEmail: string, resetLink: string) {
  const { apiKey, fromEmail } = await getCredentials();
  const resend = new Resend(apiKey);

  const { data, error } = await resend.emails.send({
    from: fromEmail || 'Tenth Step Tracker <noreply@resend.dev>',
    to: [toEmail],
    subject: 'Reset Your Password - Tenth Step Tracker',
    html: `
      <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #0d9488; margin-bottom: 24px;">Reset Your Password</h1>
        <p style="color: #374151; font-size: 16px; line-height: 1.6;">
          You requested to reset your password for your Tenth Step Tracker account.
        </p>
        <p style="color: #374151; font-size: 16px; line-height: 1.6;">
          Click the button below to create a new password:
        </p>
        <div style="text-align: center; margin: 32px 0;">
          <a href="${resetLink}" 
             style="background-color: #0d9488; color: white; padding: 12px 32px; 
                    text-decoration: none; border-radius: 8px; font-weight: 500;
                    display: inline-block;">
            Reset Password
          </a>
        </div>
        <p style="color: #6b7280; font-size: 14px;">
          This link will expire in 1 hour. If you didn't request this, you can safely ignore this email.
        </p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
        <p style="color: #9ca3af; font-size: 12px;">
          Tenth Step Tracker - Your Daily Recovery Companion
        </p>
      </div>
    `,
  });

  if (error) {
    console.error('Error sending email:', error);
    throw new Error('Failed to send password reset email');
  }

  return data;
}
