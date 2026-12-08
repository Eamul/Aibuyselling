import { ArrowRight, CheckCircle2, Clock, MessageSquare, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

interface HeroProps {
  onBrowseCatalog: () => void;
  onTrackOrder: () => void;
}

const HERO_IMAGE = '/src/assets/images/hero_ai_workspace_1796726088775.jpg';

export function Hero({ onBrowseCatalog, onTrackOrder }: HeroProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-8 pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-8 sm:p-10 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-emerald-700 tracking-wide mb-3">
              Bangladesh Digital Subscription Store
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-slate-900 leading-[1.12] [text-wrap:balance] mb-5">
              Premium AI and creator subscriptions in BDT.
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-xl mb-8">
              Get verified monthly access to ChatGPT Plus, CapCut Pro, Descript,
              and ElevenLabs without an international credit card. Pay via bKash
              or Nagad and receive your credentials directly on WhatsApp.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onBrowseCatalog}
              className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            >
              <span>Browse Subscriptions</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onTrackOrder}
              className="inline-flex items-center px-5 py-3 min-h-[44px] text-sm font-medium text-slate-700 hover:text-slate-900 border border-slate-200 hover:border-slate-300 bg-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Track Existing Order
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 relative rounded-xl overflow-hidden border border-slate-200 bg-slate-900 min-h-[280px]">
          {!imgFailed ? (
            <img
              src={HERO_IMAGE}
              alt="Creator studio workstation displaying AI and video editing timeline software"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full lg:h-full object-cover aspect-video lg:aspect-auto"
            />
          ) : (
            <div className="w-full h-full min-h-[280px] bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 flex flex-col items-center justify-center p-8 text-center">
              <p className="text-lg font-semibold text-white mb-1">
                AI BuySelling Studio Access
              </p>
              <p className="text-sm text-slate-300">
                ChatGPT Plus · CapCut Pro · Descript · ElevenLabs
              </p>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6">
            <p className="text-xs text-slate-300 mb-1">
              Local Checkout · Instant Verification
            </p>
            <p className="text-sm font-medium text-white">
              ChatGPT Plus from ৳280 · CapCut Pro from ৳300 · Descript ৳1,700 · ElevenLabs ৳1,600
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3">
          <Clock className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-slate-900">5–15 Min Delivery</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Fast manual TrxID verification
            </p>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-slate-900">bKash &amp; Nagad</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Pay in BDT via Send Money
            </p>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-slate-900">Full-Month Warranty</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Prompt replacement guarantee
            </p>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3">
          <MessageSquare className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-slate-900">WhatsApp Support</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Direct local assistance daily
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
