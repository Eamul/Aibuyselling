import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { STORE_FAQS } from '../data/catalog';

interface HowItWorksAndFaqProps {
  bkashNumber: string;
}

export function HowItWorksAndFaq({ bkashNumber }: HowItWorksAndFaqProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="how-it-works"
      className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 border-t border-slate-200"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-medium text-emerald-700 mb-2">
              Simple Local Checkout
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 [text-wrap:balance]">
              How AI BuySelling works in 3 steps
            </h2>
          </div>

          <div className="space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-slate-900">
                01. Choose your tool and plan
              </h3>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                Pick ChatGPT Plus, CapCut Pro, Descript, or ElevenLabs and
                select either a Shared or Personal plan in BDT.
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-slate-900">
                02. Send Money via bKash or Nagad
              </h3>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                Transfer the exact total to{' '}
                <span className="font-mono font-semibold text-slate-900">
                  {bkashNumber}
                </span>{' '}
                and submit your WhatsApp number plus Transaction ID (TrxID).
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-slate-900">
                03. Receive access on WhatsApp
              </h3>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                Our team verifies your TrxID within 5–15 minutes and delivers
                verified login credentials directly to your WhatsApp.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="mb-6">
            <p className="text-xs font-medium text-emerald-700 mb-2">
              Frequently Asked Questions
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Answers for buyers in Bangladesh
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
