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
            Trusted Bangladesh storefront for ChatGPT Plus, CapCut Pro,
            Descript, and ElevenLabs subscriptions with local bKash and Nagad
            checkout.
          </p>
          <p className="text-xs text-slate-500">
            Support Hours: {storeSettings.supportHours}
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
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Admin Portal
            </button>
          </div>
        </div>

        <div className="md:col-span-4 space-y-2.5 text-sm">
          <p className="font-semibold text-slate-900">
            Payment &amp; Delivery Contact
          </p>
          <p className="text-slate-600">
            bKash / Nagad (Send Money):{' '}
            <span className="font-mono font-semibold text-slate-900">
              {storeSettings.bkashNumber}
            </span>
          </p>
          <p className="text-slate-600">
            WhatsApp Support:{' '}
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono font-semibold text-emerald-700 hover:underline"
            >
              {storeSettings.whatsappNumber}
            </a>
          </p>
        </div>
      </div>

      <div className="border-t border-slate-100 py-5 px-4 sm:px-6 text-xs text-slate-500">
        <div className="max-w-[1200px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} AI BuySelling · aibuyselling.com</p>
          <p>Prices shown in Bangladeshi Taka (BDT)</p>
        </div>
      </div>
    </footer>
  );
}
