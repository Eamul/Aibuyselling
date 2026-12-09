import {
  isGmailConfigured,
  sendTestNotificationEmail,
  verifyAdminToken,
} from '../server/orderMailer.ts';

interface VercelReq {
  method?: string;
  headers: {
    authorization?: string;
  };
}

interface VercelRes {
  status: (code: number) => {
    json: (payload: unknown) => void;
  };
}

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, message: 'Method not allowed.' });
    return;
  }

  try {
    const authorized = await verifyAdminToken(req.headers.authorization);
    if (!authorized) {
      res.status(401).json({ ok: false, message: 'Admin authorization required.' });
      return;
    }

    const result = await sendTestNotificationEmail();
    res.status(result.status).json(result.body);
  } catch (error) {
    console.error('Test email error:', error);
    res.status(500).json({
      ok: false,
      configured: isGmailConfigured(),
      message: error instanceof Error ? error.message : 'Failed to send test email.',
    });
  }
}
