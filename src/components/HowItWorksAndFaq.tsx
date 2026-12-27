import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { STORE_FAQS } from '../data/catalog';

interface HowItWorksAndFaqProps {
  bkashNumber: string;
  whatsappNumber: string;
}

export function HowItWorksAndFaq({
  bkashNumber,
  whatsappNumber,
}: HowItWorksAndFaqProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const cleanWa = whatsappNumber.replace(/[^0-9]/g, '');
  const waHref = `https://wa.me/${cleanWa.startsWith('88') ? cleanWa : `88${cleanWa}`}`;

  return (
    <section
      id="how-it-works"
      className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 border-t border-slate-200"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-medium text-emerald-700 mb-2">
              সহজ ও নিরাপদ Checkout
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 [text-wrap:balance]">
              ৩টি সহজ ধাপে সাবস্ক্রিপশন অর্ডার করুন
            </h2>
          </div>

          <div className="space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-slate-900">
                ০১. পছন্দের Tool ও Plan বেছে নিন
              </h3>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                ChatGPT Plus, CapCut Pro, Descript অথবা ElevenLabs থেকে আপনার
                প্রয়োজন অনুযায়ী Shared বা Personal প্ল্যান Add to Cart করুন।
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-slate-900">
                ০২. bKash বা Nagad-এ Send Money করুন
              </h3>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                আমাদের পার্সোনাল নম্বর{' '}
                <span className="font-mono font-semibold text-slate-900">
                  {bkashNumber}
                </span>
                -এ ঠিক পরিমাণ টাকা পাঠিয়ে আপনার WhatsApp নম্বর ও TrxID সাবমিট
                করুন।
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-slate-900">
                ০৩. WhatsApp-এ অ্যাক্সেস বুঝে নিন
              </h3>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                TrxID ভেরিফিকেশনের পর ৫–১৫ মিনিটের মধ্যে সরাসরি আপনার WhatsApp
                নম্বরে লগইন ডিটেইলস পৌঁছে যাবে। সাপোর্ট নম্বর:{' '}
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono font-semibold text-emerald-700 hover:underline"
                >
                  {whatsappNumber}
                </a>
                ।
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="mb-6">
            <p className="text-xs font-medium text-emerald-700 mb-2">
              সাধারণ জিজ্ঞাসা (FAQ)
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              অর্ডার ও ডেলিভারি সম্পর্কিত প্রশ্নোত্তর
            </h2>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
            {STORE_FAQS.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/70 transition-colors"
                  >
                    <span className="text-sm sm:text-base font-semibold text-slate-900">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
