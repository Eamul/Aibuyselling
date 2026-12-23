import {
  ProductRatingSummary,
  ReviewAccountType,
  ReviewRecord,
} from '../types';

const BANGLA_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBanglaNumber(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => BANGLA_DIGITS[Number(digit)] ?? digit);
}

export function formatRatingBn(value: number): string {
  return toBanglaNumber(value.toFixed(1));
}

export const PRODUCT_FEEDBACK_QUESTIONS: Record<string, string> = {
  'chatgpt-plus': 'একাউন্ট ব্যবহার করতে কোনো সমস্যা হয়েছে কি?',
  'capcut-pro': 'প্রো ফিচার ও ভিডিও এক্সপোর্ট কেমন কাজ করছে?',
  'canva-pro': 'প্রিমিয়াম টেমপ্লেট ও ডিজাইন টুল ব্যবহার করতে পারছেন কি?',
  elevenlabs: 'ভয়েস জেনারেশন ও ক্রেডিট নিয়ে আপনার অভিজ্ঞতা কেমন?',
  'google-ai-pro': 'Gemini ও অন্যান্য AI ফিচার কেমন কাজ করছে?',
  descript: 'ভিডিও এডিটিং ও ট্রান্সক্রিপশনের অভিজ্ঞতা কেমন?',
  'vidiq-boost': 'কিওয়ার্ড রিসার্চ ও ইউটিউব SEO-তে কতটা উপকার পেয়েছেন?',
};

export const DEFAULT_FEEDBACK_QUESTION =
  'সাবস্ক্রিপশন ও সার্ভিস ব্যবহার করে আপনার অভিজ্ঞতা কেমন?';

export function getFeedbackQuestionForProduct(productIdOrSlug: string): string {
  const key = productIdOrSlug.toLowerCase();
  if (PRODUCT_FEEDBACK_QUESTIONS[key]) return PRODUCT_FEEDBACK_QUESTIONS[key];
  if (key.includes('chatgpt')) return PRODUCT_FEEDBACK_QUESTIONS['chatgpt-plus'];
  if (key.includes('capcut')) return PRODUCT_FEEDBACK_QUESTIONS['capcut-pro'];
  if (key.includes('canva')) return PRODUCT_FEEDBACK_QUESTIONS['canva-pro'];
  if (key.includes('eleven')) return PRODUCT_FEEDBACK_QUESTIONS.elevenlabs;
  if (key.includes('google-ai')) return PRODUCT_FEEDBACK_QUESTIONS['google-ai-pro'];
  if (key.includes('descript')) return PRODUCT_FEEDBACK_QUESTIONS.descript;
  if (key.includes('vidiq')) return PRODUCT_FEEDBACK_QUESTIONS['vidiq-boost'];
  return DEFAULT_FEEDBACK_QUESTION;
}

export function deriveAccountType(planLabel: string): ReviewAccountType {
  const lower = planLabel.toLowerCase();
  if (lower.includes('shared') || lower.includes('শেয়ার')) return 'Shared';
  if (
    lower.includes('personal') ||
    lower.includes('private') ||
    lower.includes('dedicated') ||
    lower.includes('own mail') ||
    lower.includes('own email') ||
    lower.includes('individual') ||
    lower.includes('পার্সোনাল') ||
    lower.includes('প্রাইভেট')
  ) {
    return 'Personal';
  }
  return 'General';
}

export function isValidSafeHttpsUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.length > 500) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function toMillis(timestamp: unknown): number {
  if (!timestamp) return Date.now();
  if (typeof timestamp === 'number') return timestamp;
  if (timestamp instanceof Date) return timestamp.getTime();
  if (
    typeof timestamp === 'object' &&
    timestamp !== null &&
    'toMillis' in timestamp &&
    typeof (timestamp as { toMillis: () => number }).toMillis === 'function'
  ) {
    return (timestamp as { toMillis: () => number }).toMillis();
  }
  if (
    typeof timestamp === 'object' &&
    timestamp !== null &&
    'seconds' in timestamp &&
    typeof (timestamp as { seconds: number }).seconds === 'number'
  ) {
    return (timestamp as { seconds: number }).seconds * 1000;
  }
  return Date.now();
}

const BANGLA_MONTHS = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
];

function getDhakaDayKey(ms: number): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(ms));
}

export function formatBangladeshReviewDate(timestamp: unknown): string {
  const ms = toMillis(timestamp);
  const nowMs = Date.now();
  const todayKey = getDhakaDayKey(nowMs);
  const targetKey = getDhakaDayKey(ms);

  if (todayKey === targetKey) {
    return 'আজ';
  }

  const yesterdayKey = getDhakaDayKey(nowMs - 24 * 60 * 60 * 1000);
  if (targetKey === yesterdayKey) {
    return 'গতকাল';
  }

  const diffDays = Math.floor((nowMs - ms) / (24 * 60 * 60 * 1000));
  if (diffDays >= 2 && diffDays < 7) {
    return `${toBanglaNumber(diffDays)} দিন আগে`;
  }
  if (diffDays >= 7 && diffDays < 28) {
    const weeks = Math.floor(diffDays / 7);
    return `${toBanglaNumber(weeks)} সপ্তাহ আগে`;
  }

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Dhaka',
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
  }).formatToParts(new Date(ms));

  const day = parts.find((p) => p.type === 'day')?.value || '1';
  const monthIdx = Math.max(
    0,
    Math.min(11, Number(parts.find((p) => p.type === 'month')?.value || '1') - 1),
  );
  const year = parts.find((p) => p.type === 'year')?.value || '2026';

  return `${toBanglaNumber(day)} ${BANGLA_MONTHS[monthIdx]} ${toBanglaNumber(year)}`;
}

export function computeRatingSummary(
  reviews: ReviewRecord[],
): ProductRatingSummary {
  const distribution: Record<1 | 2 | 3 | 4 | 5, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  if (reviews.length === 0) {
    return { average: 0, count: 0, verifiedCount: 0, distribution };
  }

  let total = 0;
  let verifiedCount = 0;

  for (const rev of reviews) {
    const star = Math.max(1, Math.min(5, Math.round(rev.rating))) as
      | 1
      | 2
      | 3
      | 4
      | 5;
    distribution[star] += 1;
    total += star;
    if (rev.isVerified) {
      verifiedCount += 1;
    }
  }

  return {
    average: Number((total / reviews.length).toFixed(1)),
    count: reviews.length,
    verifiedCount,
    distribution,
  };
}

export function getRatingLabelBn(rating: number): string {
  switch (rating) {
    case 5:
      return 'অসাধারণ! খুব ভালো লেগেছে';
    case 4:
      return 'ভালো সার্ভিস ছিল';
    case 3:
      return 'মোটামুটি ভালো';
    case 2:
      return 'আরও ভালো হতে পারত';
    case 1:
      return 'সন্তুষ্ট হইনি';
    default:
      return 'স্টার সিলেক্ট করুন';
  }
}

export function buildWhatsappReviewMessage(reviewLink: string): string {
  return `আসসালামু আলাইকুম ভাইয়া 😊

AI BuySelling থেকে সাবস্ক্রিপশন নেওয়ার জন্য ধন্যবাদ।

আমাদের সার্ভিস এবং প্রোডাক্ট ব্যবহার করে আপনার অভিজ্ঞতা কেমন হলো?

মাত্র ৩০ সেকেন্ড সময় নিয়ে আপনার সৎ মতামত জানালে অনেক উপকার হবে। ❤️

রিভিউ দিন 👇
${reviewLink}

ধন্যবাদান্তে,
AI BuySelling Team`;
}

export function normalizeBdWhatsappDigits(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, '');
  if (!digits) return '';
  return digits.startsWith('88') ? digits : `88${digits}`;
}

export function generateSecureId(prefix: string, length = 24): string {
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += chars[bytes[i] % chars.length];
  }
  return `${prefix}${out}`;
}

const VOTER_KEY_STORAGE = 'aibuyselling_voter_key_v1';
const VOTED_REVIEWS_STORAGE = 'aibuyselling_voted_reviews_v1';

export function getOrCreateVoterKey(): string {
  try {
    const existing = localStorage.getItem(VOTER_KEY_STORAGE);
    if (existing && /^[a-zA-Z0-9_-]{12,64}$/.test(existing)) {
      return existing;
    }
    const created = generateSecureId('vk_', 22);
    localStorage.setItem(VOTER_KEY_STORAGE, created);
    return created;
  } catch {
    return generateSecureId('vk_', 22);
  }
}

export function getLocalVotedReviewIds(): Set<string> {
  try {
    const raw = localStorage.getItem(VOTED_REVIEWS_STORAGE);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? new Set(parsed.filter((x): x is string => typeof x === 'string'))
      : new Set();
  } catch {
    return new Set();
  }
}

export function markLocalReviewVoted(reviewId: string): void {
  try {
    const set = getLocalVotedReviewIds();
    set.add(reviewId);
    localStorage.setItem(VOTED_REVIEWS_STORAGE, JSON.stringify([...set]));
  } catch {
    // Ignore storage quota errors
  }
}

export function getAvatarColorClass(name: string): string {
  const palette = [
    'bg-emerald-100 text-emerald-800',
    'bg-sky-100 text-sky-800',
    'bg-amber-100 text-amber-800',
    'bg-indigo-100 text-indigo-800',
    'bg-rose-100 text-rose-800',
    'bg-teal-100 text-teal-800',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) % palette.length;
  }
  return palette[Math.abs(hash) % palette.length];
}
