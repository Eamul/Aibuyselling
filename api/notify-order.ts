import { sendOrderEmailNotification } from '../server/orderMailer.ts';

interface VercelReq {
  method?: string;
  body?: unknown;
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
    const result = await sendOrderEmailNotification(req.body);
    res.status(result.status).json(result.body);
  } catch (error) {
    console.error('Order email error:', error);
    res.status(500).json({
      ok: false,
      message: 'Failed to send order notification email.',
    });
  }
}
