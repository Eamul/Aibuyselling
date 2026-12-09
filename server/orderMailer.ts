import fs from 'fs';
import path from 'path';
import nodemailer from 'nodemailer';

const ADMIN_EMAIL = 'mdeamulmiah@gmail.com';
const ORDER_CODE_REGEX = /^ORD-[A-Z0-9]{6,12}$/;
const BD_PHONE_REGEX = /^(\+?88)?01[3-9][0-9]{8}$/;
const SENDER_REGEX = /^([0-9]{4}|(\+?88)?01[3-9][0-9]{8})$/;
const TRX_REGEX = /^[A-Za-z0-9\-_]{4,30}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface OrderItemInput {
  productId?: unknown;
  productName: string;
  planLabel: string;
  duration: string;
  priceBdt: number;
  quantity: number;
}

export interface ValidatedOrderNotification {
  orderCode: string;
  customerName: string;
  customerEmail: string;
  whatsappNumber: string;
  paymentMethod: 'bKash' | 'Nagad';
  senderNumber: string;
  trxId: string;
  items: OrderItemInput[];
  totalBdt: number;
}

interface FirebaseAppletConfig {
  projectId: string;
  apiKey: string;
  firestoreDatabaseId: string;
}

const notifiedOrderCache = new Map<string, number>();

function getFirebaseConfig(): FirebaseAppletConfig | null {
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (!fs.existsSync(configPath)) return null;
    const raw = fs.readFileSync(configPath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<FirebaseAppletConfig>;
    if (!parsed.projectId || !parsed.apiKey || !parsed.firestoreDatabaseId) {
      return null;
    }
    return {
      projectId: parsed.projectId,
      apiKey: parsed.apiKey,
      firestoreDatabaseId: parsed.firestoreDatabaseId,
    };
  } catch {
    return null;
  }
}

export function getGmailUser(): string {
  return (process.env.GMAIL_USER || ADMIN_EMAIL).trim();
}

export function getNotifyRecipient(): string {
  return (process.env.ORDER_NOTIFY_TO || getGmailUser() || ADMIN_EMAIL).trim();
}

function getGmailAppPassword(): string {
  return (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '').trim();
}

export function isGmailConfigured(): boolean {
  return getGmailAppPassword().length >= 8;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

export function validateOrderPayload(
  raw: unknown,
): { ok: true; data: ValidatedOrderNotification } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Invalid request body.' };
  }

  const body = raw as Record<string, unknown>;
  const orderCode = typeof body.orderCode === 'string' ? body.orderCode.trim() : '';
  const customerName =
    typeof body.customerName === 'string' ? stripHeaderBreaks(body.customerName) : '';
  const customerEmail =
    typeof body.customerEmail === 'string' ? stripHeaderBreaks(body.customerEmail) : '';
  const whatsappNumber =
    typeof body.whatsappNumber === 'string'
      ? body.whatsappNumber.replace(/\s+/g, '').trim()
      : '';
  const paymentMethod = body.paymentMethod;
  const senderNumber =
    typeof body.senderNumber === 'string'
      ? body.senderNumber.replace(/\s+/g, '').trim()
      : '';
  const trxId = typeof body.trxId === 'string' ? stripHeaderBreaks(body.trxId) : '';
  const totalBdt = typeof body.totalBdt === 'number' ? body.totalBdt : Number(body.totalBdt);

  if (!ORDER_CODE_REGEX.test(orderCode)) {
    return { ok: false, error: 'Invalid orderCode.' };
  }
  if (customerName.length < 2 || customerName.length > 80) {
    return { ok: false, error: 'Invalid customerName.' };
  }
  if (customerEmail.length > 120 || (customerEmail.length > 0 && !EMAIL_REGEX.test(customerEmail))) {
    return { ok: false, error: 'Invalid customerEmail.' };
  }
  if (!BD_PHONE_REGEX.test(whatsappNumber)) {
    return { ok: false, error: 'Invalid whatsappNumber.' };
  }
  if (paymentMethod !== 'bKash' && paymentMethod !== 'Nagad') {
    return { ok: false, error: 'Invalid paymentMethod.' };
  }
  if (!SENDER_REGEX.test(senderNumber)) {
    return { ok: false, error: 'Invalid senderNumber.' };
  }
  if (trxId.length > 30 || (trxId.length > 0 && !TRX_REGEX.test(trxId))) {
    return { ok: false, error: 'Invalid trxId.' };
  }
  if (!Number.isFinite(totalBdt) || totalBdt <= 0 || totalBdt > 500000) {
    return { ok: false, error: 'Invalid totalBdt.' };
  }
  if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 10) {
    return { ok: false, error: 'Invalid items list.' };
  }

  const sanitizedItems: OrderItemInput[] = [];
  for (const rawItem of body.items) {
    if (!rawItem || typeof rawItem !== 'object' || Array.isArray(rawItem)) {
      return { ok: false, error: 'Invalid order item.' };
    }
    const item = rawItem as Record<string, unknown>;
    const productName =
      typeof item.productName === 'string' ? stripHeaderBreaks(item.productName) : '';
    const planLabel =
      typeof item.planLabel === 'string' ? stripHeaderBreaks(item.planLabel) : '';
    const duration =
      typeof item.duration === 'string' ? stripHeaderBreaks(item.duration) : '';
    const priceBdt = Number(item.priceBdt);
    const quantity = Number(item.quantity);

    if (
      productName.length < 1 ||
      productName.length > 100 ||
      planLabel.length < 1 ||
      planLabel.length > 80 ||
      duration.length < 1 ||
      duration.length > 40 ||
      !Number.isFinite(priceBdt) ||
      priceBdt <= 0 ||
      priceBdt > 500000 ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 10
    ) {
      return { ok: false, error: 'Invalid order item fields.' };
    }

    sanitizedItems.push({
      productName,
      planLabel,
      duration,
      priceBdt,
      quantity,
    });
  }

  return {
    ok: true,
    data: {
      orderCode,
      customerName,
      customerEmail,
      whatsappNumber,
      paymentMethod,
      senderNumber,
      trxId,
      items: sanitizedItems,
      totalBdt,
    },
  };
}

async function verifyOrderInFirestore(
  order: ValidatedOrderNotification,
): Promise<boolean> {
  const config = getFirebaseConfig();
  if (!config) return false;

  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    config.projectId,
  )}/databases/${encodeURIComponent(
    config.firestoreDatabaseId,
  )}/documents/orderTracking/${encodeURIComponent(order.orderCode)}`;

  const res = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) return false;

  const docJson = (await res.json()) as {
    fields?: {
      orderCode?: { stringValue?: string };
      paymentMethod?: { stringValue?: string };
      totalBdt?: { integerValue?: string; doubleValue?: number };
    };
  };

  const fields = docJson.fields;
  if (!fields) return false;

  const storedCode = fields.orderCode?.stringValue;
  const storedMethod = fields.paymentMethod?.stringValue;
  const storedTotalRaw =
    fields.totalBdt?.integerValue !== undefined
      ? Number(fields.totalBdt.integerValue)
      : Number(fields.totalBdt?.doubleValue);

  return (
    storedCode === order.orderCode &&
    storedMethod === order.paymentMethod &&
    storedTotalRaw === order.totalBdt
  );
}

function createGmailTransporter() {
  const gmailUser = getGmailUser();
  const appPassword = getGmailAppPassword();
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
      user: gmailUser,
      pass: appPassword,
    },
  });
}

export async function sendOrderEmailNotification(
  rawBody: unknown,
): Promise<{
  status: number;
  body: { ok: boolean; configured?: boolean; duplicate?: boolean; message: string };
}> {
  const validated = validateOrderPayload(rawBody);
  if (!validated.ok) {
    return {
      status: 400,
      body: { ok: false, message: validated.error },
    };
  }

  const order = validated.data;

  if (!isGmailConfigured()) {
    return {
      status: 202,
      body: {
        ok: false,
        configured: false,
        message: 'Gmail SMTP App Password is not configured yet.',
      },
    };
  }

  if (notifiedOrderCache.has(order.orderCode)) {
    return {
      status: 200,
      body: {
        ok: true,
        configured: true,
        duplicate: true,
        message: 'Notification already sent for this order.',
      },
    };
  }

  const verified = await verifyOrderInFirestore(order);
  if (!verified) {
    return {
      status: 403,
      body: {
        ok: false,
        configured: true,
        message: 'Could not verify order in Firestore.',
      },
    };
  }

  const gmailUser = getGmailUser();
  const notifyTo = getNotifyRecipient();
  const appUrl = (process.env.APP_URL || 'https://aibuyselling.com').replace(/\/+$/, '');
  const waDigits = order.whatsappNumber.replace(/[^0-9]/g, '');
  const waNormalized = waDigits.startsWith('88') ? waDigits : `88${waDigits}`;
  const waHref = `https://wa.me/${waNormalized}`;

  const itemLinesText = order.items
    .map(
      (i) =>
        `- ${i.productName} (${i.planLabel}, ${i.duration}) x${i.quantity} = ৳${(
          i.priceBdt * i.quantity
        ).toLocaleString('en-US')}`,
    )
    .join('\n');

  const itemRowsHtml = order.items
    .map(
      (i) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:14px;">
          <strong>${escapeHtml(i.productName)}</strong><br/>
          <span style="color:#64748b;font-size:12px;">${escapeHtml(i.planLabel)} · ${escapeHtml(i.duration)}</span>
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:center;color:#0f172a;font-size:14px;">x${i.quantity}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:right;color:#0f172a;font-weight:700;font-size:14px;">৳${(
          i.priceBdt * i.quantity
        ).toLocaleString('en-US')}</td>
      </tr>`,
    )
    .join('');

  const subject = stripHeaderBreaks(
    `New Order ${order.orderCode} — ৳${order.totalBdt.toLocaleString('en-US')} (${order.paymentMethod}) | AI BuySelling`,
  );

  const textBody = [
    `New Order Received on AI BuySelling!`,
    ``,
    `Order ID: ${order.orderCode}`,
    `Total Amount: ৳${order.totalBdt.toLocaleString('en-US')}`,
    `Payment Method: ${order.paymentMethod}`,
    `Sender Number / Last 4: ${order.senderNumber}`,
    `TrxID: ${order.trxId || 'Optional / Not provided'}`,
    ``,
    `Customer Name: ${order.customerName}`,
    `WhatsApp: ${order.whatsappNumber} (${waHref})`,
    `Email: ${order.customerEmail || 'Not provided'}`,
    ``,
    `Items:`,
    itemLinesText,
    ``,
    `Manage Order: ${appUrl}/admin`,
  ].join('\n');

  const htmlBody = `
  <div style="font-family:Arial,Helvetica,sans-serif;background:#f8fafc;padding:24px;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <div style="background:#0f172a;color:#ffffff;padding:20px 24px;">
        <p style="margin:0;font-size:12px;color:#34d399;font-weight:bold;text-transform:uppercase;letter-spacing:0.06em;">AI BuySelling · New Order Alert</p>
        <h1 style="margin:6px 0 0;font-size:20px;">Order ${escapeHtml(order.orderCode)} — ৳${order.totalBdt.toLocaleString('en-US')}</h1>
      </div>
      <div style="padding:24px;">
        <table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:14px;">
          <tr>
            <td style="padding:6px 0;color:#64748b;width:160px;">Customer Name</td>
            <td style="padding:6px 0;color:#0f172a;font-weight:600;">${escapeHtml(order.customerName)}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#64748b;">WhatsApp Number</td>
            <td style="padding:6px 0;color:#0f172a;font-weight:600;">
              <a href="${escapeHtml(waHref)}" style="color:#059669;text-decoration:none;">${escapeHtml(order.whatsappNumber)} (Chat on WhatsApp)</a>
            </td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#64748b;">Customer Email</td>
            <td style="padding:6px 0;color:#0f172a;">${order.customerEmail ? escapeHtml(order.customerEmail) : '<span style="color:#94a3b8;">Not provided</span>'}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#64748b;">Payment Method</td>
            <td style="padding:6px 0;color:#0f172a;font-weight:600;">${escapeHtml(order.paymentMethod)}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#64748b;">Sender / Last 4 Digits</td>
            <td style="padding:6px 0;color:#0f172a;font-family:monospace;font-weight:600;">${escapeHtml(order.senderNumber)}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#64748b;">Transaction ID (TrxID)</td>
            <td style="padding:6px 0;color:#0f172a;font-family:monospace;font-weight:600;">${order.trxId ? escapeHtml(order.trxId) : '<span style="color:#94a3b8;">Optional / Not provided</span>'}</td>
          </tr>
        </table>

        <table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;">
          <thead>
            <tr style="background:#f1f5f9;">
              <th style="padding:10px 12px;text-align:left;font-size:12px;color:#475569;">Subscription</th>
              <th style="padding:10px 12px;text-align:center;font-size:12px;color:#475569;">Qty</th>
              <th style="padding:10px 12px;text-align:right;font-size:12px;color:#475569;">Price</th>
            </tr>
          </thead>
          <tbody>
            ${itemRowsHtml}
          </tbody>
          <tfoot>
            <tr style="background:#f8fafc;">
              <td colspan="2" style="padding:12px;text-align:right;font-weight:700;color:#0f172a;">Total Paid</td>
              <td style="padding:12px;text-align:right;font-weight:700;font-size:16px;color:#059669;">৳${order.totalBdt.toLocaleString('en-US')}</td>
            </tr>
          </tfoot>
        </table>

        <div style="margin-top:24px;text-align:center;">
          <a href="${escapeHtml(appUrl)}/admin" style="display:inline-block;background:#059669;color:#ffffff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">Open Admin Dashboard</a>
        </div>
      </div>
    </div>
  </div>`;

  const transporter = createGmailTransporter();
  await transporter.sendMail({
    from: `"AI BuySelling Orders" <${gmailUser}>`,
    to: notifyTo,
    replyTo: order.customerEmail || undefined,
    subject,
    text: textBody,
    html: htmlBody,
  });

  if (notifiedOrderCache.size >= 500) {
    const oldestKey = notifiedOrderCache.keys().next().value;
    if (oldestKey) notifiedOrderCache.delete(oldestKey);
  }
  notifiedOrderCache.set(order.orderCode, Date.now());

  return {
    status: 200,
    body: {
      ok: true,
      configured: true,
      message: 'Order notification email sent.',
    },
  };
}

export async function verifyAdminToken(authHeader: string | undefined): Promise<boolean> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) return false;

  const config = getFirebaseConfig();
  if (!config) return false;

  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(config.apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    },
  );
  if (!res.ok) return false;

  const data = (await res.json()) as {
    users?: { email?: string; emailVerified?: boolean }[];
  };
  const account = data.users?.[0];
  return account?.email === ADMIN_EMAIL && account?.emailVerified === true;
}

export async function sendTestNotificationEmail(): Promise<{
  status: number;
  body: { ok: boolean; configured: boolean; message: string };
}> {
  if (!isGmailConfigured()) {
    return {
      status: 400,
      body: {
        ok: false,
        configured: false,
        message: 'GMAIL_APP_PASSWORD secret is not configured yet.',
      },
    };
  }

  const gmailUser = getGmailUser();
  const notifyTo = getNotifyRecipient();
  const transporter = createGmailTransporter();

  await transporter.sendMail({
    from: `"AI BuySelling Alerts" <${gmailUser}>`,
    to: notifyTo,
    subject: 'AI BuySelling — Gmail SMTP Test Notification',
    text: `Your Gmail SMTP order notification system is active! Future customer orders will be delivered immediately to ${notifyTo}.`,
    html: `
      <div style="font-family:Arial,Helvetica,sans-serif;padding:24px;background:#f8fafc;">
        <div style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:24px;">
          <h2 style="margin:0 0 10px;color:#0f172a;">Gmail Order Alerts Active</h2>
          <p style="margin:0;color:#475569;font-size:14px;line-height:1.6;">
            Your AI BuySelling storefront is successfully connected to Gmail SMTP. Every new bKash/Nagad order will trigger an instant email alert to <strong>${escapeHtml(notifyTo)}</strong>.
          </p>
        </div>
      </div>
    `,
  });

  return {
    status: 200,
    body: {
      ok: true,
      configured: true,
      message: `Test email sent successfully to ${notifyTo}.`,
    },
  };
}
