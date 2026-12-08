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
const TRX_REGEX = /^[A-Za-z0-9\-_]{6,30}$/;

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
    const cleanWhatsapp = whatsappNumber.replace(/\s+/g, '').trim();
    const cleanSender = senderNumber.replace(/\s+/g, '').trim();
    const cleanTrx = trxId.trim();

    if (cleanName.length < 2) {
      setErrorMsg('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!BD_PHONE_REGEX.test(cleanWhatsapp)) {
      setErrorMsg(
        'Enter a valid Bangladesh WhatsApp number (e.g. 017XXXXXXXX).',
      );
      return;
    }
    if (!BD_PHONE_REGEX.test(cleanSender)) {
      setErrorMsg(
        `Enter a valid ${paymentMethod} sender number (e.g. 017XXXXXXXX).`,
      );
      return;
    }
    if (!TRX_REGEX.test(cleanTrx)) {
      setErrorMsg(
        'Enter a valid Transaction ID (6–30 alphanumeric characters).',
      );
      return;
    }
    if (items.length === 0 || subtotal <= 0) {
      setErrorMsg('Your cart is empty.');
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
        statusNote: 'Payment received. Waiting for TrxID verification.',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await batch.commit();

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
        `Hello AI BuySelling, I just placed order ${receipt.orderCode} (${receipt.summary}) for ৳${receipt.totalBdt} via ${receipt.paymentMethod}. TrxID: ${receipt.trxId}`,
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
              {step === 'receipt' && 'Order Submitted'}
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
                    Your cart is empty
                  </p>
                  <p className="text-xs text-slate-500">
                    Select ChatGPT Plus, CapCut Pro, Descript, or ElevenLabs to
                    get started.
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
                  1. Choose Payment Channel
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
                <p className="text-xs text-slate-600">
                  Send Money exact amount{' '}
                  <strong className="font-mono tabular-nums text-slate-900">
                    ৳{subtotal.toLocaleString('en-US')}
                  </strong>{' '}
                  to this {paymentMethod} Personal number:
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
                    Full Name
                  </label>
                  <input
                    id="cust-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Tanvir Ahmed"
                    className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cust-wa"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    WhatsApp Number (for delivery)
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
                    Your {paymentMethod} Sender Number
                  </label>
                  <input
                    id="sender-num"
                    type="tel"
                    required
                    value={senderNumber}
                    onChange={(e) => setSenderNumber(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full px-3 py-2.5 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="trx-id"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    {paymentMethod} Transaction ID (TrxID)
                  </label>
                  <input
                    id="trx-id"
                    type="text"
                    required
                    value={trxId}
                    onChange={(e) => setTrxId(e.target.value)}
                    placeholder="e.g. BL72K9P4MX"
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
                    Order Received
                  </h3>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    Your payment is queued for verification. Account credentials
                    will be delivered to your WhatsApp within 5–15 minutes.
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
                    {receipt.paymentMethod} · {receipt.trxId}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm pt-2 border-t border-slate-200">
                  <span className="font-medium text-slate-700">Total Paid</span>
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
                  <span>Send Order Receipt on WhatsApp</span>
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
                  Track Live Status
                </button>
              </div>
            </div>
          )}
        </div>

        {step !== 'receipt' && items.length > 0 && (
          <div className="p-6 border-t border-slate-200 bg-slate-50 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">Total Payable</span>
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
                Proceed to bKash / Nagad Checkout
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
                  {submitting ? 'Submitting Order...' : 'Confirm & Submit Order'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
