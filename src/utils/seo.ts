import { Product, ProductRatingSummary } from '../types';

const SITE_ORIGIN = 'https://aibuyselling.com';
const DEFAULT_TITLE =
  'AI BuySelling – ChatGPT Plus, CapCut Pro, ElevenLabs & Descript BD';
const DEFAULT_DESCRIPTION =
  'বাংলাদেশে সহজেই bKash ও Nagad-এ কিনুন ChatGPT Plus, CapCut Pro, Descript ও ElevenLabs সাবস্ক্রিপশন। ৫–১৫ মিনিটে দ্রুত WhatsApp ডেলিভারি ও ফুল-মান্থ ওয়ারেন্টি।';
const DEFAULT_KEYWORDS =
  'AI BuySelling, chatgpt plus subscriptions price in bd, CapCut Pro Subscription in bd, Canva Pro price in BD, vidIQ Boost Plan price in BD, Google AI Pro Price in Bangladesh, descript reseller in bangladesh, descript price in bd, elevenlabs price in bangladesh, elevenlabs creator plan in bd, ডিজিটাল প্রোডাক্ট বাংলাদেশ';
const DEFAULT_IMAGE = `${SITE_ORIGIN}/assets/aistudio/Bangladesh_Digital_Subscription_Marketplace_c1eb78b4.png`;

function setMetaTag(
  attr: 'name' | 'property',
  key: string,
  content: string,
): void {
  let el = document.querySelector<HTMLMetaElement>(
    `meta[${attr}="${key}"]`,
  );
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(url: string): void {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function setDynamicSchema(schemaObject: Record<string, unknown> | null): void {
  const id = 'dynamic-seo-schema';
  const existing = document.getElementById(id);
  if (!schemaObject) {
    if (existing) existing.remove();
    return;
  }
  const script =
    existing instanceof HTMLScriptElement
      ? existing
      : document.createElement('script');
  script.id = id;
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(schemaObject);
  if (!existing) {
    document.head.appendChild(script);
  }
}

export function applySeoForRoute(options: {
  view: 'store' | 'product' | 'track' | 'admin' | 'review';
  product?: Product | null;
  ratingSummary?: ProductRatingSummary | null;
}): void {
  const { view, product, ratingSummary } = options;

  if (view === 'admin') {
    document.title = 'Admin Dashboard | AI BuySelling';
    setMetaTag('name', 'robots', 'noindex, nofollow');
    setDynamicSchema(null);
    return;
  }

  if (view === 'review') {
    document.title = 'রিভিউ দিন | AI BuySelling';
    setMetaTag('name', 'robots', 'noindex, nofollow');
    setDynamicSchema(null);
    return;
  }

  setMetaTag('name', 'robots', 'index, follow');

  if (view === 'track') {
    const url = `${SITE_ORIGIN}/track`;
    const title = 'Track Order Status | AI BuySelling Bangladesh';
    const desc =
      'Check live bKash and Nagad order verification and WhatsApp delivery status for your ChatGPT Plus, CapCut Pro, Descript, or ElevenLabs subscription.';
    document.title = title;
    setMetaTag('name', 'description', desc);
    setMetaTag('name', 'keywords', DEFAULT_KEYWORDS);
    setCanonical(url);
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:url', url);
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', desc);
    setMetaTag('property', 'og:image', DEFAULT_IMAGE);
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', desc);
    setMetaTag('name', 'twitter:image', DEFAULT_IMAGE);
    setDynamicSchema(null);
    return;
  }

  if (view === 'product' && product) {
    const productUrl = `${SITE_ORIGIN}/product/${product.slug}`;
    const prices = product.plans.map((p) => p.priceBdt);
    const lowPrice = Math.min(...prices);
    const highPrice = Math.max(...prices);

    const title =
      product.seoTitle ||
      `${product.name} Subscription Price in BD (৳${lowPrice}) | AI BuySelling`;
    const desc =
      product.seoDescription ||
      `${product.description.slice(0, 155)}`.trim();
    const keywords = product.productTags?.length
      ? `${product.productTags.join(', ')}, ${product.seoKeywords}`
      : product.seoKeywords;
    const imageUrl = product.imageUrl.startsWith('http')
      ? product.imageUrl
      : `${SITE_ORIGIN}${product.imageUrl}`;

    document.title = title;
    setMetaTag('name', 'description', desc);
    setMetaTag('name', 'keywords', keywords);
    setCanonical(productUrl);
    setMetaTag('property', 'og:type', 'product');
    setMetaTag('property', 'og:url', productUrl);
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', desc);
    setMetaTag('property', 'og:image', imageUrl);
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', desc);
    setMetaTag('name', 'twitter:image', imageUrl);

    const additionalProperties =
      product.accountSpecs?.[0]?.rows?.map((row) => ({
        '@type': 'PropertyValue',
        name: row.label,
        value: row.value,
      })) || [];

    const graph: Record<string, unknown>[] = [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: `${SITE_ORIGIN}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: product.category,
            item: `${SITE_ORIGIN}/#catalog`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: product.name,
            item: productUrl,
          },
        ],
      },
      {
        '@type': 'Product',
        name: product.seoH1 || `${product.name} Subscription`,
        url: productUrl,
        image: imageUrl,
        description: desc,
        sku: product.id,
        category: product.category,
        brand: {
          '@type': 'Brand',
          name: product.brandName || product.name.split(' ')[0] || 'AI BuySelling',
        },
        ...(additionalProperties.length > 0
          ? { additionalProperty: additionalProperties }
          : {}),
        ...(ratingSummary && ratingSummary.count > 0
          ? {
              aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: ratingSummary.average.toFixed(1),
                reviewCount: String(ratingSummary.count),
                bestRating: '5',
                worstRating: '1',
              },
            }
          : {}),
        offers:
          product.plans.length > 1
            ? {
                '@type': 'AggregateOffer',
                url: productUrl,
                priceCurrency: 'BDT',
                lowPrice: String(lowPrice),
                highPrice: String(highPrice),
                offerCount: String(product.plans.length),
                availability: product.inStock
                  ? 'https://schema.org/InStock'
                  : 'https://schema.org/OutOfStock',
              }
            : {
                '@type': 'Offer',
                url: productUrl,
                priceCurrency: 'BDT',
                price: String(lowPrice),
                availability: product.inStock
                  ? 'https://schema.org/InStock'
                  : 'https://schema.org/OutOfStock',
              },
      },
    ];

    if (product.faqs && product.faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: product.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.a,
          },
        })),
      });
    }

    setDynamicSchema({
      '@context': 'https://schema.org',
      '@graph': graph,
    });
    return;
  }

  // Default Home Storefront
  document.title = DEFAULT_TITLE;
  setMetaTag('name', 'description', DEFAULT_DESCRIPTION);
  setMetaTag('name', 'keywords', DEFAULT_KEYWORDS);
  setCanonical(`${SITE_ORIGIN}/`);
  setMetaTag('property', 'og:type', 'website');
  setMetaTag('property', 'og:url', `${SITE_ORIGIN}/`);
  setMetaTag(
    'property',
    'og:title',
    'AI BuySelling – বাংলাদেশের বিশ্বস্ত AI ও Creator Subscription স্টোর',
  );
  setMetaTag(
    'property',
    'og:description',
    'কার্ড ছাড়াই bKash ও Nagad দিয়ে কিনুন ChatGPT Plus, CapCut Pro, Descript এবং ElevenLabs। দ্রুত WhatsApp ডেলিভারি।',
  );
  setMetaTag('property', 'og:image', DEFAULT_IMAGE);
  setMetaTag('name', 'twitter:title', DEFAULT_TITLE);
  setMetaTag(
    'name',
    'twitter:description',
    'বাংলাদেশে bKash ও Nagad-এ কিনুন ChatGPT Plus, CapCut Pro, Descript ও ElevenLabs সাবস্ক্রিপশন।',
  );
  setMetaTag('name', 'twitter:image', DEFAULT_IMAGE);
  setDynamicSchema(null);
}
