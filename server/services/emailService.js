import nodemailer from 'nodemailer';

const createTransport = () => {
  if (process.env.EMAIL_TRANSPORT === 'json') {
    return nodemailer.createTransport({ jsonTransport: true });
  }

  const host = process.env.SMTP_HOST;
  if (!host) {
    throw new Error('SMTP_HOST is required for password reset emails.');
  }

  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    tls: {
      rejectUnauthorized:
        process.env.SMTP_TLS_REJECT_UNAUTHORIZED !== 'false',
    },
    auth:
      process.env.SMTP_USER && process.env.SMTP_PASS
        ? {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          }
        : undefined,
  });
};

export const sendPasswordResetEmail = async ({ email, resetUrl }) => {
  const from = process.env.MAIL_FROM || 'CareerTrack <no-reply@careertrack.local>';
  const transporter = createTransport();

  await transporter.sendMail({
    from,
    to: email,
    subject: 'CareerTrack password reset',
    text: [
      'You requested a CareerTrack password reset.',
      'Use this link within 15 minutes:',
      resetUrl,
      'If you did not request this, you can ignore this email.',
    ].join('\n'),
    html: `
      <p>You requested a CareerTrack password reset.</p>
      <p><a href="${resetUrl}">Reset your password</a></p>
      <p>This link expires in 15 minutes.</p>
      <p>If you did not request this, you can ignore this email.</p>
    `,
  });
};
