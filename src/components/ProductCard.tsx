import { ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { Product, ProductPlan } from '../types';

interface ProductCardProps {
  product: Product;
  onSelectProduct: (product: Product, selectedPlan: ProductPlan) => void;
  onQuickAdd: (product: Product, selectedPlan: ProductPlan) => void;
}

export function ProductCard({
  product,
  onSelectProduct,
  onQuickAdd,
}: ProductCardProps) {
  const [selectedPlanId, setSelectedPlanId] = useState(
    product.plans[0]?.id || '',
  );
  const [imgFailed, setImgFailed] = useState(false);

  const selectedPlan =
    product.plans.find((p) => p.id === selectedPlanId) || product.plans[0];

  return (
    <article className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <button
        type="button"
        onClick={() => onSelectProduct(product, selectedPlan)}
        className="relative aspect-[4/3] w-full bg-[#ECEAE4] overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-600"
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
          <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center p-6">
            <span className="text-lg font-bold text-slate-700">
              {product.name}
            </span>
          </div>
        )}
      </button>

      <div className="p-6 flex flex-col flex-1 justify-between gap-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
            <span>
              {product.category} <span aria-hidden="true">·</span>{' '}
              {product.deliveryTime}
            </span>
            <span
              className={
                product.inStock
                  ? 'text-emerald-700 font-medium'
                  : 'text-rose-700 font-medium'
              }
            >
              {product.inStock ? 'In Stock' : 'Out of Stock'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onSelectProduct(product, selectedPlan)}
            className="text-left cursor-pointer group"
          >
            <h3 className="text-lg font-semibold text-slate-900 group-hover:text-emerald-700 transition-colors">
              {product.name}
            </h3>
          </button>

          <p className="text-sm text-slate-600 leading-relaxed mt-1.5 line-clamp-2">
            {product.tagline}
          </p>

          {product.plans.length > 1 ? (
            <div
              className="mt-4 flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg"
              role="group"
              aria-label={`Select plan for ${product.name}`}
            >
              {product.plans.map((plan) => {
                const isSelected = plan.id === selectedPlan?.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
            <div className="mt-4 text-xs text-slate-500 font-medium">
              {selectedPlan?.label} <span aria-hidden="true">·</span>{' '}
              {selectedPlan?.duration}
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
          <div>
            <p className="text-xl font-bold text-slate-900 tabular-nums font-mono">
              ৳{selectedPlan?.priceBdt.toLocaleString('en-US')}
            </p>
            <p className="text-xs text-slate-500">
              per {selectedPlan?.duration.toLowerCase()}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onSelectProduct(product, selectedPlan)}
              className="px-3.5 py-2.5 min-h-[40px] text-xs font-medium text-slate-700 border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Details
            </button>
            <button
              type="button"
              disabled={!product.inStock}
              onClick={() => onQuickAdd(product, selectedPlan)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[40px] bg-slate-900 hover:bg-emerald-600 disabled:bg-slate-300 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Add to Cart</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
