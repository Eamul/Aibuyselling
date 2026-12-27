import { User } from 'firebase/auth';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { STANDARD_DELIVERY_LINES } from '../data/catalog';
import {
  Product,
  ProductPlan,
  ProductRatingSummary,
  ReviewRecord,
} from '../types';
import { formatRatingBn, toBanglaNumber } from '../utils/reviews';
import { ProductReviewsSection } from './ProductReviewsSection';
import { StarDisplay } from './StarRating';

interface ProductDetailViewProps {
  product: Product;
  whatsappNumber: string;
  initialPlan: ProductPlan | null;
  relatedProducts: Product[];
  reviews: ReviewRecord[];
  ratingSummary?: ProductRatingSummary;
  reviewsLoading: boolean;
  user: User | null;
  onRefreshReviews: () => Promise<void>;
  onBackToStore: () => void;
  onSelectRelated: (product: Product) => void;
  onAddToCart: (product: Product, plan: ProductPlan) => void;
  onBuyNow: (product: Product, plan: ProductPlan) => void;
}

export function ProductDetailView({
  product,
  whatsappNumber,
  initialPlan,
  relatedProducts,
  reviews,
  ratingSummary,
  reviewsLoading,
  user,
  onRefreshReviews,
  onBackToStore,
  onSelectRelated,
  onAddToCart,
  onBuyNow,
}: ProductDetailViewProps) {
  const cleanWa = whatsappNumber.replace(/[^0-9]/g, '');
  const waHref = `https://wa.me/${cleanWa.startsWith('88') ? cleanWa : `88${cleanWa}`}`;
  const [selectedPlanId, setSelectedPlanId] = useState<string>(
    initialPlan?.id || product.plans[0]?.id || '',
  );
  const [imgFailed, setImgFailed] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    setSelectedPlanId(initialPlan?.id || product.plans[0]?.id || '');
    setImgFailed(false);
    setOpenFaqIndex(0);
    setAddedFeedback(false);
    if (window.location.hash === '#reviews') {
      setTimeout(() => {
        document
          .getElementById('reviews')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }
  }, [product, initialPlan]);

  const selectedPlan =
    product.plans.find((p) => p.id === selectedPlanId) || product.plans[0];

  const handleAdd = () => {
    if (!selectedPlan) return;
    onAddToCart(product, selectedPlan);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <article className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      {/* Breadcrumb + Back Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500"
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onBackToStore();
            }}
            className="hover:text-emerald-700 transition-colors"
          >
            Home
          </a>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span>{product.category}</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-medium text-slate-900">{product.name}</span>
        </nav>

        <button
          type="button"
          onClick={onBackToStore}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>সব সাবস্ক্রিপশন দেখুন</span>
        </button>
      </div>

      {/* Main Product Hero Card */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 bg-slate-950 flex flex-col justify-between">
          <div className="aspect-[4/3] w-full overflow-hidden bg-slate-950">
            {!imgFailed ? (
              <img
                src={product.imageUrl}
                alt={`${product.name} Bangladesh subscription price bKash Nagad`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-6 text-white font-bold">
                {product.name}
              </div>
            )}
          </div>

          <div className="p-6 border-t border-slate-800 bg-slate-900 space-y-3 text-xs text-slate-300 flex-1 flex flex-col justify-center">
            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                {STANDARD_DELIVERY_LINES.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Zap className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                bKash ও Nagad (Send Money) পেমেন্ট · সরাসরি WhatsApp-এ ডেলিভারি (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono font-semibold text-emerald-400 hover:underline"
                >
                  {whatsappNumber}
                </a>
                )
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{product.warrantyNote}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="text-xs font-medium text-emerald-700">
                {product.category}
              </span>
              <span
                className={`text-xs font-semibold ${
                  product.inStock ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {product.inStock ? 'In Stock' : 'Out of Stock'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">
              {product.seoH1 || `${product.name} Subscription in Bangladesh`}
            </h1>

            <a
              href="#reviews"
              onClick={(e) => {
                e.preventDefault();
                document
                  .getElementById('reviews')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="mb-3 inline-flex items-center gap-1.5 text-xs sm:text-sm text-slate-600 hover:text-emerald-700 transition-colors cursor-pointer"
            >
              {ratingSummary && ratingSummary.count > 0 ? (
                <>
                  <StarDisplay rating={ratingSummary.average} size="sm" />
                  <span className="font-bold text-slate-900 tabular-nums">
                    {formatRatingBn(ratingSummary.average)}
                  </span>
                  <span>
                    ({toBanglaNumber(ratingSummary.count)}টি রিভিউ)
                  </span>
                </>
              ) : (
                <>
                  <StarDisplay rating={0} size="sm" />
                  <span className="hover:underline underline-offset-2">
                    ক্রেতাদের রিভিউ দেখুন
                  </span>
                </>
              )}
            </a>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-4">
              {product.description}
            </p>

            <div
              aria-label="Delivery Time"
              className="mb-6 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-xs sm:text-sm text-slate-700 space-y-1"
            >
              {STANDARD_DELIVERY_LINES.map((line) => (
                <p key={line} className="font-medium leading-relaxed">
                  {line}
                </p>
              ))}
            </div>

            <div className="mb-6">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-3">
                Included Features
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {product.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2 text-sm text-slate-700"
                  >
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-3">
                Select Account Plan
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {product.plans.map((plan, idx) => {
                  const active = plan.id === selectedPlan?.id;
                  const spanFull = product.plans.length === 3 && idx === 2;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setSelectedPlanId(plan.id)}
                      className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                        spanFull ? 'sm:col-span-2' : ''
                      } ${
                        active
                          ? 'border-emerald-600 bg-emerald-50/60'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900">
                          {plan.label}
                        </span>
                        <span className="text-base font-bold font-mono tabular-nums text-emerald-700">
                          ৳{plan.priceBdt.toLocaleString('en-US')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1.5">
                        {plan.duration} · {plan.note}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs text-slate-500 block">
                মোট মূল্য ({selectedPlan?.label})
              </span>
              <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900">
                ৳{selectedPlan?.priceBdt.toLocaleString('en-US')}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={!product.inStock}
                onClick={handleAdd}
                className="inline-flex items-center gap-2 px-4 py-3 min-h-[44px] border border-slate-300 hover:border-slate-400 text-slate-800 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>Added to Cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4" />
                    <span>Add to Cart</span>
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={!product.inStock}
                onClick={() => selectedPlan && onBuyNow(product, selectedPlan)}
                className="px-6 py-3 min-h-[44px] bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                Buy Now
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Account Type & Plan Specifications */}
      {product.accountSpecs && product.accountSpecs.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              {product.name} Subscription Details &amp; Specifications
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              অর্ডার করার আগে আপনার প্রয়োজন অনুযায়ী অ্যাকাউন্ট টাইপ, ফিচার ও শর্তাবলী দেখে নিন।
            </p>
          </div>

          <div
            className={`grid grid-cols-1 gap-5 ${
              product.accountSpecs.length >= 3
                ? 'md:grid-cols-2 lg:grid-cols-3'
                : product.accountSpecs.length === 2
                  ? 'md:grid-cols-2'
                  : ''
            }`}
          >
            {product.accountSpecs.map((spec) => {
              const rows = spec.rows?.length
                ? spec.rows
                : [
                    spec.accountType
                      ? { label: 'Account Type', value: spec.accountType }
                      : null,
                    spec.subscription
                      ? { label: 'Subscription', value: spec.subscription }
                      : null,
                    spec.validity
                      ? { label: 'Validity', value: spec.validity }
                      : null,
                    spec.features
                      ? { label: 'Features', value: spec.features }
                      : null,
                    spec.deliveryTime
                      ? {
                          label: 'Delivery Time',
                          value: spec.deliveryTime,
                          highlight: true,
                        }
                      : null,
                  ].filter((r): r is NonNullable<typeof r> => r !== null);

              return (
                <div
                  key={spec.title}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                >
                  <h3 className="text-lg font-bold text-slate-900">
                    {spec.title}
                  </h3>
                  <dl
                    className={`text-sm ${
                      product.accountSpecs!.length === 1
                        ? 'grid grid-cols-1 md:grid-cols-2 md:gap-x-8 divide-y md:divide-y-0 border-t border-slate-100'
                        : 'divide-y divide-slate-100'
                    }`}
                  >
                    {rows.map((row) => (
                      <div
                        key={row.label}
                        className={`py-2.5 flex justify-between gap-4 ${
                          product.accountSpecs!.length === 1
                            ? 'md:border-b md:border-slate-100'
                            : ''
                        }`}
                      >
                        <dt className="font-medium text-slate-500 shrink-0">
                          {row.label}
                        </dt>
                        <dd
                          className={`text-right ${
                            row.highlight
                              ? 'text-emerald-700 font-semibold'
                              : 'font-semibold text-slate-900'
                          }`}
                        >
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Important Notice */}
      {product.importantNotices && product.importantNotices.length > 0 && (
        <section className="bg-amber-50/70 border border-amber-200 rounded-xl p-6">
          <div className="flex items-center gap-2.5 mb-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" />
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Important Notice
            </h2>
          </div>
          <ul className="space-y-2 text-sm text-slate-800 list-disc list-inside">
            {product.importantNotices.map((notice) => (
              <li key={notice}>{notice}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Long SEO Product Guide + FAQs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {product.longDescription && product.longDescription.length > 0 && (
          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            {product.longDescription.map((sec) => (
              <div key={sec.heading} className="space-y-3">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                  {sec.heading}
                </h2>
                <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                  {sec.body}
                </p>
                {sec.bullets && sec.bullets.length > 0 && (
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    {sec.bullets.map((item) => (
                      <li
                        key={item.label}
                        className="flex items-start gap-2 text-sm text-slate-700 bg-slate-50/80 border border-slate-100 rounded-lg px-3 py-2"
                      >
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          <strong className="font-semibold text-slate-900">
                            {item.label}:
                          </strong>{' '}
                          {item.detail}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </section>
        )}

        {product.faqs && product.faqs.length > 0 && (
          <section
            className={`${
              product.longDescription?.length ? 'lg:col-span-5' : 'lg:col-span-12'
            } space-y-4`}
          >
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              {product.name} FAQ (প্রশ্ন ও উত্তর)
            </h2>
            <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
              {product.faqs.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={faq.q}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-50/70 transition-colors"
                    >
                      <span className="text-sm font-semibold text-slate-900">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Product Tags */}
      {product.productTags && product.productTags.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-xl px-6 py-4 flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 mr-1">
            <Tag className="w-3.5 h-3.5 text-emerald-600" />
            <span>Product Tags:</span>
          </span>
          {product.productTags.map((tag, idx) => (
            <span key={tag}>
              <span className="text-slate-700 font-medium">{tag}</span>
              {idx < product.productTags!.length - 1 && (
                <span className="text-slate-300 ml-2">·</span>
              )}
            </span>
          ))}
        </section>
      )}

      {/* Customer Reviews Section */}
      <ProductReviewsSection
        product={product}
        reviews={reviews}
        loading={reviewsLoading}
        user={user}
        onRefreshReviews={onRefreshReviews}
      />

      {/* Related Subscriptions */}
      {relatedProducts.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-slate-200">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            অন্যান্য জনপ্রিয় সাবস্ক্রিপশনসমূহ
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-5">
            {relatedProducts.map((rel) => {
              const lowest = Math.min(...rel.plans.map((p) => p.priceBdt));
              return (
                <a
                  key={rel.id}
                  href={`/product/${rel.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectRelated(rel);
                  }}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:-translate-y-0.5 hover:shadow-md transition-all"
                >
                  <div className="aspect-[4/3] w-full bg-slate-950 overflow-hidden">
                    <img
                      src={rel.imageUrl}
                      alt={`${rel.name} Bangladesh`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3 sm:p-4">
                    <p className="text-[11px] text-slate-500">{rel.category}</p>
                    <h3 className="text-sm sm:text-base font-semibold text-slate-900 mt-0.5">
                      {rel.name}
                    </h3>
                    <p className="text-sm font-bold font-mono text-emerald-700 mt-1.5">
                      From ৳{lowest.toLocaleString('en-US')}
                    </p>
                  </div>
                </a>
              );
            })}
          </div>
        </section>
      )}
    </article>
  );
}
