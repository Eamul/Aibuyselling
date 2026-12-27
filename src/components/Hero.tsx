import { ArrowRight, CheckCircle2, Clock, MessageSquare, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

interface HeroProps {
  whatsappNumber: string;
  onBrowseCatalog: () => void;
  onTrackOrder: () => void;
}

const HERO_IMAGE =
  '/assets/aistudio/Bangladesh_Digital_Subscription_Marketplace_c1eb78b4.png';

export function Hero({
  whatsappNumber,
  onBrowseCatalog,
  onTrackOrder,
}: HeroProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const cleanWa = whatsappNumber.replace(/[^0-9]/g, '');
  const waHref = `https://wa.me/${cleanWa.startsWith('88') ? cleanWa : `88${cleanWa}`}`;

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-8 pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-7 sm:p-9 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-emerald-700 tracking-wide mb-3">
              বাংলাদেশের বিশ্বস্ত Digital Subscription স্টোর
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-[1.2] [text-wrap:balance] mb-4">
              Premium AI ও Creator Tools কিনুন সহজেই টাকায় (BDT)
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-7">
              ডলার বা ডুয়েল-কারেন্সি কার্ডের ঝামেলা ছাড়াই ChatGPT Plus, CapCut
              Pro, Descript এবং ElevenLabs সাবস্ক্রিপশন নিন। bKash বা Nagad-এ
              পেমেন্ট করুন, আর ৫–১৫ মিনিটে WhatsApp-এ অ্যাক্সেস বুঝে নিন।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBrowseCatalog}
              className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            >
              <span>সাবস্ক্রিপশন দেখুন</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onTrackOrder}
              className="inline-flex items-center px-5 py-3 min-h-[44px] text-sm font-medium text-slate-700 hover:text-slate-900 border border-slate-200 hover:border-slate-300 bg-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Track Order
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 relative rounded-xl overflow-hidden border border-slate-200 bg-slate-900 flex items-center justify-center">
          {!imgFailed ? (
            <img
              src={HERO_IMAGE}
              alt="AI BuySelling – Best Digital Subscription Selling Platform in Bangladesh"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover aspect-video"
            />
          ) : (
            <div className="w-full aspect-video bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 flex flex-col items-center justify-center p-8 text-center">
              <p className="text-lg font-semibold text-white mb-1">
                AI BuySelling Bangladesh
              </p>
              <p className="text-sm text-slate-300">
                ChatGPT Plus · CapCut Pro · Descript · ElevenLabs
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3">
          <Clock className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-slate-900">
              ৫–১৫ মিনিটে ডেলিভারি
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              দ্রুত TrxID ভেরিফিকেশন ও অ্যাক্টিভেশন
            </p>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-slate-900">
              bKash ও Nagad পেমেন্ট
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              সহজেই BDT টাকায় Send Money করুন
            </p>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-slate-900">
              ফুল-মান্থ ওয়ারেন্টি
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              যেকোনো সমস্যায় দ্রুত রিপ্লেসমেন্ট
            </p>
          </div>
        </div>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-white border border-slate-200 hover:border-emerald-300 rounded-xl p-4 flex items-start gap-3 transition-colors"
        >
          <MessageSquare className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-slate-900">
              WhatsApp সাপোর্ট
            </p>
            <p className="text-xs font-mono font-semibold text-emerald-700 mt-0.5">
              {whatsappNumber}
            </p>
          </div>
        </a>
      </div>
    </section>
  );
}
