import { StoreSettings } from '../types';
import { ActiveView } from './Header';

interface FooterProps {
  storeSettings: StoreSettings;
  onNavigate: (view: ActiveView, sectionId?: string) => void;
}

export function Footer({ storeSettings, onNavigate }: FooterProps) {
  const cleanWa = storeSettings.whatsappNumber.replace(/[^0-9]/g, '');
  const waHref = `https://wa.me/${cleanWa.startsWith('88') ? cleanWa : `88${cleanWa}`}`;

  return (
    <footer className="border-t border-slate-200 bg-white mt-12">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 space-y-3">
          <p className="text-lg font-bold text-slate-900">AI BuySelling</p>
          <p className="text-sm text-slate-600 leading-relaxed max-w-sm">
            বাংলাদেশের নির্ভরযোগ্য ডিজিটাল সাবস্ক্রিপশন স্টোর। ChatGPT Plus,
            CapCut Pro, Descript এবং ElevenLabs কিনুন সহজেই bKash ও Nagad-এ।
          </p>
          <p className="text-xs text-slate-500">
            সাপোর্ট সময়: {storeSettings.supportHours}
          </p>
        </div>

        <div className="md:col-span-3 space-y-2.5 text-sm">
          <p className="font-semibold text-slate-900">Quick Links</p>
          <div className="flex flex-col items-start gap-2 text-slate-600">
            <button
              type="button"
              onClick={() => onNavigate('store', 'catalog')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Subscription Catalog
            </button>
            <button
              type="button"
              onClick={() => onNavigate('track')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Track Order
            </button>
            <button
              type="button"
              onClick={() => onNavigate('store', 'how-it-works')}
              className="hover:text-slate-900 cursor-pointer"
            >
              How It Works &amp; FAQ
            </button>
          </div>
        </div>

        <div className="md:col-span-4 space-y-2.5 text-sm">
          <p className="font-semibold text-slate-900">
            পেমেন্ট ও ডেলিভারি যোগাযোগ
          </p>
          <p className="text-slate-600">
            bKash / Nagad (Send Money):{' '}
            <span className="font-mono font-semibold text-slate-900">
              {storeSettings.bkashNumber}
            </span>
          </p>
          <p className="text-slate-600">
            WhatsApp সাপোর্ট:{' '}
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono font-semibold text-emerald-700 hover:underline"
            >
              {storeSettings.whatsappNumber}
            </a>
          </p>
          <p className="text-slate-600 flex items-center gap-2 pt-0.5">
            <span>Facebook পেজ:</span>
            <a
              href="https://www.facebook.com/aibuyselling24/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-[#1877F2] hover:underline"
            >
              <svg
                className="w-4 h-4 shrink-0"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
              </svg>
              <span>AI BuySelling</span>
            </a>
          </p>
        </div>
      </div>

      <div className="border-t border-slate-100 py-5 px-4 sm:px-6 text-xs text-slate-500">
        <div className="max-w-[1200px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} AI BuySelling · aibuyselling.com</p>
          <p>সকল মূল্য বাংলাদেশি টাকায় (BDT) নির্ধারিত</p>
        </div>
      </div>
    </footer>
  );
}
