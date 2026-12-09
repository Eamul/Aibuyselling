import { getNotifyRecipient, isGmailConfigured } from '../server/orderMailer.ts';

interface VercelReq {
  method?: string;
}

interface VercelRes {
  status: (code: number) => {
    json: (payload: unknown) => void;
  };
}

export default function handler(req: VercelReq, res: VercelRes) {
  if (req.method !== 'GET') {
    res.status(405).json({ ok: false, message: 'Method not allowed.' });
    return;
  }

  res.status(200).json({
    configured: isGmailConfigured(),
    recipient: getNotifyRecipient(),
  });
}
