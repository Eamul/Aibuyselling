import { Product, StoreSettings } from '../types';

export const STANDARD_DELIVERY_SUMMARY =
  '⚡ Fast Delivery: 5–15 Min | 🕐 Delays: Up to 1 Hr';

export const STANDARD_DELIVERY_LINES = [
  '⚡ Fast Delivery: 5–15 Minutes',
  '🕐 Delays: Up to 1 Hour',
  '🛠️ Technical Issues: Resolved Within 24 Hours',
] as const;

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  bkashNumber: '01405656871',
  nagadNumber: '01405656871',
  whatsappNumber: '01985481363',
  announcementText:
    'bKash ও Nagad: 01405656871 · WhatsApp সাপোর্ট: 01985481363',
  supportHours: 'সকাল ৯:০০ – রাত ১১:৩০ (প্রতিদিন)',
};

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'chatgpt-plus',
    name: 'ChatGPT Plus',
    slug: 'chatgpt-plus',
    brandName: 'OpenAI',
    category: 'AI Assistants',
    tagline:
      'GPT-4o, ভয়েস মোড, PDF অ্যানালাইসিস ও ইমেজ জেনারেশন—সবকিছু এখন টাকায় (BDT)।',
    description:
      'কোনো আন্তর্জাতিক ডুয়েল-কারেন্সি কার্ড ছাড়াই বাংলাদেশে বসে ChatGPT Plus সাবস্ক্রিপশন কিনুন bKash বা Nagad-এ। GPT-4o, GPT 6.3 Astra, ফাইল ও PDF অ্যানালাইসিস, DALL-E ইমেজ জেনারেশন এবং রিজনিং মডেলের প্রিমিয়াম অ্যাক্সেস পাচ্ছেন Shared Account, Dedicated Personal Account অথবা আপনার নিজের ইমেইলে অ্যাক্টিভেটেড Personal (GPT 6.3 Astra) প্ল্যানে।',
    seoKeywords:
      'chatgpt plus subscriptions price in bd, chatgpt plus own mail bangladesh, gpt 6.3 astra chatgpt plus bd, buy chatgpt plus bkash, chatgpt plus shared account bd',
    seoH1: 'ChatGPT Plus Subscription in Bangladesh',
    seoTitle:
      'ChatGPT Plus Subscriptions Price in BD (৳280–৳2,450) | AI BuySelling',
    seoDescription:
      'Buy ChatGPT Plus in Bangladesh via bKash or Nagad. Shared (৳280), Dedicated Personal (৳2,200), or Own-Mail Personal with GPT 6.3 Astra (৳2,450, pay after trying, instant delivery).',
    productTags: [
      'chatgpt plus subscriptions price in bd',
      'chatgpt plus price in bangladesh',
      'chatgpt plus on own mail bd',
      'gpt 6.3 astra bangladesh',
      'buy chatgpt plus via bkash',
      'chatgpt plus shared account price bd',
    ],
    imageUrl: '/assets/aistudio/ChatGPT_Plus_Premium_Access_Banner_a6938a38.png',
    deliveryTime: STANDARD_DELIVERY_SUMMARY,
    warrantyNote: 'অর্ডার করার আগে বিস্তারিত পড়ে নিন। পারচেজের পর কোনো রিটার্ন বা রিফান্ড নেই।',
    inStock: true,
    sortOrder: 1,
    features: [
      'লেটেস্ট GPT-4o ও প্রিমিয়াম AI রিজনিং মডেলের ফুল অ্যাক্সেস',
      'Own-Mail Personal প্ল্যানে GPT 6.3 Astra ও আগে ব্যবহার করে পেমেন্টের সুবিধা',
      'PDF, Excel, কোড ও ইমেজ আপলোড করে দ্রুত অ্যানালাইসিস',
      'DALL-E ইমেজ জেনারেশন, ওয়েব ব্রাউজিং ও Custom GPTs সুবিধা',
    ],
    plans: [
      {
        id: 'chatgpt-shared',
        label: 'Shared Account',
        duration: '1 Month',
        priceBdt: 280,
        note: 'Shared Account · 1 Month Validity · Fast Delivery: 5–15 Min',
      },
      {
        id: 'chatgpt-personal',
        label: 'Dedicated Personal Account',
        duration: '1 Month',
        priceBdt: 2200,
        note: 'Dedicated Personal Account · 1 Month Validity · Fast Delivery: 5–15 Min',
      },
      {
        id: 'chatgpt-personal-own-mail',
        label: 'Personal (Own Mail · GPT 6.3 Astra)',
        duration: '1 Month',
        priceBdt: 2450,
        note: 'On Your Own Mail · GPT 6.3 Astra · আগে ব্যবহার করে দেখে পেমেন্ট · Instant Delivery',
      },
    ],
    accountSpecs: [
      {
        title: '1. Shared Account',
        accountType: 'Shared Account',
        subscription: 'ChatGPT Plus',
        validity: '1 Month',
        features: 'Access to premium AI models and features.',
        deliveryTime: '⚡ Fast Delivery: 5–15 Min (Delays up to 1 Hr)',
      },
      {
        title: '2. Dedicated Personal Account',
        accountType: 'Dedicated Personal Account',
        subscription: 'ChatGPT Plus',
        validity: '1 Month',
        features: 'Access to premium AI models and features.',
        deliveryTime: '⚡ Fast Delivery: 5–15 Min (Delays up to 1 Hr)',
      },
      {
        title: '3. Personal (Own Mail · GPT 6.3 Astra)',
        rows: [
          { label: 'Account Type', value: 'Personal ChatGPT Plus' },
          { label: 'Activation', value: 'On Your Own Mail', highlight: true },
          { label: 'AI Model', value: 'GPT 6.3 Astra' },
          { label: 'Validity', value: '1 Month' },
          {
            label: 'Payment Policy',
            value: 'আগে ব্যবহার করে দেখবেন, তারপর টাকা দিবেন',
            highlight: true,
          },
          { label: 'Price', value: '৳2,450' },
          { label: 'Delivery Time', value: 'Instant Delivery', highlight: true },
        ],
      },
    ],
    importantNotices: [
      'Shared accounts are used by multiple users.',
      'Personal accounts are dedicated to one customer.',
      'Personal (Own Mail · GPT 6.3 Astra · ৳2,450) activates on your own email with Instant Delivery — আগে ব্যবহার করে দেখবেন, তারপর টাকা দিবেন।',
      'No returns or refunds are accepted after purchase.',
      'Please read the product details carefully before ordering.',
    ],
    longDescription: [
      {
        heading: 'ChatGPT Plus Subscriptions Price in BD — বাংলাদেশে সহজ সমাধান',
        body: 'বাংলাদেশে ফ্রিল্যান্সিং, সফটওয়্যার ডেভেলপমেন্ট, ডিজিটাল মার্কেটিং, কনটেন্ট রাইটিং এবং একাডেমিক রিসার্চের জন্য ChatGPT Plus এখন সবচেয়ে প্রয়োজনীয় AI টুল। আন্তর্জাতিক ডলার কার্ড না থাকায় অনেকেই সরাসরি সাবস্ক্রিপশন নিতে পারেন না। AI BuySelling-এ আপনি মাত্র ৳২৮০ টাকায় Shared Account, ৳২,২০০ টাকায় Dedicated Personal Account অথবা ৳২,৪৫০ টাকায় নিজের ইমেইলে অ্যাক্টিভেটেড Personal (GPT 6.3 Astra) প্ল্যান নিতে পারবেন সম্পূর্ণ বাংলাদেশি টাকায় (bKash ও Nagad-এর মাধ্যমে)।',
      },
      {
        heading: 'তিনটি প্ল্যানের মধ্যে কোনটি আপনার জন্য সেরা?',
        body: 'বাজেট-ফ্রেন্ডলি খরচে প্রিমিয়াম AI মডেল ও রিসার্চ ফিচার ব্যবহার করতে চাইলে Shared Account (৳২৮০) বেছে নিতে পারেন। আলাদা প্রাইভেট অ্যাকাউন্ট চাইলে Dedicated Personal Account (৳২,২০০) ভালো অপশন। আর যদি নিজের ইমেইলেই অ্যাক্টিভেশন, GPT 6.3 Astra মডেল ব্যবহারের সুবিধা, ইনস্ট্যান্ট ডেলিভারি এবং আগে ব্যবহার করে দেখে পরে পেমেন্ট করার নিশ্চয়তা চান—তাহলে Personal (Own Mail · GPT 6.3 Astra · ৳২,৪৫০) আপনার জন্য সেরা পছন্দ।',
      },
      {
        heading: 'কেন AI BuySelling থেকে ChatGPT Plus নেবেন?',
        body: 'আমাদের অর্ডার প্রসেস সম্পূর্ণ সহজ ও স্বচ্ছ। Own-Mail GPT 6.3 Astra প্ল্যানে আপনি আগে ব্যবহার করে নিশ্চিত হয়ে তারপর টাকা পরিশোধ করতে পারবেন। আর অন্য প্ল্যানগুলোতে bKash বা Nagad Send Money করে আপনার WhatsApp নম্বর ও পেমেন্ট নম্বর (পূর্ণ নম্বর অথবা শেষ ৪ ডিজিট; TrxID ঐচ্ছিক) দিয়ে অর্ডার কনফার্ম করলেই দ্রুত ডেলিভারি দেওয়া হয়, এবং যেকোনো টেকনিক্যাল সমস্যা ২৪ ঘণ্টার মধ্যে সমাধান করা হয়।',
      },
    ],
    faqs: [
      {
        q: 'ChatGPT Plus subscription price in Bangladesh কতো?',
        a: 'AI BuySelling-এ ১ মাসের ChatGPT Plus Shared Account-এর দাম ৳২৮০, Dedicated Personal Account-এর দাম ৳২,২০০ এবং Personal (Own Mail · GPT 6.3 Astra) প্ল্যানের দাম ৳২,৪৫০। কোনো লুকানো চার্জ বা ডলার কার্ডের প্রয়োজন নেই।',
      },
      {
        q: 'Personal (Own Mail · GPT 6.3 Astra) প্ল্যানটির বিশেষ সুবিধা কী?',
        a: 'এই প্ল্যানটি সরাসরি আপনার নিজের ইমেইলে অ্যাক্টিভেট করে দেওয়া হয়, এতে GPT 6.3 Astra ব্যবহার করতে পারবেন, ডেলিভারি পাবেন ইনস্ট্যান্ট এবং সবচেয়ে বড় সুবিধা হলো—আপনি আগে ব্যবহার করে দেখবেন, তারপর ৳২,৪৫০ টাকা দিবেন।',
      },
      {
        q: 'Shared Account এবং Dedicated Personal Account-এর মধ্যে মূল পার্থক্য কী?',
        a: 'Shared Account একাধিক কাস্টমার শেয়ার করে ব্যবহার করেন, তাই এর দাম অনেক কম। অন্যদিকে Dedicated Personal Account এবং Own-Mail Personal অ্যাকাউন্ট শুধুমাত্র একজন কাস্টমারের জন্যই নির্ধারিত থাকে, ফলে আপনার চ্যাট ও প্রাইভেসি সম্পূর্ণ আলাদা থাকে।',
      },
      {
        q: 'অর্ডার করার পর কত সময়ের মধ্যে ডেলিভারি পাবো?',
        a: 'Personal (Own Mail · GPT 6.3 Astra) প্ল্যানে Instant Delivery দেওয়া হয়। অন্যান্য প্ল্যানে সাধারণত ৫–১৫ মিনিটের মধ্যে (দেরি হলে সর্বোচ্চ ১ ঘণ্টা) WhatsApp-এ ডেলিভারি দেওয়া হয়। কোনো টেকনিক্যাল সমস্যা দেখা দিলে ২৪ ঘণ্টার মধ্যে সমাধান করা হয়।',
      },
      {
        q: 'পেমেন্ট করার পর কি রিটার্ন বা রিফান্ড পাওয়া যাবে?',
        a: 'না, ডিজিটাল সাবস্ক্রিপশন প্রোডাক্ট হওয়ায় একবার পারচেজ ও ডেলিভারি সম্পন্ন হলে কোনো রিটার্ন বা রিফান্ড গ্রহণ করা হয় না। তাই অর্ডার করার আগে অনুগ্রহ করে সব প্ল্যানের বিস্তারিত ও Important Notice ভালোভাবে পড়ে নিন।',
      },
      {
        q: 'bKash বা Nagad-এ অর্ডার করতে কি TrxID দেওয়া বাধ্যতামূলক?',
        a: 'না, আমাদের চেকআউট ফর্মে TrxID সম্পূর্ণ ঐচ্ছিক (Optional)। আপনি যে bKash বা Nagad নম্বর থেকে টাকা পাঠিয়েছেন তার পূর্ণ নম্বর অথবা শেষ ৪ ডিজিট দিলেই অর্ডার সাবমিট করতে পারবেন।',
      },
      {
        q: 'Shared Account ব্যবহার করলে কি সব প্রিমিয়াম AI ফিচার পাবো?',
        a: 'হ্যাঁ, Shared এবং Dedicated Personal দুই অ্যাকাউন্টেই আপনি ChatGPT Plus-এর প্রিমিয়াম AI মডেল, ফাইল ও ইমেজ অ্যানালাইসিস এবং উন্নত ফিচারসমূহ ব্যবহার করতে পারবেন।',
      },
    ],
  },
  {
    id: 'capcut-pro',
    name: 'CapCut Pro',
    slug: 'capcut-pro',
    brandName: 'CapCut',
    category: 'Video & Editing',
    tagline:
      'Watermark ছাড়া HD/2K/4K ভিডিও এক্সপোর্ট, Pro ইফেক্ট, ফিল্টার ও AI টুলস।',
    description:
      'Enjoy premium video editing features with CapCut Pro at an affordable price from AI BuySelling! Private & Shared Account অপশন, 28–30 Days ভ্যালিডিটি এবং Watermark ছাড়া HD/2K/4K ভিডিও এক্সপোর্টসহ পাচ্ছেন প্রিমিয়াম ইফেক্টস, ফিল্টার, ফন্টস, ট্রানজিশন ও Pro AI ফিচার—বাংলাদেশের ভিডিও এডিটর, ফ্রিল্যান্সার, YouTuber ও কনটেন্ট ক্রিয়েটরদের জন্য সেরা সমাধান।',
    seoKeywords:
      'CapCut Pro Subscription in bd, CapCut Pro price in Bangladesh, buy CapCut Pro bKash, CapCut Pro Nagad BD, CapCut Pro private shared account Bangladesh',
    seoH1: 'CapCut Pro Subscription in Bangladesh',
    seoTitle:
      'CapCut Pro Subscription in BD (৳300) – Private & Shared | AI BuySelling',
    seoDescription:
      'Buy CapCut Pro subscription in BD from ৳300 via bKash or Nagad. Private & Shared accounts, 28–30 days validity, 1–2 devices, watermark-free HD/2K/4K export & Pro AI tools.',
    productTags: [
      'CapCut Pro Subscription in bd',
      'capcut pro price in bangladesh',
      'buy capcut pro bkash',
      'capcut pro private account bd',
      'capcut pro shared account bd',
    ],
    imageUrl: '/assets/aistudio/CapCut_Pro_Digital_Editing_Bundle_1a1b61bc.png',
    deliveryTime: STANDARD_DELIVERY_SUMMARY,
    warrantyNote: '28–30 Days Validity · Subject to usage rules and conditions.',
    inStock: true,
    sortOrder: 2,
    features: [
      'Watermark-free exports এবং সাপোর্টেড HD/2K/4K কোয়ালিটি',
      'Premium Effects, Filters, Fonts & Transitions ফুল আনলক',
      'Available Pro AI ফিচার অ্যাক্সেস (No Credits Included)',
      '1–2 Devices লিমিট (Shared ও Private অ্যাকাউন্ট টাইপ অনুযায়ী)',
    ],
    plans: [
      {
        id: 'capcut-shared',
        label: 'Shared Account',
        duration: '28–30 Days',
        priceBdt: 300,
        note: 'Shared Account · 1 Device · Digital Delivery · No Credits Included',
      },
      {
        id: 'capcut-personal',
        label: 'Private Account',
        duration: '28–30 Days',
        priceBdt: 600,
        note: 'Private Account · Up to 2 Devices · Digital Delivery · No Credits Included',
      },
    ],
    accountSpecs: [
      {
        title: '1. Shared Account (CapCut Pro)',
        rows: [
          { label: 'Account Type', value: 'Shared Account' },
          { label: 'Validity', value: '28–30 Days' },
          { label: 'Device Limit', value: '1 Device (as per account type)' },
          { label: 'Credits', value: 'No Credits Included' },
          { label: 'Features', value: 'Premium Effects, Filters, Fonts & Transitions' },
          { label: 'AI Tools', value: 'Access to available Pro AI features' },
          { label: 'Export', value: 'Watermark-free exports & HD/2K/4K quality' },
          { label: 'Warranty', value: 'Subject to usage rules and conditions' },
          { label: 'Delivery', value: 'Digital Delivery', highlight: true },
        ],
      },
      {
        title: '2. Private Account (CapCut Pro)',
        rows: [
          { label: 'Account Type', value: 'Private Account' },
          { label: 'Validity', value: '28–30 Days' },
          { label: 'Device Limit', value: '1–2 Devices (as per account type)' },
          { label: 'Credits', value: 'No Credits Included' },
          { label: 'Features', value: 'Premium Effects, Filters, Fonts & Transitions' },
          { label: 'AI Tools', value: 'Access to available Pro AI features' },
          { label: 'Export', value: 'Watermark-free exports & HD/2K/4K quality' },
          { label: 'Warranty', value: 'Subject to usage rules and conditions' },
          { label: 'Delivery', value: 'Digital Delivery', highlight: true },
        ],
      },
    ],
    importantNotices: [
      'Credits: No Credits Included with either Private or Shared CapCut Pro plans.',
      'Device Limit: 1–2 Devices strictly as per your purchased account type.',
      'Warranty: Valid for 28–30 days subject to following usage rules and conditions.',
      'Do not change account password/security settings or exceed the allowed device limit.',
    ],
    longDescription: [
      {
        heading: 'CapCut Pro Subscription in Bangladesh — বাজেটে প্রফেশনাল ভিডিও এডিটিং',
        body: 'বাংলাদেশের YouTuber, TikTok ও Reels ক্রিয়েটর, ভিডিও এডিটর এবং ফ্রিল্যান্সারদের কাছে CapCut Pro এখন সবচেয়ে জনপ্রিয় এডিটিং সফটওয়্যার। প্রিমিয়াম ইফেক্টস, ফিল্টার, ফন্ট, ট্রানজিশন এবং ওয়াটারমার্ক ছাড়া HD/2K/4K এক্সপোর্ট ব্যবহার করতে আন্তর্জাতিক ক্রেডিট কার্ড ছাড়াই AI BuySelling থেকে bKash বা Nagad-এ কিনুন CapCut Pro সাবস্ক্রিপশন।',
      },
      {
        heading: 'Private & Shared Account — কোনটি আপনার কাজের জন্য উপযুক্ত?',
        body: 'আপনি যদি সাশ্রয়ী দামে (৳৩০০) সিঙ্গেল ডিভাইসে ভিডিও এডিট করতে চান, তবে Shared Account আপনার জন্য পারফেক্ট। আর যদি ১–২টি ডিভাইসে নিজের ডেডিকেটেড প্রোফাইলে প্রাইভেসি ও ক্লাউড প্রজেক্ট আলাদা রেখে কাজ করতে চান, তাহলে ৳৬০০-এ Private Account বেছে নিতে পারেন। উভয় প্ল্যানেই ২৮–৩০ দিনের ভ্যালিডিটি এবং অ্যাভেইলেবল Pro AI ফিচার অ্যাক্সেস পাবেন।',
      },
      {
        heading: 'গুরুত্বপূর্ণ তথ্য: ক্রেডিট, ডিভাইস লিমিট ও ওয়ারেন্টি শর্তাবলী',
        body: 'CapCut Pro সাবস্ক্রিপশনে কোনো অতিরিক্ত জেনারেটিভ AI ক্রেডিট (No Credits Included) যুক্ত থাকে না, তবে রেগুলার Pro ইফেক্টস, Auto-Captions, ট্রানজিশন, ফিল্টার এবং অ্যাভেইলেবল Pro AI টুলস সম্পূর্ণ আনলক থাকে। নির্ধারিত ডিভাইস লিমিট (১–২ ডিভাইস) ও ব্যবহারের নিয়মাবলী মেনে চললে পুরো ২৮–৩০ দিন সাবস্ক্রিপশন ওয়ারেন্টি কার্যকর থাকে।',
      },
    ],
    faqs: [
      {
        q: 'CapCut Pro subscription price in BD কতো?',
        a: 'AI BuySelling-এ ২৮–৩০ দিনের CapCut Pro Shared Account মাত্র ৳৩০০ এবং Private Account ৳৬০০। কোনো আন্তর্জাতিক কার্ড ছাড়াই bKash বা Nagad-এ অর্ডার করতে পারবেন।',
      },
      {
        q: 'CapCut Pro-তে কি কোনো AI Credits দেওয়া হয়?',
        a: 'না, এই সাবস্ক্রিপশনে No Credits Included—অর্থাৎ আলাদা জেনারেটিভ AI ক্রেডিট থাকে না। তবে সব Premium Effects, Filters, Fonts, Transitions ও অ্যাভেইলেবল Pro AI ফিচার আনলক থাকে।',
      },
      {
        q: 'একটি CapCut Pro অ্যাকাউন্ট কয়টি ডিভাইসে ব্যবহার করা যাবে?',
        a: 'অ্যাকাউন্ট টাইপ অনুযায়ী ১ থেকে ২টি ডিভাইসে ব্যবহার করা যায়। নির্ধারিত ডিভাইস লিমিটের বেশি লগইন করলে ওয়ারেন্টি বাতিল হতে পারে।',
      },
      {
        q: 'এক্সপোর্ট কোয়ালিটি কেমন পাওয়া যাবে এবং Watermark থাকবে কি?',
        a: 'কোনো Watermark থাকবে না। আপনার ডিভাইস ও প্রজেক্ট সাপোর্ট অনুযায়ী HD, 2K এবং 4K কোয়ালিটিতে ভিডিও এক্সপোর্ট করতে পারবেন।',
      },
      {
        q: 'CapCut Pro কি PC (Windows/Mac) এবং Mobile (Android/iOS) দুই জায়গাতেই চলবে?',
        a: 'হ্যাঁ, CapCut Desktop (Windows/Mac) এবং CapCut Mobile অ্যাপ—দুই প্ল্যাটফর্মেই সাপোর্ট করে (ডিভাইস লিমিট ১–২ ডিভাইস মেনে ব্যবহার করতে হবে)।',
      },
      {
        q: 'সাবস্ক্রিপশনের মেয়াদ (Validity) ও ওয়ারেন্টি কেমন?',
        a: 'প্রতিটি প্যাকেজের মেয়াদ ২৮–৩০ দিন। অ্যাকাউন্ট ব্যবহারের নিয়ম ও শর্তাবলী (Usage Rules) মেনে চললে পুরো মেয়াদেই সাপোর্ট ও ওয়ারেন্টি পাবেন।',
      },
      {
        q: 'অর্ডার করার কতক্ষণ পর Digital Delivery পাবো?',
        a: 'bKash বা Nagad পেমেন্ট যাচাইয়ের পর সাধারণত ৫–১৫ মিনিটের মধ্যে (দেরি হলে সর্বোচ্চ ১ ঘণ্টা) আপনার WhatsApp নম্বরে ডিজিটাল ডেলিভারি পাঠানো হয়। কোনো টেকনিক্যাল সমস্যা হলে ২৪ ঘণ্টার মধ্যে সমাধান পাবেন।',
      },
      {
        q: 'Shared এবং Private Account-এর মধ্যে পার্থক্য কী?',
        a: 'Shared Account তুলনামূলক কম দামে শেয়ার্ড স্লটে ১টি ডিভাইসের জন্য দেওয়া হয়। Private Account-এ আপনি প্রাইভেট অ্যাক্সেস পাবেন যেখানে ১–২টি ডিভাইসে নিজের প্রজেক্ট আলাদাভাবে ম্যানেজ করতে পারবেন।',
      },
    ],
  },
  {
    id: 'descript',
    name: 'Descript',
    slug: 'descript',
    brandName: 'Descript',
    category: 'Video & Editing',
    tagline:
      'Private Hobbyist Account: 400 AI Credits, 10 Media Hours ও Underlord AI কো-এডিটর।',
    description:
      'You will receive a private Descript Hobbyist account ready to use. এতে পাচ্ছেন 400 AI credits, 10 media hours, 1080p watermark-free export, Underlord AI video co-editor, Studio Sound, Remove Filler Words, Create Clips ও AI Speech with custom voice clones—পুরো মেয়াদের জন্য ফুল ওয়ারেন্টিসহ।',
    seoKeywords:
      'descript reseller in bangladesh, descript price in bd, buy descript hobbyist bd, descript bkash nagad, descript private account bangladesh',
    seoH1: 'Descript Hobbyist Subscription in Bangladesh',
    seoTitle:
      'Descript Price in BD (৳1,700) – Private Hobbyist Reseller | AI BuySelling',
    seoDescription:
      'Trusted Descript reseller in Bangladesh. Check Descript price in BD & get a ready-to-use private Hobbyist account with 400 AI credits, 10 media hours & full warranty.',
    productTags: [
      'descript reseller in bangladesh',
      'descript price in bd',
      'descript hobbyist private account bd',
      'buy descript via bkash',
      'descript underlord ai bangladesh',
    ],
    imageUrl: '/assets/aistudio/Descript_AI_BuySelling_Premium_Access_35d16c66.png',
    deliveryTime: STANDARD_DELIVERY_SUMMARY,
    warrantyNote: 'Full warranty for the subscription period ✅',
    inStock: true,
    sortOrder: 3,
    features: [
      '400 AI credits ও 10 media hours ট্রান্সক্রিপশন সুবিধা',
      '1080p watermark-free video export',
      'Access to Underlord AI video co-editor & AI Speech custom voice clones',
      'Studio Sound, Remove Filler Words, Create Clips & more AI tools',
    ],
    plans: [
      {
        id: 'descript-monthly',
        label: 'Private Hobbyist Account',
        duration: '1 Month',
        priceBdt: 1700,
        note: '400 AI Credits · 10 Media Hours · Ready to use · Full Warranty',
      },
    ],
    accountSpecs: [
      {
        title: 'Private Descript Hobbyist Account Specifications',
        rows: [
          { label: 'Account Type', value: 'Private Descript Hobbyist Account' },
          { label: 'AI Credits', value: '400 AI credits' },
          { label: 'Media Hours', value: '10 media hours' },
          { label: 'Export Quality', value: '1080p watermark-free export' },
          { label: 'AI Co-Editor', value: 'Access to Underlord AI video co-editor' },
          {
            label: 'AI Tools Included',
            value: 'Studio Sound, Remove Filler Words, Create Clips & more AI tools',
          },
          { label: 'Voice Cloning', value: 'AI Speech with custom voice clones' },
          { label: 'Warranty', value: 'Full warranty for the subscription period ✅' },
          { label: 'Delivery Status', value: 'Ready to use after delivery ✅', highlight: true },
        ],
      },
    ],
    importantNotices: [
      'You will receive a private Descript Hobbyist account ready to use immediately after delivery.',
      'Includes 400 AI credits and 10 media hours for the 1-month subscription period.',
      'Protected by full warranty throughout the active subscription period.',
    ],
    longDescription: [
      {
        heading: 'Descript Reseller in Bangladesh — প্রাইভেট Hobbyist অ্যাকাউন্ট',
        body: 'YouTuber, পডকাস্টার, কোর্স ক্রিয়েটর ও ভিডিও এজেন্সির জন্য Descript একটি বৈপ্লবিক AI ভিডিও ও অডিও এডিটিং প্ল্যাটফর্ম। টেক্সট ডকুমেন্ট এডিট করার মতো সহজেই ট্রান্সক্রিপ্ট থেকে অপ্রয়োজনীয় অংশ কেটে ভিডিও এডিট করা যায়। বাংলাদেশের বিশ্বস্ত Descript reseller হিসেবে AI BuySelling দিচ্ছে সরাসরি ব্যবহারের উপযোগী Private Descript Hobbyist Account—কোনো ডলার কার্ড বা জটিলতা ছাড়াই।',
      },
      {
        heading: 'Descript Price in BD — প্যাকেজে যা যা পাচ্ছেন',
        body: '৳১,৭০০ টাকায় পাচ্ছেন ৪০০ AI ক্রেডিট, ১০ মিডিয়া আওয়ার্স, 1080p ওয়াটারমার্ক-ফ্রি এক্সপোর্ট এবং Underlord AI ভিডিও কো-এডিটর। এছাড়াও থাকছে Studio Sound দিয়ে মাইক্রোফোনের ব্যাকগ্রাউন্ড নয়েজ রিমুভ, এক ক্লিকে Remove Filler Words, লম্বা ভিডিও থেকে Shorts বানানোর Create Clips এবং নিজের কণ্ঠে AI Speech (custom voice clones) ব্যবহারের সুবিধা।',
      },
      {
        heading: 'Ready to Use & Full Warranty নিশ্চয়তা',
        body: 'bKash বা Nagad Send Money-এর মাধ্যমে অর্ডার কনফার্ম করার পর আপনার WhatsApp-এ প্রাইভেট Descript অ্যাকাউন্টটি পাঠিয়ে দেওয়া হবে, যা ডেলিভারি পাওয়ার সাথে সাথেই ব্যবহারের জন্য রেডি। পুরো সাবস্ক্রিপশন মেয়াদে আমাদের পক্ষ থেকে পাচ্ছেন ফুল ওয়ারেন্টি ও ডেডিকেটেড সাপোর্ট।',
      },
    ],
    faqs: [
      {
        q: 'Descript price in BD কতো এবং কোন প্ল্যান পাওয়া যায়?',
        a: 'AI BuySelling-এ Descript Private Hobbyist (১ মাস) অ্যাকাউন্টের মূল্য ৳১,৭০০। এতে 400 AI credits, 10 media hours ও 1080p watermark-free export অন্তর্ভুক্ত রয়েছে।',
      },
      {
        q: 'এটি কি Shared নাকি Private Descript অ্যাকাউন্ট?',
        a: 'এটি সম্পূর্ণ একটি Private Descript Hobbyist Account। অন্য কোনো ইউজার আপনার ওয়ার্কস্পেস বা প্রজেক্ট শেয়ার করবে না এবং ডেলিভারির পর সাথে সাথেই ব্যবহার করতে পারবেন।',
      },
      {
        q: '400 AI Credits এবং 10 Media Hours দিয়ে কী কাজ করা যায়?',
        a: '10 media hours দিয়ে আপনি মাসে ১০ ঘণ্টা পর্যন্ত অডিও/ভিডিও আপলোড ও ট্রান্সক্রাইব করতে পারবেন এবং 400 AI credits ব্যবহার করে Underlord AI co-editor, Studio Sound, Remove Filler Words ও Create Clips চালাতে পারবেন।',
      },
      {
        q: 'Descript Hobbyist অ্যাকাউন্টে কি Watermark ছাড়া ভিডিও এক্সপোর্ট করা যায়?',
        a: 'হ্যাঁ, আপনি কোনো Watermark ছাড়াই ফুল 1080p কোয়ালিটিতে ভিডিও এক্সপোর্ট করতে পারবেন।',
      },
      {
        q: 'Custom Voice Clone ও Studio Sound ফিচার কি আনলক থাকবে?',
        a: 'হ্যাঁ, Studio Sound, Remove Filler Words, Create Clips, Underlord AI এবং AI Speech with custom voice clones—সবই এই প্ল্যানে অ্যাক্সেস করতে পারবেন।',
      },
      {
        q: 'অ্যাকাউন্টের ওয়ারেন্টি ও ডেলিভারি প্রক্রিয়া কেমন?',
        a: 'bKash বা Nagad-এ অর্ডার করার ৫–১৫ মিনিটের মধ্যেই (দেরি হলে সর্বোচ্চ ১ ঘণ্টা) আপনার WhatsApp-এ লগইন অ্যাক্সেস দেওয়া হবে এবং যেকোনো টেকনিক্যাল সমস্যা ২৪ ঘণ্টার মধ্যে সমাধানসহ পুরো মেয়াদে ফুল ওয়ারেন্টি পাবেন।',
      },
    ],
  },
  {
    id: 'elevenlabs',
    name: 'ElevenLabs',
    slug: 'elevenlabs',
    brandName: 'ElevenLabs',
    category: 'Voice & Audio',
    tagline:
      'Creator Plan (131,000 Credits): প্রফেশনাল AI ভয়েস ক্লোনিং, ২৯+ ভাষা ও কমার্শিয়াল রাইটস।',
    description:
      'বাংলাদেশ থেকে সবচেয়ে সাশ্রয়ী দামে নিন ElevenLabs Creator Plan (১৩১,০০০ ক্যারেক্টার ক্রেডিট)। ইনস্ট্যান্ট ও প্রফেশনাল AI ভয়েস ক্লোনিং, ২৯+ ভাষায় ন্যাচারাল ভয়েস ও ইমোশন কন্ট্রোল এবং YouTube, Reels ও ক্লায়েন্ট কাজের কমার্শিয়াল রাইটস—ডেলিভারি দেওয়া হবে Account Credentials (Username & Password) ফরম্যাটে।',
    seoKeywords:
      'elevenlabs price in bangladesh, elevenlabs creator plan in bd, elevenlabs 131000 credits bkash, elevenlabs voice cloning bd, buy elevenlabs bangladesh',
    seoH1: 'ElevenLabs Creator Plan (131k Credits) in Bangladesh',
    seoTitle:
      'ElevenLabs Price in Bangladesh (৳1,600) – Creator Plan 131k Credits | AI BuySelling',
    seoDescription:
      'Check ElevenLabs price in Bangladesh & get the Creator Plan with 131,000 credits/month via bKash or Nagad. Instant & pro voice cloning, 29+ languages & commercial rights.',
    productTags: [
      'elevenlabs price in bangladesh',
      'elevenlabs creator plan in bd',
      'elevenlabs 131000 credits bkash',
      'elevenlabs voice cloning bangladesh',
      'buy elevenlabs creator plan bd',
    ],
    imageUrl: '/assets/aistudio/ElevenLabs_AI_Voice_Promotion_eaad8036.png',
    deliveryTime: STANDARD_DELIVERY_SUMMARY,
    warrantyNote: 'ডেলিভারির আগে Creator Plan ও ১৩১,০০০ ক্রেডিট ব্যালেন্স ভেরিফায়েড।',
    inStock: true,
    sortOrder: 4,
    features: [
      'প্রতি মাসে ১৩১,০০০ ক্যারেক্টার ক্রেডিট',
      'ইনস্ট্যান্ট ও প্রফেশনাল AI ভয়েস ক্লোনিং সুবিধা',
      '২৯+ ভাষায় ন্যাচারাল ভয়েস ও ইমোশন কন্ট্রোল',
      'YouTube, Reels ও ক্লায়েন্ট কাজের কমার্শিয়াল রাইটস',
    ],
    plans: [
      {
        id: 'elevenlabs-131k',
        label: 'Creator Plan (131k Credits)',
        duration: '1 Month',
        priceBdt: 1600,
        note: 'Creator Plan · 131,000 Credits · Username & Password Delivery',
      },
    ],
    accountSpecs: [
      {
        title: 'ElevenLabs Creator Plan Details',
        rows: [
          { label: 'Subscription Tier', value: 'Creator Plan' },
          { label: 'Total Available Credits', value: '131,000 Credits' },
          { label: 'Voice Cloning', value: 'ইনস্ট্যান্ট ও প্রফেশনাল AI ভয়েস ক্লোনিং সুবিধা' },
          { label: 'Languages & Emotion', value: '২৯+ ভাষায় ন্যাচারাল ভয়েস ও ইমোশন কন্ট্রোল' },
          { label: 'Usage Rights', value: 'YouTube, Reels ও ক্লায়েন্ট কাজের কমার্শিয়াল রাইটস' },
          {
            label: 'Delivery Format',
            value: 'Account Credentials (Username & Password)',
            highlight: true,
          },
        ],
      },
    ],
    importantNotices: [
      'Subscription Tier: Creator Plan with 131,000 monthly character credits.',
      'Delivery Format: Account Credentials (Username & Password) sent directly to your WhatsApp.',
      'Includes full commercial license rights for YouTube monetization, Reels, and client projects.',
    ],
    longDescription: [
      {
        heading: 'ElevenLabs Price in Bangladesh — সাশ্রয়ী দামে Creator Plan',
        body: 'Faceless YouTube চ্যানেল, ডকুমেন্টারি, অডিওবুক, ফেসবুক Reels কিংবা ক্লায়েন্টের ভয়েসওভার প্রজেক্টের জন্য বিশ্বসেরা AI ভয়েস টুল হলো ElevenLabs। বাংলাদেশের কনটেন্ট ক্রিয়েটরদের জন্য আন্তর্জাতিক কার্ড ছাড়াই AI BuySelling-এ মাত্র ৳১,৬০০ টাকায় পাওয়া যাচ্ছে ElevenLabs Creator Plan (১৩১,০০০ ক্যারেক্টার ক্রেডিটসহ)।',
      },
      {
        heading: '১৩১,০০০ ক্রেডিট, প্রফেশনাল ভয়েস ক্লোনিং ও ২৯+ ভাষা সাপোর্ট',
        body: 'Creator Plan-এ আপনি প্রতি মাসে ১,৩১,০০০ ক্যারেক্টার ক্রেডিট পাবেন, যা দিয়ে ২ ঘণ্টারও বেশি স্টুডিও-গ্রেড অডিও জেনারেট করা সম্ভব। এতে থাকছে Instant এবং Professional Voice Cloning—যার মাধ্যমে আপনার নিজের বা অনুমোদিত ভয়েস ক্লোন করে ২৯টিরও বেশি ভাষায় (বাংলা, ইংরেজি, হিন্দি, আরবি ইত্যাদি) একদম ন্যাচারাল ইমোশনসহ ভয়েসওভার তৈরি করতে পারবেন।',
      },
      {
        heading: 'কমার্শিয়াল রাইটস ও Username-Password ডেলিভারি',
        body: 'অর্ডার কনফার্ম করার ৫–১৫ মিনিটের মধ্যেই (দেরি হলে সর্বোচ্চ ১ ঘণ্টা) আপনার WhatsApp নম্বরে সম্পূর্ণ ভেরিফায়েড Account Credentials (Username & Password) ডেলিভারি দেওয়া হবে এবং যেকোনো টেকনিক্যাল সমস্যা ২৪ ঘণ্টার মধ্যে সমাধান করা হবে।',
      },
    ],
    faqs: [
      {
        q: 'ElevenLabs price in Bangladesh কতো এবং কোন প্ল্যান পাওয়া যায়?',
        a: 'AI BuySelling-এ ElevenLabs Creator Plan (১৩১,০০০ ক্রেডিট) ১ মাসের জন্য মাত্র ৳১,৬০০। bKash বা Nagad Send Money করে সহজেই নিতে পারবেন।',
      },
      {
        q: '১৩১,০০০ ক্যারেক্টার ক্রেডিট দিয়ে কতটুকু অডিও তৈরি করা যায়?',
        a: 'মডেল ও স্পিডের ওপর নির্ভর করে ১৩১,০০০ ক্রেডিট দিয়ে সাধারণত ২ ঘণ্টা বা প্রায় ১৩০+ মিনিটের পরিষ্কার স্টুডিও-কোয়ালিটি ভয়েসওভার তৈরি করা সম্ভব।',
      },
      {
        q: 'অ্যাকাউন্ট কীভাবে ডেলিভারি দেওয়া হবে?',
        a: 'আপনার অর্ডার ভেরিফাই হওয়ার পর Account Credentials (Username & Password) ফরম্যাটে সরাসরি আপনার WhatsApp নম্বরে পাঠিয়ে দেওয়া হবে।',
      },
      {
        q: 'এই প্ল্যানে কি Voice Cloning এবং বাংলা/২৯+ ভাষা সাপোর্ট করবে?',
        a: 'হ্যাঁ, Creator Plan-এ Instant ও Professional AI ভয়েস ক্লোনিংয়ের পাশাপাশি বাংলা ও ইংরেজিসহ ২৯+ ভাষায় ইমোশন কন্ট্রোল ব্যবহার করতে পারবেন।',
      },
      {
        q: 'YouTube মনিটাইজেশন বা ক্লায়েন্টের কাজে কি ব্যবহার করা যাবে?',
        a: 'অবশ্যই। ElevenLabs Creator Plan-এ সম্পূর্ণ কমার্শিয়াল রাইটস অন্তর্ভুক্ত থাকে, তাই YouTube ভিডিও, Reels, বিজ্ঞাপন ও ক্লায়েন্টের কাজে নির্ভয়ে ব্যবহার করতে পারবেন।',
      },
      {
        q: 'ডেলিভারির সময় ক্রেডিট কম থাকলে বা লগইন সমস্যা হলে কী করবো?',
        a: 'ডেলিভারির আগেই আমরা ১৩১,০০০ ক্রেডিট ব্যালেন্স চেক করে পাঠাই। কোনো লগইন বা টেকনিক্যাল সমস্যা হলে Order ID সহ WhatsApp (01985481363)-এ যোগাযোগ করলে দ্রুত সমাধান পাবেন।',
      },
    ],
  },
  {
    id: 'google-ai-pro',
    name: 'Google AI Pro',
    slug: 'google-ai-pro-price-in-bangladesh',
    brandName: 'Google',
    category: 'AI Assistants',
    tagline:
      'Gemini Pro, Veo 3, Flow, NotebookLM ও 5TB স্টোরেজ—নিজস্ব ইমেইলে ৩ মাসের অ্যাক্টিভেশন।',
    description:
      'Get Google AI Pro for 3 months at only ৳2,350! Enjoy advanced AI tools, premium Gemini access, AI video generation with Veo 3 & Flow, NotebookLM Plus and 5TB cloud storage — activated directly on your own email via bKash or Nagad.',
    seoKeywords:
      'Google AI Pro Price in Bangladesh, google ai pro 3 months bd, buy google ai pro bkash, gemini pro 5tb storage bangladesh, veo 3 notebooklm plus bd',
    seoH1: 'Google AI Pro – 3 Months Subscription in Bangladesh',
    seoTitle: 'Google AI Pro Price in Bangladesh – 3 Months at ৳2,350',
    seoDescription:
      'Buy Google AI Pro in Bangladesh for ৳2,350. Get 3 months of individual access, Gemini Pro, Veo 3, Flow, NotebookLM and 5TB storage.',
    productTags: [
      'Google AI Pro Price in Bangladesh',
      'google ai pro 3 months subscription bd',
      'buy google ai pro bkash nagad',
      'gemini pro 5tb storage bangladesh',
      'veo 3 flow notebooklm plus bd',
    ],
    imageUrl: '/assets/aistudio/Google_AI_Pro_Neon_Marketing_Banner_a500823c.png',
    deliveryTime: STANDARD_DELIVERY_SUMMARY,
    warrantyNote:
      '3 Months Validity · Activated on your own email (Subject to Google policies)',
    inStock: true,
    sortOrder: 5,
    features: [
      'Gemini Pro, Deep Research & Google Workspace integration',
      'Veo 3, Flow & Whisk for AI video and creative image generation',
      '5TB Cloud Storage + NotebookLM Plus & 1,000 Monthly AI Credits',
      'Activated on Your Own Email · 3 Months Individual Access',
    ],
    plans: [
      {
        id: 'google-ai-pro-3m',
        label: '3 Months (Individual)',
        duration: '3 Months',
        priceBdt: 2350,
        note: 'On Your Own Email · 5TB Storage · 1,000 Monthly AI Credits',
      },
    ],
    accountSpecs: [
      {
        title: 'Google AI Pro – 3 Months Plan Specifications',
        rows: [
          { label: 'Price', value: '৳2,350' },
          { label: 'Subscription', value: '3 Months' },
          { label: 'Access Type', value: 'Individual' },
          { label: 'Activation', value: 'On Your Own Email', highlight: true },
          { label: 'Storage', value: '5TB' },
          { label: 'AI Credits', value: '1,000 Monthly Credits' },
          {
            label: 'Tools',
            value: 'Gemini, Veo 3, Flow, NotebookLM, Whisk & More',
          },
          { label: 'Access', value: 'Google AI Pro Features' },
        ],
      },
    ],
    importantNotices: [
      'Subscription validity is 3 months.',
      'Access is activated on your own email.',
      'Individual subscription access.',
      "Up to 5 additional people may be added through Google Family Group, subject to Google's eligibility and sharing rules.",
      'Some features require additional verification.',
      "Feature availability and usage limits depend on Google's current policies and region.",
    ],
    longDescription: [
      {
        heading: "What's Included in Google AI Pro (3 Months)",
        body: 'বাংলাদেশের AI ক্রিয়েটর, ফ্রিল্যান্সার, স্টুডেন্ট এবং প্রফেশনালদের জন্য এক প্যাকেজেই থাকছে Google-এর সেরা AI ও ক্লাউড প্রোডাক্টিভিটি টুলস—সম্পূর্ণ আপনার নিজস্ব Gmail-এ অ্যাক্টিভেট করা হবে।',
        bullets: [
          {
            label: 'Gemini Pro',
            detail: 'Advanced AI assistance and research.',
          },
          {
            label: 'Veo 3 & Flow',
            detail: 'AI-powered video generation.',
          },
          {
            label: '5TB Storage',
            detail: 'Cloud storage for your files and projects.',
          },
          {
            label: 'NotebookLM Plus',
            detail: 'AI-powered research and note-taking.',
          },
          {
            label: 'Whisk',
            detail: 'AI image and creative generation.',
          },
          {
            label: 'Google Workspace',
            detail: 'Gemini integration with supported Google apps.',
          },
          {
            label: 'Deep Research',
            detail: 'Advanced AI research capabilities.',
          },
          {
            label: 'Antigravity & Hydrogen',
            detail: 'Additional AI development tools.',
          },
          {
            label: 'Argon',
            detail: 'Additional AI tool access.',
          },
        ],
      },
      {
        heading: 'Google AI Pro Price in Bangladesh — নিজের ইমেইলে নিরাপদ অ্যাক্টিভেশন',
        body: 'একবার মাত্র ৳২,৩৫০ টাকায় ৩ মাসের জন্য Google AI Pro সাবস্ক্রিপশন পাবেন (কোনো মাসিক রিনিউয়াল ঝামেলা ছাড়াই)। এতে প্রতি মাসে ১,০০০ AI ক্রেডিট ও ৫TB গুগল ক্লাউড স্টোরেজ থাকছে, এবং Google-এর নিয়ম ও এলিজিবিলিটি অনুযায়ী Google Family Group-এর মাধ্যমে সর্বোচ্চ ৫ জন সদস্যের সাথে শেয়ার করার সুবিধাও পেতে পারেন।',
      },
    ],
    faqs: [
      {
        q: 'How long is Google AI Pro valid?',
        a: 'Your subscription is valid for 3 months.',
      },
      {
        q: 'What is the price in Bangladesh?',
        a: 'The price is ৳2,350 for 3 months.',
      },
      {
        q: 'Will I get access on my own email?',
        a: 'Yes, Google AI Pro access will be activated on your own email.',
      },
      {
        q: 'How much cloud storage is included?',
        a: 'You get 5TB of cloud storage.',
      },
      {
        q: 'Does Google AI Pro include Veo 3?',
        a: 'Yes, eligible Veo 3 and Flow features are included, subject to availability and usage limits.',
      },
      {
        q: 'How many AI credits do I get?',
        a: 'The plan includes 1,000 AI credits per month for supported AI features.',
      },
      {
        q: 'Can I share the subscription with others?',
        a: "Google Family Group sharing may allow up to 5 additional members, subject to Google's sharing rules.",
      },
      {
        q: 'Can I use Gemini for research and content creation?',
        a: 'Yes, Gemini can help with writing, research, brainstorming and productivity tasks.',
      },
      {
        q: 'Does the subscription include NotebookLM Plus?',
        a: 'Yes, eligible NotebookLM Plus features are included.',
      },
      {
        q: 'Is this a monthly subscription?',
        a: 'No, this product provides 3 months of subscription access.',
      },
    ],
  },
  {
    id: 'canva-pro',
    name: 'Canva Pro',
    slug: 'canva-pro-subscription-in-bd',
    brandName: 'Canva',
    category: 'Video & Editing',
    tagline:
      '12 Months Subscription: নিজস্ব ইমেইলে Team Invite-এর মাধ্যমে সব Pro টেমপ্লেট ও AI টুলস।',
    description:
      'Get Canva Pro for 12 months at only ৳450! Activated directly on your own email through a Canva team invitation with no password sharing required. Unlock all premium templates, fonts, Background Remover, Magic Studio AI, Brand Kit & Resize with instant 24/7 digital delivery via bKash or Nagad.',
    seoKeywords:
      'Canva Pro price in BD, Canva Pro 1 year subscription Bangladesh, buy Canva Pro bKash, Canva Pro team invite own email, Canva Pro 12 months BD',
    seoH1: 'Canva Pro – 12 Months (1 Year) Subscription in Bangladesh',
    seoTitle: 'Canva Pro Price in BD (৳450 / 1 Year) – Own Email Invite | AI BuySelling',
    seoDescription:
      'Buy Canva Pro 12 months (1 year) subscription in Bangladesh for ৳450 via bKash or Nagad. Activation via team invite on your own email, no password sharing & instant delivery.',
    productTags: [
      'canva pro price in bd',
      'canva pro 1 year subscription bangladesh',
      'canva pro 12 months bd',
      'canva pro team invite own email',
      'buy canva pro via bkash nagad',
    ],
    imageUrl: '/assets/aistudio/Canva_Pro_Digital_Design_Promo_c33b8603.png',
    deliveryTime: STANDARD_DELIVERY_SUMMARY,
    warrantyNote: 'Warranty advertised; duration unspecified · No password sharing required',
    inStock: true,
    sortOrder: 6,
    features: [
      'Canva Pro for 12 months · All premium features & templates unlocked',
      'Activation through a team invitation on your own email',
      'No password sharing required · Your designs stay private',
      'Instant delivery 24/7 · Background Remover, Brand Kit & Magic Studio AI',
    ],
    plans: [
      {
        id: 'canva-pro-12m',
        label: '12 Months (Own Email Invite)',
        duration: '1 Year',
        priceBdt: 450,
        note: 'Team Invitation · No Password Required · Instant Delivery 24/7',
      },
    ],
    accountSpecs: [
      {
        title: 'Canva Pro – 12 Months Subscription Details',
        rows: [
          { label: 'Price', value: '৳450' },
          { label: 'Subscription', value: '12 Months (1 Year)' },
          {
            label: 'Activation Method',
            value: 'Team Invitation (On Your Own Email)',
            highlight: true,
          },
          { label: 'Password Required', value: 'No Password Sharing Required' },
          {
            label: 'Features & Assets',
            value: 'All Premium Features, Fonts, Stock Media & Pro Templates',
          },
          {
            label: 'Pro AI & Design Tools',
            value: 'Background Remover, Magic Studio AI, Brand Kit & Magic Resize',
          },
          { label: 'Delivery', value: 'Instant Delivery 24/7', highlight: true },
          {
            label: 'Warranty',
            value: 'Warranty advertised; duration unspecified',
          },
        ],
      },
    ],
    importantNotices: [
      'Activation is provided through a Canva Team Invitation sent to your own email (enter your email at checkout or share via WhatsApp).',
      'No Canva account password sharing is required at any time.',
      'Your personal projects and designs remain private to your own workspace.',
      'Warranty is advertised with duration unspecified — contact WhatsApp support (01985481363) with your Order ID if you ever need assistance.',
    ],
    longDescription: [
      {
        heading: 'What You Get with Canva Pro (12 Months)',
        body: 'ডিজাইনার, ফ্রিল্যান্সার, মার্কেটার, ইউটিউবার এবং স্টুডেন্টদের জন্য ১ বছরের Canva Pro সাবস্ক্রিপশন পাচ্ছেন মাত্র ৳৪৫০ টাকায়। নিজের Gmail বা ইমেইলে নিরাপদ Team Invite গ্রহণ করেই সব প্রিমিয়াম ডিজাইন ও AI টুল ব্যবহার করতে পারবেন:',
        bullets: [
          {
            label: 'Canva Pro for 12 Months',
            detail: 'Full 1-year Pro access at an affordable BDT price.',
          },
          {
            label: 'All Premium Features & Templates',
            detail: '100M+ Pro stock photos, videos, graphics, audio & Pro fonts.',
          },
          {
            label: 'Team Invitation Activation',
            detail: 'Activated directly on your own email address.',
          },
          {
            label: 'No Password Sharing',
            detail: '100% secure — never share your Canva or Gmail password.',
          },
          {
            label: 'Instant Delivery 24/7',
            detail: 'Fast team invite delivery right after order verification.',
          },
          {
            label: 'Pro AI & Editing Tools',
            detail: 'Background Remover, Magic Resize, Magic Eraser & Brand Kit.',
          },
        ],
      },
      {
        heading: 'Canva Pro Price in BD — কেন Team Invite সবচেয়ে নিরাপদ?',
        body: 'অন্য কারো শেয়ার্ড অ্যাকাউন্টের পাসওয়ার্ড ব্যবহার করার চেয়ে নিজের ইমেইলে Canva Pro Team Invite নেওয়া অনেক বেশি নিরাপদ ও সুবিধাজনক। একবার ইনভাইট Accept করলেই আপনি Web, Android, iOS এবং Windows/Mac অ্যাপে আগের মতোই নিজের অ্যাকাউন্টে লগইন করে সোশ্যাল মিডিয়া পোস্ট, YouTube থাম্বনেইল, ব্যানার, প্রেজেন্টেশন, সিভি ও ভিডিও এডিট করতে পারবেন—এবং আপনার বানানো সব ডিজাইন একান্তই প্রাইভেট থাকবে।',
      },
    ],
    faqs: [
      {
        q: 'Canva Pro 1 year (12 months) price in BD কতো?',
        a: 'AI BuySelling-এ ১২ মাসের (১ বছর) Canva Pro সাবস্ক্রিপশন মাত্র ৳৪৫০। bKash বা Nagad Send Money করে অর্ডার করতে পারবেন।',
      },
      {
        q: 'Canva Pro কীভাবে অ্যাক্টিভেট হবে এবং পাসওয়ার্ড দিতে হবে কি?',
        a: 'আপনার নিজের ইমেইলে একটি Canva Team Invitation পাঠানো হবে। কোনো পাসওয়ার্ড শেয়ার করার প্রয়োজন নেই—শুধু ইনভাইট লিংকটি Accept করলেই আপনার অ্যাকাউন্ট Pro হয়ে যাবে।',
      },
      {
        q: 'আমার তৈরি ডিজাইনগুলো কি টিমের অন্য কেউ দেখতে পারবে?',
        a: 'না, টিমে জয়েন করলেও আপনার নিজের তৈরি ডিজাইন ও ফোল্ডারগুলো সম্পূর্ণ প্রাইভেট থাকে যতক্ষণ না আপনি নিজে থেকে কারো সাথে শেয়ার করেন।',
      },
      {
        q: 'Canva Pro-তে কী কী ফিচার আনলক থাকবে?',
        a: 'সব Premium Templates, Pro Fonts, Stock Photos/Videos, Background Remover, Magic Resize, Magic Studio AI, Brand Kit এবং ওয়াটারমার্ক-ফ্রি হাই-রেজোলিউশন ডাউনলোড সুবিধা আনলক থাকবে।',
      },
      {
        q: 'অর্ডার করার কতক্ষণের মধ্যে ডেলিভারি পাবো?',
        a: 'সাধারণত ৫–১৫ মিনিটের মধ্যে ফাস্ট ডেলিভারি (দেরি হলে সর্বোচ্চ ১ ঘণ্টা) দেওয়া হয় এবং আপনার WhatsApp ও ইমেইলে Team Invite লিংক পৌঁছে যায়। কোনো টেকনিক্যাল সমস্যা হলে ২৪ ঘণ্টার মধ্যে সমাধান করা হয়।',
      },
      {
        q: 'মোবাইল ও কম্পিউটার সব ডিভাইসে ব্যবহার করা যাবে কি?',
        a: 'হ্যাঁ, অ্যাক্টিভেশনের পর Android, iOS, ওয়েব ব্রাউজার এবং Desktop অ্যাপ—সব জায়গাতেই আপনার নিজের ইমেইল দিয়ে ব্যবহার করতে পারবেন।',
      },
      {
        q: 'এই প্যাকেজের ওয়ারেন্টি কেমন?',
        a: 'এতে Warranty advertised (duration unspecified) সুবিধা রয়েছে। ব্যবহারের সময় কোনো অ্যাক্সেস সমস্যা হলে আপনার Order ID সহ আমাদের WhatsApp (01985481363)-এ মেসেজ দিলে সহায়তা পাবেন।',
      },
    ],
  },
  {
    id: 'vidiq-boost',
    name: 'vidIQ Boost Plan',
    slug: 'vidiq-boost-plan-price-in-bd',
    brandName: 'vidIQ',
    category: 'Video & Editing',
    tagline:
      '1 Month Private Personal Account: Password পরিবর্তনযোগ্য, 100% Official ও Full Warranty।',
    description:
      'Get vidIQ Boost Plan 1 Month Private Personal Account in Bangladesh at only ৳900! 100% official & authentic subscription where you can change the account password, backed by full warranty & support. Unlock YouTube Keyword Research, SEO Score, Daily Video Ideas, Competitor Tracking & Trend Alerts via bKash or Nagad.',
    seoKeywords:
      'vidIQ Boost Plan price in BD, vidIQ Boost 1 month Bangladesh, buy vidIQ Boost bKash, vidIQ private personal account BD, YouTube SEO tool vidIQ Bangladesh',
    seoH1: 'vidIQ Boost Plan 1 Month (Private Account) in Bangladesh',
    seoTitle: 'vidIQ Boost Plan Price in BD (৳900 / 1 Month) – Private Account | AI BuySelling',
    seoDescription:
      'Buy vidIQ Boost Plan 1 Month Private Personal Account in Bangladesh for ৳900 via bKash or Nagad. 100% official, password changeable, full warranty & fast WhatsApp delivery.',
    productTags: [
      'vidIQ Boost Plan price in bd',
      'vidiq boost 1 month private account',
      'buy vidiq boost via bkash nagad',
      'vidiq personal account bangladesh',
      'youtube seo tool vidiq bd',
    ],
    imageUrl: '/assets/aistudio/vidIQ_Boost_Plan_Digital_Storefront_e7884caf.png',
    deliveryTime: STANDARD_DELIVERY_SUMMARY,
    warrantyNote: '100% Official & Authentic · Full Warranty & Support · Password Changeable',
    inStock: true,
    sortOrder: 7,
    features: [
      'Account Type: Personal Private Account (Change password anytime)',
      '100% Official and Authentic vidIQ Boost Plan · 1 Month Validity',
      'YouTube Keyword Research, Real-Time SEO Score & Tag Suggestions',
      'Daily Video Ideas, Competitor Tracking, Trend Alerts & Full Warranty',
    ],
    plans: [
      {
        id: 'vidiq-boost-1m',
        label: '1 Month (Private Personal)',
        duration: '1 Month',
        priceBdt: 900,
        note: 'Personal Account · Password Changeable · 100% Official · Full Warranty',
      },
    ],
    accountSpecs: [
      {
        title: 'vidIQ Boost Plan – 1 Month Private Account Details',
        rows: [
          { label: 'Price', value: '৳900' },
          { label: 'Subscription', value: 'vidIQ Boost Plan · 1 Month' },
          {
            label: 'Account Type',
            value: 'Personal (Private Account)',
            highlight: true,
          },
          {
            label: 'Password Security',
            value: 'You Can Change Account Password',
            highlight: true,
          },
          { label: 'Authenticity', value: '100% Official and Authentic' },
          { label: 'Warranty & Support', value: 'Full Warranty & Support' },
          {
            label: 'YouTube SEO Tools',
            value: 'Keyword Research, SEO Score, AI Title & Tag Generator',
          },
          {
            label: 'Growth Features',
            value: 'Daily Ideas, Competitor Tracking, Trend Alerts & AI Coach',
          },
        ],
      },
    ],
    importantNotices: [
      'Account Type: Dedicated Personal Private Account — not shared with other buyers.',
      'You can change the account password immediately after receiving your login credentials.',
      '100% official and authentic vidIQ Boost Plan subscription with YouTube-safe access.',
      'Full Warranty & Support included for the entire 1-month subscription period.',
    ],
    longDescription: [
      {
        heading: "What's Included in vidIQ Boost Plan (1 Month)",
        body: 'বাংলাদেশের YouTuber, ভিডিও মার্কেটার এবং ফ্রিল্যান্স চ্যানেল ম্যানেজারদের জন্য সবচেয়ে শক্তিশালী YouTube SEO ও চ্যানেল গ্রোথ টুল হলো vidIQ Boost। মাত্র ৳৯০০ টাকায় পাচ্ছেন ১ মাসের প্রাইভেট পার্সোনাল অ্যাকাউন্ট:',
        bullets: [
          {
            label: 'Personal Private Account',
            detail: 'Exclusive individual access; change password anytime.',
          },
          {
            label: '100% Official & Authentic',
            detail: 'Genuine vidIQ Boost subscription with full reliability.',
          },
          {
            label: 'Keyword & Tag Research',
            detail: 'Find low-competition, high-search YouTube keywords.',
          },
          {
            label: 'Daily Video Ideas & AI Coach',
            detail: 'AI-tailored content ideas & title suggestions for your niche.',
          },
          {
            label: 'Competitor & Trend Alerts',
            detail: 'Track rival channels and spot trending topics early.',
          },
          {
            label: 'Full Warranty & Support',
            detail: 'Dedicated WhatsApp assistance (01985481363) throughout the 1-month validity.',
          },
        ],
      },
      {
        heading: 'vidIQ Boost Plan Price in BD — কেন আমাদের Private Account সেরা?',
        body: 'অন্য শেয়ার্ড অ্যাকাউন্টের তুলনায় Personal Private vidIQ Boost অ্যাকাউন্টে আপনার চ্যানেলের সার্চ ডাটা, সেভ করা কিওয়ার্ড ও কম্পিটিটর লিস্ট সম্পূর্ণ আলাদা ও নিরাপদ থাকে। ডেলিভারির পরই আপনি নিজের পাসওয়ার্ড পরিবর্তন করতে পারবেন এবং Web ড্যাশবোর্ড ও vidIQ Chrome Extension-এ লগইন করে প্রতিটি ভিডিও আপলোডের আগে SEO Score, থাম্বনেইল প্রিভিউ ও ট্যাগ অপ্টিমাইজ করতে পারবেন।',
      },
    ],
    faqs: [
      {
        q: 'vidIQ Boost Plan 1 Month price in BD কতো?',
        a: 'AI BuySelling-এ ১ মাসের vidIQ Boost Plan Private Personal অ্যাকাউন্টের মূল্য মাত্র ৳৯০০। কোনো ডলার কার্ড ছাড়াই bKash বা Nagad-এ কিনতে পারবেন।',
      },
      {
        q: 'এটি কি Shared নাকি Personal Private Account?',
        a: 'এটি সম্পূর্ণ একটি Personal Private Account। অন্য কোনো ইউজার এই অ্যাকাউন্ট ব্যবহার করবে না।',
      },
      {
        q: 'ডেলিভারি পাওয়ার পর কি অ্যাকাউন্টের পাসওয়ার্ড পরিবর্তন করা যাবে?',
        a: 'হ্যাঁ, ডেলিভারি পাওয়ার পরপরই আপনি নিজে থেকে vidIQ অ্যাকাউন্টের পাসওয়ার্ড পরিবর্তন করে নিতে পারবেন।',
      },
      {
        q: 'এটি কি 100% Official এবং Authentic সাবস্ক্রিপশন?',
        a: 'হ্যাঁ, এটি 100% Official ও Authentic vidIQ Boost সাবস্ক্রিপশন এবং পুরো ১ মাস জুড়ে Full Warranty & Support পাচ্ছেন।',
      },
      {
        q: 'vidIQ Boost দিয়ে কি বাংলা ও ইংরেজি দুই ধরনের YouTube চ্যানেল গ্রো করা যায়?',
        a: 'অবশ্যই। বাংলা, ইংরেজি বা আন্তর্জাতিক—যেকোনো নিশের YouTube চ্যানেলের জন্য Keyword Research, SEO Score, Daily Ideas এবং Competitor Tracking ব্যবহার করতে পারবেন।',
      },
      {
        q: 'অর্ডার করার কতক্ষণের মধ্যে অ্যাকাউন্ট ডেলিভারি পাবো?',
        a: 'bKash বা Nagad পেমেন্ট ভেরিফিকেশনের পর সাধারণত ৫–১৫ মিনিটের মধ্যে (দেরি হলে সর্বোচ্চ ১ ঘণ্টা) আপনার WhatsApp নম্বরে প্রাইভেট অ্যাকাউন্টের লগইন তথ্য পাঠানো হয় এবং যেকোনো টেকনিক্যাল সমস্যা ২৪ ঘণ্টার মধ্যে সমাধান করা হয়।',
      },
      {
        q: 'ওয়ারেন্টি পিরিয়ডে কোনো সমস্যা হলে কীভাবে সাপোর্ট পাবো?',
        a: 'পুরো ১ মাসের ফুল ওয়ারেন্টি রয়েছে। যেকোনো টেকনিক্যাল বা লগইন সমস্যা হলে আপনার Order ID সহ আমাদের WhatsApp সাপোর্ট (01985481363)-এ মেসেজ দিলে দ্রুত সমাধান পাবেন।',
      },
    ],
  },
];

export const STORE_FAQS = [
  {
    q: 'বাংলাদেশ থেকে কীভাবে পেমেন্ট করবো?',
    a: 'আপনার পছন্দের প্রোডাক্ট ও প্ল্যান সিলেক্ট করে Cart-এ যান। এরপর 01405656871 নম্বরে bKash বা Nagad (Send Money) করে আপনার WhatsApp নম্বর ও পেমেন্ট নম্বর দিয়ে অর্ডার কনফার্ম করুন।',
  },
  {
    q: 'পেমেন্ট করার কতক্ষণের মধ্যে অ্যাকাউন্ট ডেলিভারি পাবো?',
    a: '⚡ Fast Delivery: ৫–১৫ মিনিটের মধ্যেই WhatsApp নম্বরে লগইন অ্যাক্সেস পাঠিয়ে দেওয়া হয় (দেরি হলে সর্বোচ্চ ১ ঘণ্টা)। এছাড়া যেকোনো টেকনিক্যাল সমস্যা ২৪ ঘণ্টার মধ্যে সমাধান করা হয়।',
  },
  {
    q: 'Shared এবং Personal/Private অ্যাকাউন্টের মধ্যে পার্থক্য কী?',
    a: 'Shared অ্যাকাউন্ট হলো কম খরচে ব্যবহৃত শেয়ার্ড স্লট যেখানে নির্ধারিত ব্যবহারের নিয়ম ও ওয়ারেন্টি থাকে। আর Personal/Private অ্যাকাউন্ট হলো সম্পূর্ণ আপনার নিজের জন্য প্রাইভেট ডেডিকেটেড অ্যাক্সেস।',
  },
  {
    q: 'সাবস্ক্রিপশন চলাকালীন কোনো সমস্যা হলে কী করবো?',
    a: 'প্রতিটি সাবস্ক্রিপশনের নির্ধারিত ওয়ারেন্টি ও ব্যবহারের নিয়মাবলী রয়েছে। কোনো লগইন বা অ্যাক্সেস সমস্যা হলে আপনার Order ID সহ আমাদের WhatsApp (01985481363)-এ মেসেজ দিন—দ্রুত সমাধান পাবেন।',
  },
];
