import { ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { Product, ProductPlan, ProductRatingSummary } from '../types';
import { formatRatingBn, toBanglaNumber } from '../utils/reviews';
import { StarDisplay } from './StarRating';

interface ProductCardProps {
  product: Product;
  ratingSummary?: ProductRatingSummary;
  onSelectProduct: (product: Product, selectedPlan: ProductPlan) => void;
  onViewReviews?: (product: Product) => void;
  onQuickAdd: (product: Product, selectedPlan: ProductPlan) => void;
}

export function ProductCard({
  product,
  ratingSummary,
  onSelectProduct,
  onViewReviews,
  onQuickAdd,
}: ProductCardProps) {
  const [selectedPlanId, setSelectedPlanId] = useState(
    product.plans[0]?.id || '',
  );
  const [imgFailed, setImgFailed] = useState(false);

  const selectedPlan =
    product.plans.find((p) => p.id === selectedPlanId) || product.plans[0];

  const productHref = `/product/${product.slug}`;
  const hasRealReviews = Boolean(ratingSummary && ratingSummary.count > 0);

  return (
    <article className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <a
        href={productHref}
        onClick={(e) => {
          e.preventDefault();
          onSelectProduct(product, selectedPlan);
        }}
        className="relative aspect-[4/3] w-full bg-slate-950 overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-600 block"
      >
        {!imgFailed ? (
          <img
            src={product.imageUrl}
            alt={`${product.name} Bangladesh subscription`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center p-4 sm:p-6">
            <span className="text-sm sm:text-lg font-bold text-slate-700 text-center">
              {product.name}
            </span>
          </div>
        )}
      </a>

      <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between gap-3 sm:gap-4">
        <div>
          <div className="flex items-center justify-between gap-1.5 text-[11px] sm:text-xs text-slate-500 mb-1.5">
            <span className="truncate">{product.category}</span>
            <span
              className={`shrink-0 font-medium ${
                product.inStock ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {product.inStock ? 'In Stock' : 'Out of Stock'}
            </span>
          </div>

          <a
            href={productHref}
            onClick={(e) => {
              e.preventDefault();
              onSelectProduct(product, selectedPlan);
            }}
            className="text-left cursor-pointer group block w-full"
          >
            <h3 className="text-sm sm:text-base font-semibold text-slate-900 group-hover:text-emerald-700 transition-colors leading-snug line-clamp-1">
              {product.name}
            </h3>
          </a>

          <a
            href={`${productHref}#reviews`}
            onClick={(e) => {
              e.preventDefault();
              if (onViewReviews) {
                onViewReviews(product);
              } else {
                onSelectProduct(product, selectedPlan);
              }
            }}
            className="mt-1 inline-flex flex-wrap items-center gap-1 text-[11px] sm:text-xs text-slate-600 hover:text-emerald-700 transition-colors cursor-pointer"
          >
            {hasRealReviews && ratingSummary ? (
              <>
                <StarDisplay rating={ratingSummary.average} size="xs" />
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatRatingBn(ratingSummary.average)}
                </span>
                <span className="text-slate-500">
                  ({toBanglaNumber(ratingSummary.count)}টি রিভিউ)
                </span>
              </>
            ) : (
              <>
                <StarDisplay rating={0} size="xs" />
                <span className="text-slate-500 hover:text-emerald-700 underline-offset-2 hover:underline">
                  রিভিউ দেখুন
                </span>
              </>
            )}
          </a>

          <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed mt-1 line-clamp-2">
            {product.tagline}
          </p>

          {product.plans.length > 1 ? (
            <div
              className="mt-3 grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg"
              role="group"
              aria-label={`Select plan for ${product.name}`}
            >
              {product.plans.map((plan, idx) => {
                const isSelected = plan.id === selectedPlan?.id;
                const spanFull = product.plans.length === 3 && idx === 2;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={`px-1 sm:px-2 py-1.5 text-[10px] sm:text-[11px] font-medium rounded-md transition-colors leading-tight text-center cursor-pointer ${
                      spanFull ? 'col-span-2' : ''
                    } ${
                      isSelected
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {plan.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="mt-3 text-[11px] sm:text-xs text-slate-500 font-medium truncate">
              {selectedPlan?.label} <span aria-hidden="true">·</span>{' '}
              {selectedPlan?.duration}
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-slate-100 space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-base sm:text-lg font-bold text-slate-900 tabular-nums font-mono">
              ৳{selectedPlan?.priceBdt.toLocaleString('en-US')}
            </p>
            <p className="text-[11px] sm:text-xs text-slate-500 whitespace-nowrap">
              প্রতি {selectedPlan?.duration}
            </p>
          </div>

          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-1.5 sm:gap-2">
            <a
              href={productHref}
              onClick={(e) => {
                e.preventDefault();
                onSelectProduct(product, selectedPlan);
              }}
              className="inline-flex items-center justify-center px-2.5 sm:px-3 py-2 min-h-[36px] sm:min-h-[38px] text-[11px] sm:text-xs font-medium text-slate-700 border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              বিস্তারিত
            </a>
            <button
              type="button"
              disabled={!product.inStock}
              onClick={() => onQuickAdd(product, selectedPlan)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 min-h-[36px] sm:min-h-[38px] bg-slate-900 hover:bg-emerald-600 disabled:bg-slate-300 text-white text-[11px] sm:text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
            >
              <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
              <span>Add to Cart</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
