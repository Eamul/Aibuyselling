import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import { CheckCircle2, Clock, Loader2, Search, XCircle } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import {
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
} from '../firebase';
import { OrderRecord, OrderStatus, OrderTrackingRecord } from '../types';

interface TrackOrderViewProps {
  initialOrderCode: string;
  user: User | null;
  authReady: boolean;
}

const ORDER_ID_REGEX = /^ORD-[A-Z0-9]{6,12}$/;

function StatusBadge({ status }: { status: OrderStatus }) {
  if (status === 'delivered') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
        <CheckCircle2 className="w-4 h-4" />
        <span>Delivered</span>
      </span>
    );
  }
  if (status === 'processing') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Processing</span>
      </span>
    );
  }
  if (status === 'cancelled') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700">
        <XCircle className="w-4 h-4" />
        <span>Cancelled</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
      <Clock className="w-4 h-4" />
      <span>Pending Verification</span>
    </span>
  );
}

export function TrackOrderView({
  initialOrderCode,
  user,
  authReady,
}: TrackOrderViewProps) {
  const [orderInput, setOrderInput] = useState(initialOrderCode);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [trackingResult, setTrackingResult] =
    useState<OrderTrackingRecord | null>(null);
  const [myOrders, setMyOrders] = useState<OrderRecord[]>([]);
  const [loadingMyOrders, setLoadingMyOrders] = useState(false);

  const lookupOrder = async (rawCode: string) => {
    const clean = rawCode.trim().toUpperCase();
    setErrorMsg('');
    setTrackingResult(null);

    if (!ORDER_ID_REGEX.test(clean)) {
      setErrorMsg('Enter a valid Order ID (format: ORD-XXXXXX).');
      return;
    }

    setLoading(true);
    try {
      const snap = await getDoc(doc(db, 'orderTracking', clean));
      if (!snap.exists()) {
        setErrorMsg(`No order found for ${clean}. Double-check your Order ID.`);
      } else {
        setTrackingResult(snap.data() as OrderTrackingRecord);
      }
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.GET,
          `orderTracking/${clean}`,
        );
      } catch (wrapped) {
        console.error(wrapped);
      }
      setErrorMsg('Unable to check order status right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderCode && ORDER_ID_REGEX.test(initialOrderCode)) {
      setOrderInput(initialOrderCode);
      lookupOrder(initialOrderCode);
    }
  }, [initialOrderCode]);

  useEffect(() => {
    if (!authReady || !user) {
      setMyOrders([]);
      return;
    }
    let cancelled = false;
    async function loadUserOrders() {
      setLoadingMyOrders(true);
      try {
        const q = query(
          collection(db, 'orders'),
          where('userId', '==', user!.uid),
          orderBy('createdAt', 'desc'),
          limit(20),
        );
        const snap = await getDocs(q);
        if (!cancelled) {
          setMyOrders(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) })),
          );
        }
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.LIST, 'orders');
        } catch (wrapped) {
          console.error(wrapped);
        }
      } finally {
        if (!cancelled) setLoadingMyOrders(false);
      }
    }
    loadUserOrders();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    lookupOrder(orderInput);
  };

  return (
    <section className="max-w-[900px] mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">
          অর্ডার স্ট্যাটাস ট্র্যাক করুন (Track Order)
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          চেকআউট রিসিপ্টে পাওয়া Order ID (যেমন{' '}
          <span className="font-mono text-slate-900">ORD-7K9M2X</span>) দিয়ে
          পেমেন্ট ভেরিফিকেশন ও WhatsApp ডেলিভারি স্ট্যাটাস দেখুন।
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={orderInput}
              onChange={(e) => setOrderInput(e.target.value)}
              placeholder="Order ID লিখুন (যেমন ORD-7K9M2X)"
              className="w-full pl-10 pr-4 py-3 text-sm font-mono uppercase border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 min-h-[44px] bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {loading ? 'চেক হচ্ছে...' : 'স্ট্যাটাস দেখুন'}
          </button>
        </form>

        {errorMsg && (
          <p className="mt-4 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">
            {errorMsg}
          </p>
        )}

        {trackingResult && (
          <div className="mt-6 pt-6 border-t border-slate-200 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500">Order Reference</p>
                <p className="text-lg font-bold font-mono text-slate-900">
                  {trackingResult.orderCode}
                </p>
              </div>
              <StatusBadge status={trackingResult.status} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm">
              <div>
                <p className="text-xs text-slate-500">Subscription</p>
                <p className="font-medium text-slate-900 mt-0.5">
                  {trackingResult.productSummary}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Payment</p>
                <p className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                  ৳{trackingResult.totalBdt.toLocaleString('en-US')} ·{' '}
                  {trackingResult.paymentMethod}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">WhatsApp Ending</p>
                <p className="font-mono text-slate-900 mt-0.5">
                  •••• {trackingResult.phoneLast4}
                </p>
              </div>
            </div>

            {trackingResult.statusNote && (
              <div className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-4">
                <p className="text-xs font-semibold text-slate-900 mb-1">
                  সর্বশেষ আপডেট
                </p>
                <p>{trackingResult.statusNote}</p>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              আপনার অর্ডার হিস্ট্রি (Order History)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              অর্ডারের আগে Google দিয়ে Sign in করলে আপনার সব অর্ডার এখানে সেভ থাকবে।
            </p>
          </div>
          {!user && (
            <button
              type="button"
              onClick={() => signInWithGoogle()}
              className="px-4 py-2 min-h-[40px] border border-slate-300 hover:border-slate-400 text-slate-800 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign in with Google
            </button>
          )}
        </div>

        {user && loadingMyOrders && (
          <p className="text-sm text-slate-500">Loading your orders...</p>
        )}

        {user && !loadingMyOrders && myOrders.length === 0 && (
          <p className="text-sm text-slate-500">
            No orders associated with {user.email} yet.
          </p>
        )}

        {user && myOrders.length > 0 && (
          <div className="divide-y divide-slate-100">
            {myOrders.map((order) => (
              <div
                key={order.id}
                className="py-4 flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-bold font-mono text-slate-900">
                    {order.orderCode}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {order.items
                      .map((i) => `${i.productName} (${i.planLabel}) x${i.quantity}`)
                      .join(', ')}
                  </p>
                  {order.deliveryNote && (
                    <p className="text-xs text-emerald-700 mt-1">
                      Note: {order.deliveryNote}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-sm font-bold font-mono tabular-nums text-slate-900">
                    ৳{order.totalBdt.toLocaleString('en-US')}
                  </span>
                  <StatusBadge status={order.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
