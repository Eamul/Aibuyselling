import { Product, StoreSettings } from '../types';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  bkashNumber: '01405656871',
  nagadNumber: '01405656871',
  whatsappNumber: '01405656871',
  announcementText:
    'Fast WhatsApp delivery (5–15 min) · Pay in BDT via bKash & Nagad: 01405656871',
  supportHours: '9:00 AM – 11:30 PM BST (Daily)',
};

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'chatgpt-plus',
    name: 'ChatGPT Plus',
    slug: 'chatgpt-plus',
    category: 'AI Assistants',
    tagline: 'GPT-4o, voice mode, file analysis & image generation in BDT.',
    description:
      'Get full ChatGPT Plus access in Bangladesh without needing an international dual-currency card. Unlock GPT-4o, advanced data & PDF analysis, DALL-E image generation, web browsing, and custom GPT workflows for freelancing, coding, academic research, and content writing. Choose between an affordable Shared slot or a dedicated Personal account delivered directly to your WhatsApp.',
    seoKeywords:
      'ChatGPT Plus price in Bangladesh, ChatGPT Plus bKash, buy ChatGPT Plus BD, AI BuySelling ChatGPT',
    imageUrl: '/src/assets/images/product_chatgpt_plus_1796726087971.jpg',
    deliveryTime: '5–15 min delivery',
    warrantyNote: 'Full 30-day replacement guarantee on login issues.',
    inStock: true,
    sortOrder: 1,
    features: [
      'Full GPT-4o & latest reasoning model access',
      'Upload PDFs, spreadsheets, and images for instant analysis',
      'Fast priority response speeds during peak hours',
      'Includes DALL-E image generation and Custom GPTs',
    ],
    plans: [
      {
        id: 'chatgpt-shared',
        label: 'Shared Account',
        duration: '1 Month',
        priceBdt: 280,
        note: 'Managed slot with strict login limits & full warranty',
      },
      {
        id: 'chatgpt-personal',
        label: 'Personal Account',
        duration: '1 Month',
        priceBdt: 2200,
        note: 'Private dedicated account for solo heavy usage',
      },
    ],
  },
  {
    id: 'capcut-pro',
    name: 'CapCut Pro',
    slug: 'capcut-pro',
    category: 'Video & Editing',
    tagline: 'Watermark-free 4K export, AI captions & Pro effects for creators.',
    description:
      'Upgrade your Reels, Shorts, and YouTube editing workflow with CapCut Pro in Bangladesh. Export crisp 4K 60fps videos without watermarks while unlocking Pro-only transitions, auto-captions, AI background removal, voice isolation, and premium LUTs across Windows, Mac, Android, and iOS. Pay effortlessly via bKash or Nagad.',
    seoKeywords:
      'CapCut Pro price in Bangladesh, CapCut Pro bKash, buy CapCut Pro BD, CapCut Pro shared personal',
    imageUrl: '/src/assets/images/product_capcut_pro_1796726086996.jpg',
    deliveryTime: '5–15 min delivery',
    warrantyNote: '100% Pro unlock guaranteed for the entire billing month.',
    inStock: true,
    sortOrder: 2,
    features: [
      '4K 60fps watermark-free exports on PC and mobile',
      'All Pro effects, animations, transitions & templates unlocked',
      'One-click AI auto-captions, noise reduction & cutout',
      'Sync projects smoothly across desktop and smartphone',
    ],
    plans: [
      {
        id: 'capcut-shared',
        label: 'Shared Account',
        duration: '1 Month',
        priceBdt: 300,
        note: 'Single-device access with full Pro feature unlock',
      },
      {
        id: 'capcut-personal',
        label: 'Personal Account',
        duration: '1 Month',
        priceBdt: 600,
        note: 'Private account for multi-device creator workflows',
      },
    ],
  },
  {
    id: 'descript',
    name: 'Descript',
    slug: 'descript',
    category: 'Video & Editing',
    tagline: 'Edit podcasts and talking-head videos as easily as a document.',
    description:
      'Built for YouTubers, podcasters, and course creators in Bangladesh—Descript transcribes your recordings automatically so you can cut video clips simply by editing text. Includes Studio Sound to make any mic sound like a broadcast studio, automatic filler-word removal ("um", "uh"), and AI Eye Contact correction.',
    seoKeywords:
      'Descript subscription Bangladesh, Descript Pro price BD, buy Descript via bKash, podcast video editor BD',
    imageUrl: '/src/assets/images/product_descript_studio_1796726089213.jpg',
    deliveryTime: '10–20 min delivery',
    warrantyNote: 'Verified monthly Creator/Pro workspace access with full support.',
    inStock: true,
    sortOrder: 3,
    features: [
      'Edit video & audio directly from AI-generated transcripts',
      'Studio Sound AI echo and background noise removal',
      'One-click filler word and silence trimming',
      'AI Eye Contact and green-screen background replacement',
    ],
    plans: [
      {
        id: 'descript-monthly',
        label: 'Pro / Creator Plan',
        duration: '1 Month',
        priceBdt: 1700,
        note: 'Full monthly workspace for video & podcast production',
      },
    ],
  },
  {
    id: 'elevenlabs',
    name: 'ElevenLabs',
    slug: 'elevenlabs',
    category: 'Voice & Audio',
    tagline: '131,000 monthly credits for realistic AI voiceovers & dubbing.',
    description:
      'Produce studio-grade, lifelike AI narration for faceless YouTube channels, documentaries, ads, and audiobooks using ElevenLabs. This monthly plan includes 131,000 character credits, instant voice cloning, emotion control, and multilingual dubbing across 29+ languages—payable in BDT via bKash or Nagad.',
    seoKeywords:
      'ElevenLabs price in Bangladesh, ElevenLabs 131k credits bKash, AI voiceover subscription BD',
    imageUrl: '/src/assets/images/product_elevenlabs_voice_1796726088529.jpg',
    deliveryTime: '10–20 min delivery',
    warrantyNote: 'Full 131k credit balance verified before WhatsApp delivery.',
    inStock: true,
    sortOrder: 4,
    features: [
      '131,000 monthly character credits (~2+ hours of audio)',
      'Instant & professional AI voice cloning capabilities',
      '29+ languages with natural pacing and emotion control',
      'Commercial usage rights for YouTube, Reels & client work',
    ],
    plans: [
      {
        id: 'elevenlabs-131k',
        label: '131k Credits Plan',
        duration: '1 Month',
        priceBdt: 1600,
        note: 'Includes 131,000 monthly voice generation credits',
      },
    ],
  },
];

export const STORE_FAQS = [
  {
    q: 'How do I pay for a subscription from Bangladesh?',
    a: 'Select your preferred product and plan, open your Cart, and send the exact BDT total via bKash or Nagad (Send Money) to 01405656871. Enter your WhatsApp number, sender number, and TrxID to place your order.',
  },
  {
    q: 'How fast will I receive my account credentials?',
    a: 'During active support hours (9:00 AM – 11:30 PM BST), orders are verified and delivered to your WhatsApp within 5 to 15 minutes. You can also track live progress anytime using your Order ID.',
  },
  {
    q: 'What is the difference between Shared and Personal plans?',
    a: 'Shared accounts are budget-friendly slots managed with strict login limits and full replacement warranty. Personal plans provide private, dedicated access solely for you.',
  },
  {
    q: 'What happens if I face a login or subscription issue?',
    a: 'Every active subscription is covered by our full-term replacement warranty. Message us on WhatsApp with your Order ID and our team will resolve or replace access promptly.',
  },
];
