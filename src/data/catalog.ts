import { Product, StoreSettings } from '../types';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  bkashNumber: '01405656871',
  nagadNumber: '01405656871',
  whatsappNumber: '01405656871',
  announcementText:
    '৫–১৫ মিনিটে WhatsApp ডেলিভারি · bKash ও Nagad (Send Money): 01405656871',
  supportHours: 'সকাল ৯:০০ – রাত ১১:৩০ (প্রতিদিন)',
};

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'chatgpt-plus',
    name: 'ChatGPT Plus',
    slug: 'chatgpt-plus',
    category: 'AI Assistants',
    tagline:
      'GPT-4o, ভয়েস মোড, PDF অ্যানালাইসিস ও ইমেজ জেনারেশন—সবকিছু এখন টাকায় (BDT)।',
    description:
      'কোনো আন্তর্জাতিক ডুয়েল-কারেন্সি কার্ড ছাড়াই বাংলাদেশে বসে ChatGPT Plus সাবস্ক্রিপশন কিনুন bKash বা Nagad-এ। GPT-4o, ফাইল ও PDF অ্যানালাইসিস, DALL-E ইমেজ জেনারেশন এবং রিজনিং মডেলের প্রিমিয়াম অ্যাক্সেস পাচ্ছেন Shared Account অথবা Dedicated Personal Account প্ল্যানে।',
    seoKeywords:
      'chatgpt plus subscriptions price in bd, chatgpt plus price in bangladesh, buy chatgpt plus bkash, chatgpt plus nagad bd, chatgpt plus shared account bd',
    seoTitle:
      'ChatGPT Plus Subscriptions Price in BD (৳280) – bKash & Nagad | AI BuySelling',
    seoDescription:
      'Buy ChatGPT Plus subscription in Bangladesh from ৳280/month via bKash or Nagad. Choose Shared Account or Dedicated Personal Account with 5 min–24h WhatsApp delivery.',
    productTags: [
      'chatgpt plus subscriptions price in bd',
      'chatgpt plus price in bangladesh',
      'buy chatgpt plus via bkash',
      'chatgpt plus dedicated personal account bd',
      'chatgpt plus shared account price bd',
    ],
    imageUrl: '/assets/aistudio/ChatGPT_Plus_Premium_Access_Banner_a6938a38.png',
    deliveryTime: '৫ মিনিট – ২৪ ঘণ্টার মধ্যে ডেলিভারি',
    warrantyNote: 'অর্ডার করার আগে বিস্তারিত পড়ে নিন। পারচেজের পর কোনো রিটার্ন বা রিফান্ড নেই।',
    inStock: true,
    sortOrder: 1,
    features: [
      'লেটেস্ট GPT-4o ও প্রিমিয়াম AI রিজনিং মডেলের ফুল অ্যাক্সেস',
      'PDF, Excel, কোড ও ইমেজ আপলোড করে দ্রুত অ্যানালাইসিস',
      'ফাস্ট ও প্রায়োরিটি রেসপন্স স্পিড — পিক আওয়ারেও কোনো দেরি নয়',
      'DALL-E ইমেজ জেনারেশন, ওয়েব ব্রাউজিং ও Custom GPTs সুবিধা',
    ],
    plans: [
      {
        id: 'chatgpt-shared',
        label: 'Shared Account',
        duration: '1 Month',
        priceBdt: 280,
        note: 'Shared Account · 1 Month Validity · Delivery: 5 min – 24 hours',
      },
      {
        id: 'chatgpt-personal',
        label: 'Dedicated Personal Account',
        duration: '1 Month',
        priceBdt: 2200,
        note: 'Dedicated Personal Account · 1 Month Validity · Delivery: 5 min – 24 hours',
      },
    ],
    accountSpecs: [
      {
        title: '1. Shared Account',
        accountType: 'Shared Account',
        subscription: 'ChatGPT Plus',
        validity: '1 Month',
        features: 'Access to premium AI models and features.',
        deliveryTime: 'Within 5 minutes to a maximum of 24 hours.',
      },
      {
        title: '2. Dedicated Personal Account',
        accountType: 'Dedicated Personal Account',
        subscription: 'ChatGPT Plus',
        validity: '1 Month',
        features: 'Access to premium AI models and features.',
        deliveryTime: 'Within 5 minutes to a maximum of 24 hours.',
      },
    ],
    importantNotices: [
      'Shared accounts are used by multiple users.',
      'Personal accounts are dedicated to one customer.',
      'No returns or refunds are accepted after purchase.',
      'Please read the product details carefully before ordering.',
    ],
    longDescription: [
      {
        heading: 'ChatGPT Plus Subscriptions Price in BD — বাংলাদেশে সহজ সমাধান',
        body: 'বাংলাদেশে ফ্রিল্যান্সিং, সফটওয়্যার ডেভেলপমেন্ট, ডিজিটাল মার্কেটিং, কনটেন্ট রাইটিং এবং একাডেমিক রিসার্চের জন্য ChatGPT Plus এখন সবচেয়ে প্রয়োজনীয় AI টুল। আন্তর্জাতিক ডলার কার্ড না থাকায় অনেকেই সরাসরি সাবস্ক্রিপশন নিতে পারেন না। AI BuySelling-এ আপনি মাত্র ৳২৮০ টাকায় Shared Account অথবা ৳২,২০০ টাকায় Dedicated Personal Account নিতে পারবেন সম্পূর্ণ বাংলাদেশি টাকায় (bKash ও Nagad-এর মাধ্যমে)।',
      },
      {
        heading: 'Shared Account vs Dedicated Personal Account — কোনটি আপনার জন্য সেরা?',
        body: 'আপনি যদি বাজেট-ফ্রেন্ডলি খরচে GPT-4o, প্রিমিয়াম AI মডেল ও রিসার্চ ফিচার ব্যবহার করতে চান, তাহলে Shared Account প্ল্যানটি বেছে নিতে পারেন—যেখানে একাধিক ইউজার একসাথে শেয়ার্ড স্লটে অ্যাক্সেস ব্যবহার করেন। আর আপনার প্রজেক্ট যদি সম্পূর্ণ প্রাইভেট হয়, চ্যাট হিস্ট্রি একান্ত ব্যক্তিগত রাখতে চান বা অফিস/টিম ছাড়াই একা ব্যবহার করতে চান, তাহলে Dedicated Personal Account নেওয়া সবচেয়ে নিরাপদ ও নিরবচ্ছিন্ন সমাধান।',
      },
      {
        heading: 'কেন AI BuySelling থেকে ChatGPT Plus নেবেন?',
        body: 'আমাদের অর্ডার প্রসেস সম্পূর্ণ সহজ ও স্বচ্ছ। bKash বা Nagad Send Money করার পর আপনার WhatsApp নম্বর ও পেমেন্ট নম্বর (পূর্ণ নম্বর অথবা শেষ ৪ ডিজিট; TrxID ঐচ্ছিক) দিয়ে অর্ডার কনফার্ম করলেই সাপোর্ট টিম দ্রুত ভেরিফাই করে সাধারণত ৫ মিনিট থেকে সর্বোচ্চ ২৪ ঘণ্টার মধ্যে আপনার WhatsApp-এ অ্যাক্সেস পাঠিয়ে দেয়।',
      },
    ],
    faqs: [
      {
        q: 'ChatGPT Plus subscription price in Bangladesh কতো?',
        a: 'AI BuySelling-এ ১ মাসের ChatGPT Plus Shared Account-এর দাম ৳২৮০ এবং Dedicated Personal Account-এর দাম ৳২,২০০। কোনো লুকানো চার্জ বা ডলার কার্ডের প্রয়োজন নেই।',
      },
      {
        q: 'Shared Account এবং Dedicated Personal Account-এর মধ্যে মূল পার্থক্য কী?',
        a: 'Shared Account একাধিক কাস্টমার শেয়ার করে ব্যবহার করেন, তাই এর দাম অনেক কম। অন্যদিকে Dedicated Personal Account শুধুমাত্র একজন কাস্টমারের জন্যই নির্ধারিত থাকে, ফলে আপনার চ্যাট ও প্রাইভেসি সম্পূর্ণ আলাদা থাকে।',
      },
      {
        q: 'অর্ডার করার পর কত সময়ের মধ্যে ডেলিভারি পাবো?',
        a: 'পেমেন্ট ভেরিফিকেশনের পর সাধারণত ৫ মিনিটের মধ্যেই WhatsApp-এ ডেলিভারি দেওয়া হয়, তবে টেকনিক্যাল বা সার্ভারের ব্যস্ততার কারণে সর্বোচ্চ ২৪ ঘণ্টা পর্যন্ত সময় লাগতে পারে।',
      },
      {
        q: 'পেমেন্ট করার পর কি রিটার্ন বা রিফান্ড পাওয়া যাবে?',
        a: 'না, ডিজিটাল সাবস্ক্রিপশন প্রোডাক্ট হওয়ায় একবার পারচেজ ও ডেলিভারি সম্পন্ন হলে কোনো রিটার্ন বা রিফান্ড গ্রহণ করা হয় না। তাই অর্ডার করার আগে অনুগ্রহ করে Shared এবং Personal প্ল্যানের বিস্তারিত ও Important Notice ভালোভাবে পড়ে নিন।',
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
    category: 'Video & Editing',
    tagline:
      'Watermark ছাড়া 4K ভিডিও এক্সপোর্ট, AI ক্যাপশন ও সব Pro ইফেক্ট আনলক।',
    description:
      'Reels, Shorts ও YouTube ভিডিও এডিটিংকে আরও প্রফেশনাল করতে ব্যবহার করুন CapCut Pro। কোনো Watermark ছাড়াই 4K 60fps ভিডিও এক্সপোর্ট করুন এবং পান সব Pro ট্রানজিশন, AI Auto-Captions, Background Remover, Voice Isolation ও প্রিমিয়াম LUTs—Windows, Mac, Android ও iOS-এ। bKash বা Nagad-এ সহজেই অর্ডার করুন।',
    seoKeywords:
      'CapCut Pro price in Bangladesh, CapCut Pro bKash, buy CapCut Pro BD, CapCut Pro বাংলা',
    imageUrl: '/assets/aistudio/CapCut_Pro_Digital_Editing_Bundle_1a1b61bc.png',
    deliveryTime: '৫–১৫ মিনিটে ডেলিভারি',
    warrantyNote: 'পুরো ১ মাসের জন্য ১০০% Pro ফিচার আনলক গ্যারান্টি।',
    inStock: true,
    sortOrder: 2,
    features: [
      'PC ও মোবাইলে Watermark ছাড়া 4K 60fps এক্সপোর্ট',
      'সব Pro ইফেক্ট, অ্যানিমেশন, ট্রানজিশন ও টেমপ্লেট আনলক',
      'এক ক্লিকে AI Auto-Captions, Noise Reduction ও Cutout',
      'ডেস্কটপ ও স্মার্টফোনে স্মুথলি প্রজেক্ট সিঙ্ক সুবিধা',
    ],
    plans: [
      {
        id: 'capcut-shared',
        label: 'Shared Account',
        duration: '1 Month',
        priceBdt: 300,
        note: 'সিঙ্গেল ডিভাইস অ্যাক্সেস · ফুল Pro আনলক',
      },
      {
        id: 'capcut-personal',
        label: 'Personal Account',
        duration: '1 Month',
        priceBdt: 600,
        note: 'মাল্টি-ডিভাইসের জন্য প্রাইভেট অ্যাকাউন্ট',
      },
    ],
  },
  {
    id: 'descript',
    name: 'Descript',
    slug: 'descript',
    category: 'Video & Editing',
    tagline:
      'Word ডকুমেন্ট এডিট করার মতো সহজেই পডকাস্ট ও ভিডিও এডিট করুন।',
    description:
      'বাংলাদেশের YouTuber, পডকাস্টার ও অনলাইন কোর্স ক্রিয়েটরদের জন্য Descript একটি দারুণ সময়-বাঁচানো টুল। আপনার ভিডিও বা অডিও অটোমেটিক ট্রান্সক্রাইব করে দেবে—ফলে লেখা এডিট করলেই ভিডিও কাট হয়ে যাবে। সাথে পাচ্ছেন Studio Sound নয়েজ রিমুভাল, Filler Word ("um", "uh") রিমুভার ও AI Eye Contact।',
    seoKeywords:
      'Descript subscription Bangladesh, Descript Pro price BD, buy Descript via bKash, Descript বাংলা',
    imageUrl: '/assets/aistudio/Descript_AI_BuySelling_Premium_Access_35d16c66.png',
    deliveryTime: '১০–২০ মিনিটে ডেলিভারি',
    warrantyNote: 'ভেরিফায়েড মাসিক Creator/Pro ওয়ার্কস্পেস ও সাপোর্ট।',
    inStock: true,
    sortOrder: 3,
    features: [
      'AI ট্রান্সক্রিপ্ট দেখে সরাসরি টেক্সট এডিট করে ভিডিও কাট',
      'Studio Sound দিয়ে যেকোনো মাইকের ব্যাকগ্রাউন্ড নয়েজ রিমুভ',
      'এক ক্লিকে Filler Word এবং অপ্রয়োজনীয় নীরবতা ট্রিম',
      'AI Eye Contact ও গ্রিন-স্ক্রিন ছাড়াই ব্যাকগ্রাউন্ড রিমুভ',
    ],
    plans: [
      {
        id: 'descript-monthly',
        label: 'Pro / Creator Plan',
        duration: '1 Month',
        priceBdt: 1700,
        note: 'ভিডিও ও পডকাস্ট প্রোডাকশনের ফুল মাসিক প্যাকেজ',
      },
    ],
  },
  {
    id: 'elevenlabs',
    name: 'ElevenLabs',
    slug: 'elevenlabs',
    category: 'Voice & Audio',
    tagline:
      '১৩১,০০০ ক্রেডিটসহ মানুষের মতো ন্যাচারাল AI ভয়েসওভার ও ডাবিং।',
    description:
      'Faceless YouTube চ্যানেল, ডকুমেন্টারি, বিজ্ঞাপন ও অডিওবুকের জন্য একদম মানুষের মতো প্রাণবন্ত AI ভয়েস তৈরি করুন ElevenLabs দিয়ে। এই মাসিক প্ল্যানে পাচ্ছেন ১৩১,০০০ ক্যারেক্টার ক্রেডিট, ইনস্ট্যান্ট ভয়েস ক্লোনিং, ইমোশন কন্ট্রোল এবং ২৯+ ভাষায় ডাবিং সুবিধা—পেমেন্ট করুন bKash বা Nagad-এ।',
    seoKeywords:
      'ElevenLabs price in Bangladesh, ElevenLabs 131k credits bKash, AI voiceover BD, ElevenLabs বাংলা',
    imageUrl: '/assets/aistudio/ElevenLabs_AI_Voice_Promotion_eaad8036.png',
    deliveryTime: '১০–২০ মিনিটে ডেলিভারি',
    warrantyNote: 'WhatsApp ডেলিভারির আগে ১৩১k ক্রেডিট ব্যালেন্স ভেরিফায়েড।',
    inStock: true,
    sortOrder: 4,
    features: [
      'প্রতি মাসে ১৩১,০০০ ক্যারেক্টার ক্রেডিট (~২+ ঘণ্টা অডিও)',
      'ইনস্ট্যান্ট ও প্রফেশনাল AI ভয়েস ক্লোনিং সুবিধা',
      '২৯+ ভাষায় ন্যাচারাল ভয়েস ও ইমোশন কন্ট্রোল',
      'YouTube, Reels ও ক্লায়েন্ট কাজের কমার্শিয়াল রাইটস',
    ],
    plans: [
      {
        id: 'elevenlabs-131k',
        label: '131k Credits Plan',
        duration: '1 Month',
        priceBdt: 1600,
        note: '১৩১,০০০ মাসিক ভয়েস জেনারেশন ক্রেডিটসহ',
      },
    ],
  },
];

export const STORE_FAQS = [
  {
    q: 'বাংলাদেশ থেকে কীভাবে পেমেন্ট করবো?',
    a: 'আপনার পছন্দের প্রোডাক্ট ও প্ল্যান সিলেক্ট করে Cart-এ যান। এরপর 01405656871 নম্বরে bKash বা Nagad (Send Money) করে আপনার WhatsApp নম্বর, সেন্ডার নম্বর এবং TrxID দিয়ে অর্ডার কনফার্ম করুন।',
  },
  {
    q: 'পেমেন্ট করার কতক্ষণের মধ্যে অ্যাকাউন্ট ডেলিভারি পাবো?',
    a: 'আমাদের সাপোর্ট আওয়ারে (সকাল ৯:০০ – রাত ১১:৩০) TrxID যাচাইয়ের পর সাধারণত ৫ থেকে ১৫ মিনিটের মধ্যে আপনার WhatsApp নম্বরে লগইন অ্যাক্সেস পাঠিয়ে দেওয়া হয়। Track Order পেজ থেকেও লাইভ স্ট্যাটাস দেখতে পারবেন।',
  },
  {
    q: 'Shared এবং Personal অ্যাকাউন্টের মধ্যে পার্থক্য কী?',
    a: 'Shared অ্যাকাউন্ট হলো কম খরচে ব্যবহৃত শেয়ার্ড স্লট যেখানে নির্ধারিত লগইন নিয়ম ও ফুল ওয়ারেন্টি থাকে। আর Personal অ্যাকাউন্ট হলো সম্পূর্ণ আপনার নিজের জন্য প্রাইভেট ডেডিকেটেড অ্যাক্সেস।',
  },
  {
    q: 'সাবস্ক্রিপশন চলাকালীন কোনো সমস্যা হলে কী করবো?',
    a: 'আমাদের প্রতিটি সাবস্ক্রিপশনে ফুল-মান্থ ওয়ারেন্টি রয়েছে। কোনো লগইন বা অ্যাক্সেস সমস্যা হলে আপনার Order ID সহ আমাদের WhatsApp-এ মেসেজ দিন—দ্রুত সমাধান বা রিপ্লেসমেন্ট পাবেন।',
  },
];
