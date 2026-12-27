import { User } from 'firebase/auth';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { FormEvent, useState } from 'react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { CartItem, StoreSettings } from '../types';

interface CartCheckoutDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (productId: string, planId: string, delta: number) => void;
  onRemoveItem: (productId: string, planId: string) => void;
  onClearCart: () => void;
  storeSettings: StoreSettings;
  user: User | null;
  onTrackCreatedOrder: (orderCode: string) => void;
}

const BD_PHONE_REGEX = /^(\+?88)?01[3-9][0-9]{8}$/;
const SENDER_REGEX = /^([0-9]{4}|(\+?88)?01[3-9][0-9]{8})$/;
const TRX_REGEX = /^[A-Za-z0-9\-_]{4,30}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function generateOrderCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `ORD-${suffix}`;
}

export function CartCheckoutDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  storeSettings,
  user,
  onTrackCreatedOrder,
}: CartCheckoutDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'receipt'>('cart');
  const [paymentMethod, setPaymentMethod] = useState<'bKash' | 'Nagad'>('bKash');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [senderNumber, setSenderNumber] = useState('');
  const [trxId, setTrxId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedWallet, setCopiedWallet] = useState(false);
  const [copiedOrderId, setCopiedOrderId] = useState(false);
  const [receipt, setReceipt] = useState<{
    orderCode: string;
    totalBdt: number;
    paymentMethod: 'bKash' | 'Nagad';
    trxId: string;
    summary: string;
  } | null>(null);

  if (!open) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.priceBdt * item.quantity,
    0,
  );
  const walletNumber =
    paymentMethod === 'bKash'
      ? storeSettings.bkashNumber
      : storeSettings.nagadNumber;

  const handleCopyWallet = () => {
    navigator.clipboard.writeText(walletNumber);
    setCopiedWallet(true);
    setTimeout(() => setCopiedWallet(false), 1800);
  };

  const handleSubmitOrder = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = customerName.trim().slice(0, 80);
    const cleanEmail = customerEmail.trim().slice(0, 120);
    const cleanWhatsapp = whatsappNumber.replace(/\s+/g, '').trim();
    const cleanSender = senderNumber.replace(/\s+/g, '').trim();
    const cleanTrx = trxId.trim();

    if (cleanName.length < 2) {
      setErrorMsg('দয়া করে আপনার পুরো নাম লিখুন।');
      return;
    }
    if (cleanEmail.length > 0 && !EMAIL_REGEX.test(cleanEmail)) {
      setErrorMsg('সঠিক ইমেইল ঠিকানা দিন অথবা ঘরটি খালি রাখুন।');
      return;
    }
    if (!BD_PHONE_REGEX.test(cleanWhatsapp)) {
      setErrorMsg(
        'সঠিক বাংলাদেশি WhatsApp নম্বর দিন (যেমন: 017XXXXXXXX)।',
      );
      return;
    }
    if (!SENDER_REGEX.test(cleanSender)) {
      setErrorMsg(
        `${paymentMethod} এর পূর্ণ নম্বর (01XXXXXXXXX) অথবা নম্বরের শেষ ৪ ডিজিট লিখুন।`,
      );
      return;
    }
    if (cleanTrx.length > 0 && !TRX_REGEX.test(cleanTrx)) {
      setErrorMsg(
        'Transaction ID দিলে সঠিক TrxID লিখুন (৪–৩০ অক্ষর) অথবা খালি রাখুন।',
      );
      return;
    }
    if (items.length === 0 || subtotal <= 0) {
      setErrorMsg('আপনার Cart খালি রয়েছে।');
      return;
    }

    const orderCode = generateOrderCode();
    const orderItems = items.slice(0, 10).map((item) => ({
      productId: item.productId,
      productName: item.productName,
      planLabel: item.planLabel,
      duration: item.duration,
      priceBdt: item.priceBdt,
      quantity: item.quantity,
    }));

    const summary = orderItems
      .map((i) => `${i.productName} (${i.planLabel}) x${i.quantity}`)
      .join(', ')
      .slice(0, 240);

    const phoneLast4 = cleanWhatsapp.slice(-4);
    const uid = user?.uid || 'guest';

    setSubmitting(true);
    try {
      const batch = writeBatch(db);
      const orderRef = doc(db, 'orders', orderCode);
      const trackingRef = doc(db, 'orderTracking', orderCode);

      batch.set(orderRef, {
        orderCode,
        customerName: cleanName,
        customerEmail: cleanEmail,
        whatsappNumber: cleanWhatsapp,
        paymentMethod,
        senderNumber: cleanSender,
        trxId: cleanTrx,
        items: orderItems,
        totalBdt: subtotal,
        status: 'pending',
        deliveryNote: '',
        userId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.set(trackingRef, {
        orderCode,
        status: 'pending',
        productSummary: summary,
        totalBdt: subtotal,
        paymentMethod,
        phoneLast4,
        statusNote: cleanTrx
          ? 'Payment received. Waiting for TrxID verification.'
          : 'Order received. Waiting for payment verification.',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await batch.commit();

      void fetch('/api/notify-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderCode,
          customerName: cleanName,
          customerEmail: cleanEmail,
          whatsappNumber: cleanWhatsapp,
          paymentMethod,
          senderNumber: cleanSender,
          trxId: cleanTrx,
          items: orderItems,
          totalBdt: subtotal,
        }),
      }).catch(() => {
        // Keep customer order receipt unaffected if email alert is not configured yet
      });

      setReceipt({
        orderCode,
        totalBdt: subtotal,
        paymentMethod,
        trxId: cleanTrx,
        summary,
      });
      onClearCart();
      setStep('receipt');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, `orders/${orderCode}`);
      } catch (wrapped) {
        console.error(wrapped);
      }
      setErrorMsg(
        'Could not submit order right now. Please verify your details and try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setStep('cart');
    setErrorMsg('');
    onClose();
  };

  const cleanWaAdmin = storeSettings.whatsappNumber.replace(/[^0-9]/g, '');
  const waAdminHref = receipt
    ? `https://wa.me/${cleanWaAdmin.startsWith('88') ? cleanWaAdmin : `88${cleanWaAdmin}`}?text=${encodeURIComponent(
        `Hello AI BuySelling, I just placed order ${receipt.orderCode} (${receipt.summary}) for ৳${receipt.totalBdt} via ${receipt.paymentMethod}.${receipt.trxId ? ` TrxID: ${receipt.trxId}` : ''}`,
      )}`
    : '#';

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart and Checkout"
    >
      <div className="bg-white w-full max-w-md h-full flex flex-col border-l border-slate-200">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">
              {step === 'cart' && 'Your Cart'}
              {step === 'checkout' && 'bKash / Nagad Checkout'}
              {step === 'receipt' && 'অর্ডার সম্পন্ন হয়েছে'}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close cart"
            onClick={resetAndClose}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {step === 'cart' && (
            <>
              {items.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="text-sm font-medium text-slate-900 mb-1">
                    আপনার Cart খালি
                  </p>
                  <p className="text-xs text-slate-500">
                    শুরু করতে ChatGPT Plus, CapCut Pro, Descript বা ElevenLabs
                    সিলেক্ট করুন।
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => (
                    <div
                      key={`${item.productId}-${item.planId}`}
                      className="flex gap-3 pb-4 border-b border-slate-100"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.productName}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-lg object-cover bg-slate-100 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {item.productName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.planLabel} · {item.duration}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <div className="inline-flex items-center border border-slate-200 rounded-md">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() =>
                                onUpdateQty(item.productId, item.planId, -1)
                              }
                              className="p-1.5 text-slate-600 hover:text-slate-900 cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-xs font-mono tabular-nums font-semibold">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() =>
                                onUpdateQty(item.productId, item.planId, 1)
                              }
                              className="p-1.5 text-slate-600 hover:text-slate-900 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold font-mono tabular-nums text-slate-900">
                              ৳
                              {(item.priceBdt * item.quantity).toLocaleString(
                                'en-US',
                              )}
                            </span>
                            <button
                              type="button"
                              aria-label="Remove item"
                              onClick={() =>
                                onRemoveItem(item.productId, item.planId)
                              }
                              className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form
              id="checkout-form"
              onSubmit={handleSubmitOrder}
              className="space-y-5"
            >
              <div>
                <p className="text-xs font-semibold text-slate-900 mb-2">
                  ১. পেমেন্ট মাধ্যম বেছে নিন
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['bKash', 'Nagad'] as const).map((method) => {
                    const active = paymentMethod === method;
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`py-2.5 px-4 rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
                          active
                            ? method === 'bKash'
                              ? 'border-[#D12053] bg-[#D12053]/5 text-[#D12053]'
                              : 'border-[#F15A22] bg-[#F15A22]/5 text-[#F15A22]'
                            : 'border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {method}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2">
                <p className="text-xs text-slate-600 leading-relaxed">
                  নিচের {paymentMethod} পার্সোনাল নম্বরে ঠিক{' '}
                  <strong className="font-mono tabular-nums text-slate-900">
                    ৳{subtotal.toLocaleString('en-US')}
                  </strong>{' '}
                  টাকা <strong>Send Money</strong> করুন:
                </p>
                <div className="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-md px-3 py-2">
                  <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                    {walletNumber}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyWallet}
                    className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800 cursor-pointer"
                  >
                    {copiedWallet ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-3.5">
                <div>
                  <label
                    htmlFor="cust-name"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    আপনার নাম (Full Name)
                  </label>
                  <input
                    id="cust-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="যেমন: Tanvir Ahmed"
                    className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cust-email"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    ইমেইল ঠিকানা / Email (Optional)
                  </label>
                  <input
                    id="cust-email"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="যেমন: name@gmail.com"
                    className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cust-wa"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    WhatsApp নম্বর (ডেলিভারির জন্য)
                  </label>
                  <input
                    id="cust-wa"
                    type="tel"
                    required
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full px-3 py-2.5 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="sender-num"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    যে {paymentMethod} নম্বর থেকে টাকা পাঠিয়েছেন (পূর্ণ নম্বর বা শেষ ৪ ডিজিট)
                  </label>
                  <input
                    id="sender-num"
                    type="text"
                    inputMode="tel"
                    required
                    value={senderNumber}
                    onChange={(e) => setSenderNumber(e.target.value)}
                    placeholder="01XXXXXXXXX বা শেষ ৪ ডিজিট (যেমন: 5687)"
                    className="w-full px-3 py-2.5 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="trx-id"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    {paymentMethod} Transaction ID / TrxID (Optional)
                  </label>
                  <input
                    id="trx-id"
                    type="text"
                    value={trxId}
                    onChange={(e) => setTrxId(e.target.value)}
                    placeholder="ঐচ্ছিক — যেমন: BL72K9P4MX"
                    className="w-full px-3 py-2.5 text-sm font-mono uppercase border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              {errorMsg && (
                <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">
                  {errorMsg}
                </p>
              )}
            </form>
          )}

          {step === 'receipt' && receipt && (
            <div className="py-4 space-y-5">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    অর্ডার গ্রহণ করা হয়েছে!
                  </h3>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    আপনার পেমেন্ট ভেরিফিকেশনের জন্য পাঠানো হয়েছে। ৫–১৫ মিনিটের
                    মধ্যে আপনার WhatsApp নম্বরে অ্যাক্সেস পাঠিয়ে দেওয়া হবে।
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">Order ID</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-slate-900">
                      {receipt.orderCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(receipt.orderCode);
                        setCopiedOrderId(true);
                        setTimeout(() => setCopiedOrderId(false), 1800);
                      }}
                      className="text-xs text-emerald-700 hover:underline cursor-pointer"
                    >
                      {copiedOrderId ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Items</span>
                  <span className="text-slate-800 font-medium text-right max-w-[220px]">
                    {receipt.summary}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Payment</span>
                  <span className="font-mono text-slate-800">
                    {receipt.paymentMethod}
                    {receipt.trxId
                      ? ` · ${receipt.trxId}`
                      : ' · Pending Verification'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm pt-2 border-t border-slate-200">
                  <span className="font-medium text-slate-700">মোট পেমেন্ট</span>
                  <span className="font-mono font-bold tabular-nums text-slate-900">
                    ৳{receipt.totalBdt.toLocaleString('en-US')}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <a
                  href={waAdminHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  <span>
                    WhatsApp-এ রিসিপ্ট পাঠান ({storeSettings.whatsappNumber})
                  </span>
                  <ExternalLink className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    onTrackCreatedOrder(receipt.orderCode);
                    resetAndClose();
                  }}
                  className="w-full px-4 py-3 border border-slate-200 hover:border-slate-300 text-slate-800 text-sm font-medium rounded-lg transition-colors cursor-pointer"
                >
                  লাইভ স্ট্যাটাস ট্র্যাক করুন
                </button>
              </div>
            </div>
          )}
        </div>

        {step !== 'receipt' && items.length > 0 && (
          <div className="p-6 border-t border-slate-200 bg-slate-50 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">সর্বমোট (Total)</span>
              <span className="text-xl font-bold font-mono tabular-nums text-slate-900">
                ৳{subtotal.toLocaleString('en-US')}
              </span>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 min-h-[44px] bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                bKash / Nagad দিয়ে Checkout করুন
              </button>
            ) : (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="px-4 py-3 min-h-[44px] border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-white cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={submitting}
                  className="flex-1 py-3 min-h-[44px] bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  {submitting ? 'অর্ডার জমা হচ্ছে...' : 'অর্ডার কনফার্ম করুন'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
