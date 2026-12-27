import { Check, ShieldCheck, ShoppingCart, X, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { STANDARD_DELIVERY_LINES } from '../data/catalog';
import { Product, ProductPlan } from '../types';

interface ProductModalProps {
  product: Product | null;
  initialPlan: ProductPlan | null;
  onClose: () => void;
  onAddToCart: (product: Product, plan: ProductPlan) => void;
  onBuyNow: (product: Product, plan: ProductPlan) => void;
}

export function ProductModal({
  product,
  initialPlan,
  onClose,
  onAddToCart,
  onBuyNow,
}: ProductModalProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedPlanId(initialPlan?.id || product.plans[0]?.id || '');
      setImgFailed(false);
    }
  }, [product, initialPlan]);

  if (!product) return null;

  const selectedPlan =
    product.plans.find((p) => p.id === selectedPlanId) || product.plans[0];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-4xl w-full overflow-hidden my-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="text-xs text-slate-500">
            {product.category} <span aria-hidden="true">·</span>{' '}
            {product.deliveryTime}
          </div>
          <button
            type="button"
            aria-label="Close product details"
            onClick={onClose}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 bg-slate-950 flex flex-col justify-between">
            <div className="aspect-[4/3] w-full overflow-hidden bg-slate-950">
              {!imgFailed ? (
                <img
                  src={product.imageUrl}
                  alt={`${product.name} Bangladesh subscription`}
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
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{product.warrantyNote}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Zap className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  bKash বা Nagad-এ Send Money করুন · সরাসরি WhatsApp-এ অ্যাক্সেস ডেলিভারি (01985481363)
                </span>
              </div>
            </div>
          </div>

          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <h2
                id="pdp-title"
                className="text-2xl font-bold text-slate-900 mb-2"
              >
                {product.name}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-3">
                {product.description}
              </p>

              <div className="mb-5 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs text-slate-700 space-y-1">
                {STANDARD_DELIVERY_LINES.map((line) => (
                  <p key={line} className="font-medium">
                    {line}
                  </p>
                ))}
              </div>

              <div className="mb-6">
                <p className="text-xs font-semibold text-slate-900 mb-2.5">
                  যা যা থাকছে (Included Features)
                </p>
                <ul className="space-y-2">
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
                <p className="text-xs font-semibold text-slate-900 mb-2.5">
                  প্ল্যান সিলেক্ট করুন (Select Plan)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {product.plans.map((plan, idx) => {
                    const active = plan.id === selectedPlan?.id;
                    const spanFull = product.plans.length === 3 && idx === 2;
                    return (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => setSelectedPlanId(plan.id)}
                        className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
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
                          <span className="text-sm font-bold font-mono tabular-nums text-emerald-700">
                            ৳{plan.priceBdt.toLocaleString('en-US')}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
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
                  মোট মূল্য (Total Price)
                </span>
                <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                  ৳{selectedPlan?.priceBdt.toLocaleString('en-US')}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={() => {
                    onAddToCart(product, selectedPlan);
                    onClose();
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] border border-slate-300 hover:border-slate-400 text-slate-800 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>
                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={() => {
                    onBuyNow(product, selectedPlan);
                    onClose();
                  }}
                  className="px-5 py-2.5 min-h-[44px] bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                >
                  Buy Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
