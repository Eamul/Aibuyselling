import { Star } from 'lucide-react';
import { getRatingLabelBn } from '../utils/reviews';

interface StarDisplayProps {
  rating: number;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<StarDisplayProps['size']>, string> = {
  xs: 'w-3 h-3',
  sm: 'w-3.5 h-3.5',
  md: 'w-4 h-4',
  lg: 'w-5 h-5',
};

export function StarDisplay({
  rating,
  size = 'sm',
  className = '',
}: StarDisplayProps) {
  const iconClass = SIZE_CLASSES[size];
  const clamped = Math.max(0, Math.min(5, rating));

  return (
    <span
      className={`inline-flex items-center gap-0.5 shrink-0 ${className}`}
      aria-label={`${clamped.toFixed(1)} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const fillRatio = Math.max(0, Math.min(1, clamped - (star - 1)));
        const percent = Math.round(fillRatio * 100);

        if (percent >= 90) {
          return (
            <Star
              key={star}
              className={`${iconClass} fill-amber-400 text-amber-400`}
              aria-hidden="true"
            />
          );
        }
        if (percent <= 10) {
          return (
            <Star
              key={star}
              className={`${iconClass} fill-slate-100 text-slate-300`}
              aria-hidden="true"
            />
          );
        }
        return (
          <span
            key={star}
            className={`relative inline-block ${iconClass}`}
            aria-hidden="true"
          >
            <Star
              className={`${iconClass} fill-slate-100 text-slate-300`}
            />
            <span
              className="absolute inset-y-0 left-0 overflow-hidden"
              style={{ width: `${percent}%` }}
            >
              <Star className={`${iconClass} fill-amber-400 text-amber-400`} />
            </span>
          </span>
        );
      })}
    </span>
  );
}

interface StarPickerProps {
  value: number;
  onChange: (rating: number) => void;
  id?: string;
}

export function StarPicker({ value, onChange, id }: StarPickerProps) {
  return (
    <div id={id} className="space-y-2">
      <div
        className="flex items-center gap-1.5"
        role="radiogroup"
        aria-label="স্টার রেটিং নির্বাচন করুন"
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const active = star <= value;
          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={value === star}
              aria-label={`${star} স্টার`}
              onClick={() => onChange(star)}
              className="w-11 h-11 rounded-xl border border-slate-200 hover:border-amber-300 bg-white flex items-center justify-center transition-transform active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-600"
            >
              <Star
                className={`w-6 h-6 transition-colors ${
                  active
                    ? 'fill-amber-400 text-amber-400'
                    : 'fill-slate-100 text-slate-300'
                }`}
              />
            </button>
          );
        })}
      </div>
      <p className="text-xs font-medium text-slate-600">
        {getRatingLabelBn(value)}
      </p>
    </div>
  );
}
