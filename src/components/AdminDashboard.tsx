import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  Check,
  Copy,
  ExternalLink,
  LogOut,
  Mail,
  MessageSquareHeart,
  Plus,
  RefreshCw,
  Save,
  Shield,
  X,
} from 'lucide-react';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_PRODUCTS,
  STANDARD_DELIVERY_SUMMARY,
} from '../data/catalog';
import {
  ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from '../firebase';
import {
  OrderRecord,
  OrderStatus,
  Product,
  ProductCategory,
  ReviewTokenItem,
  StoreSettings,
} from '../types';
import {
  buildWhatsappReviewMessage,
  deriveAccountType,
  generateSecureId,
  normalizeBdWhatsappDigits,
} from '../utils/reviews';
import { AdminReviewsTab } from './AdminReviewsTab';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  products: Product[];
  storeSettings: StoreSettings;
  onRefreshStore: () => Promise<void>;
  onRefreshReviews: () => Promise<void>;
}

export function AdminDashboard({
  user,
  authReady,
  products,
  storeSettings,
  onRefreshStore,
  onRefreshReviews,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<'orders' | 'reviews' | 'products' | 'settings'>('orders');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [editingOrder, setEditingOrder] = useState<string | null>(null);
  const [orderStatusDraft, setOrderStatusDraft] =
    useState<OrderStatus>('pending');
  const [orderNoteDraft, setOrderNoteDraft] = useState('');
  const [savingOrder, setSavingOrder] = useState(false);

  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState('');

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);

  const [settingsDraft, setSettingsDraft] =
    useState<StoreSettings>(storeSettings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);

  const [emailStatus, setEmailStatus] = useState<{
    configured: boolean;
    recipient: string;
  } | null>(null);
  const [sendingTestEmail, setSendingTestEmail] = useState(false);
  const [testEmailFeedback, setTestEmailFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const [creatingInviteFor, setCreatingInviteFor] = useState<string | null>(null);
  const [reviewInviteModal, setReviewInviteModal] = useState<{
    orderCode: string;
    customerName: string;
    waLink: string;
    reviewLink: string;
    message: string;
  } | null>(null);
  const [inviteCopied, setInviteCopied] = useState(false);

  const isAuthorizedAdmin =
    Boolean(user) &&
    user?.email === ADMIN_EMAIL &&
    user?.emailVerified === true;

  useEffect(() => {
    setSettingsDraft(storeSettings);
  }, [storeSettings]);

  useEffect(() => {
    if (!authReady || !isAuthorizedAdmin || tab !== 'settings') return;
    let active = true;
    fetch('/api/notify-status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { configured: boolean; recipient: string } | null) => {
        if (active && data) {
          setEmailStatus(data);
        }
      })
      .catch(() => {
        // Ignore status check failures
      });
    return () => {
      active = false;
    };
  }, [authReady, isAuthorizedAdmin, tab]);

  const loadOrders = useCallback(async () => {
    if (!authReady || !isAuthorizedAdmin) return;
    setLoadingOrders(true);
    try {
      const q = query(
        collection(db, 'orders'),
        orderBy('createdAt', 'desc'),
        limit(50),
      );
      const snap = await getDocs(q);
      setOrders(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<OrderRecord, 'id'>),
        })),
      );
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      } catch (wrapped) {
        console.error(wrapped);
      }
    } finally {
      setLoadingOrders(false);
    }
  }, [authReady, isAuthorizedAdmin]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleSeedDefaultProducts = async () => {
    setSeeding(true);
    setSeedMessage('');
    try {
      const batch = writeBatch(db);
      for (const product of DEFAULT_PRODUCTS) {
        const ref = doc(db, 'products', product.id);
        batch.set(ref, {
          name: product.name,
          slug: product.slug,
          category: product.category,
          tagline: product.tagline,
          description: product.description,
          seoKeywords: product.seoKeywords,
          imageUrl: product.imageUrl,
          deliveryTime: product.deliveryTime,
          warrantyNote: product.warrantyNote,
          inStock: product.inStock,
          sortOrder: product.sortOrder,
          features: product.features,
          plans: product.plans,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      batch.set(doc(db, 'storeSettings', 'public'), {
        ...storeSettings,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      await onRefreshStore();
      setSeedMessage(
        `Synced ${DEFAULT_PRODUCTS.length} products and store settings to Firestore.`,
      );
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, 'products');
      } catch (wrapped) {
        console.error(wrapped);
      }
      setSeedMessage('Failed to sync default catalog.');
    } finally {
      setSeeding(false);
    }
  };

  const handleUpdateOrder = async (order: OrderRecord) => {
    setSavingOrder(true);
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'orders', order.orderCode), {
        status: orderStatusDraft,
        deliveryNote: orderNoteDraft.trim().slice(0, 600),
        updatedAt: serverTimestamp(),
      });
      const publicStatusText =
        orderStatusDraft === 'delivered'
          ? 'Credentials delivered via WhatsApp.'
          : orderStatusDraft === 'processing'
            ? 'Payment verified. Preparing your account access.'
            : orderStatusDraft === 'cancelled'
              ? `Order cancelled. Contact WhatsApp support (${storeSettings.whatsappNumber}) for details.`
              : 'Waiting for TrxID verification.';

      batch.update(doc(db, 'orderTracking', order.orderCode), {
        status: orderStatusDraft,
        statusNote: publicStatusText,
        updatedAt: serverTimestamp(),
      });

      await batch.commit();
      setEditingOrder(null);
      await loadOrders();
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.UPDATE,
          `orders/${order.orderCode}`,
        );
      } catch (wrapped) {
        console.error(wrapped);
      }
    } finally {
      setSavingOrder(false);
    }
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setSavingProduct(true);
    try {
      const slug = editingProduct.slug
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const docId = editingProduct.id || slug;
      await setDoc(doc(db, 'products', docId), {
        name: editingProduct.name.trim(),
        slug,
        category: editingProduct.category,
        tagline: editingProduct.tagline.trim(),
        description: editingProduct.description.trim(),
        seoKeywords: editingProduct.seoKeywords.trim(),
        imageUrl: editingProduct.imageUrl.trim(),
        deliveryTime: editingProduct.deliveryTime.trim(),
        warrantyNote: editingProduct.warrantyNote.trim(),
        inStock: editingProduct.inStock,
        sortOrder: Number(editingProduct.sortOrder) || 1,
        features: editingProduct.features.filter(Boolean).slice(0, 8),
        plans: editingProduct.plans.slice(0, 4),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setEditingProduct(null);
      await onRefreshStore();
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, 'products');
      } catch (wrapped) {
        console.error(wrapped);
      }
    } finally {
      setSavingProduct(false);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsSaved(false);
    try {
      await setDoc(doc(db, 'storeSettings', 'public'), {
        bkashNumber: settingsDraft.bkashNumber.trim(),
        nagadNumber: settingsDraft.nagadNumber.trim(),
        whatsappNumber: settingsDraft.whatsappNumber.trim(),
        announcementText: settingsDraft.announcementText.trim(),
        supportHours: settingsDraft.supportHours.trim(),
        updatedAt: serverTimestamp(),
      });
      await onRefreshStore();
      setSettingsSaved(true);
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          'storeSettings/public',
        );
      } catch (wrapped) {
        console.error(wrapped);
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSendTestEmail = async () => {
    if (!user) return;
    setSendingTestEmail(true);
    setTestEmailFeedback(null);
    try {
      const idToken = await user.getIdToken();
      const res = await fetch('/api/notify-test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      setTestEmailFeedback({
        ok: Boolean(res.ok && data.ok),
        text: data.message || 'Could not send test email.',
      });
    } catch {
      setTestEmailFeedback({
        ok: false,
        text: 'Network error while sending test email.',
      });
    } finally {
      setSendingTestEmail(false);
    }
  };

  const handleOpenReviewInvite = async (order: OrderRecord) => {
    setCreatingInviteFor(order.orderCode);
    setInviteCopied(false);
    try {
      // Reuse existing active token for this order if one exists
      const existingQ = query(
        collection(db, 'reviewTokens'),
        where('orderCode', '==', order.orderCode),
        limit(5),
      );
      const existingSnap = await getDocs(existingQ);
      let tokenId = '';
      const nowMs = Date.now();
      for (const docSnap of existingSnap.docs) {
        const d = docSnap.data() as {
          status?: string;
          expiresAt?: { toMillis?: () => number; seconds?: number };
        };
        const expMs = d.expiresAt?.toMillis
          ? d.expiresAt.toMillis()
          : (d.expiresAt?.seconds || 0) * 1000;
        if (d.status === 'active' && expMs > nowMs) {
          tokenId = docSnap.id;
          break;
        }
      }

      if (!tokenId) {
        tokenId = generateSecureId('rt_', 26);
        const items: ReviewTokenItem[] = order.items.slice(0, 10).map((item) => {
          const matchedProd = products.find((p) => p.id === item.productId);
          return {
            productId: item.productId,
            productSlug: matchedProd?.slug || item.productId,
            productName: item.productName.slice(0, 120),
            planLabel: item.planLabel.slice(0, 100),
            accountType: deriveAccountType(item.planLabel),
            orderItemKey: generateSecureId('oi_', 16),
          };
        });

        await setDoc(doc(db, 'reviewTokens', tokenId), {
          orderCode: order.orderCode,
          displayName: order.customerName.trim().slice(0, 60) || 'ক্রেতা',
          items,
          status: 'active',
          createdAt: serverTimestamp(),
          expiresAt: Timestamp.fromMillis(nowMs + 30 * 24 * 60 * 60 * 1000),
        });
      }

      const origin = window.location.origin.includes('localhost')
        ? window.location.origin
        : 'https://aibuyselling.com';
      const reviewLink = `${origin}/review/${tokenId}`;
      const message = buildWhatsappReviewMessage(reviewLink);
      const waDigits = normalizeBdWhatsappDigits(order.whatsappNumber);
      const waLink = `https://wa.me/${waDigits}?text=${encodeURIComponent(message)}`;

      setReviewInviteModal({
        orderCode: order.orderCode,
        customerName: order.customerName,
        waLink,
        reviewLink,
        message,
      });
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.CREATE,
          'reviewTokens',
        );
      } catch (wrapped) {
        console.error(wrapped);
      }
    } finally {
      setCreatingInviteFor(null);
    }
  };

  const handleCopyInvite = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setInviteCopied(true);
      setTimeout(() => setInviteCopied(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-[1000px] mx-auto px-4 py-16 text-center text-sm text-slate-500">
        Checking admin session...
      </div>
    );
  }

  if (!user) {
    return (
      <section className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
          <Shield className="w-8 h-8 text-emerald-600 mx-auto mb-3" />
          <h1 className="text-xl font-bold text-slate-900 mb-2">
            Store Admin Access
          </h1>
          <p className="text-sm text-slate-600 mb-6 leading-relaxed">
            Sign in with your store owner Google account ({ADMIN_EMAIL}) to
            verify bKash/Nagad orders, manage product prices, and edit SEO copy.
          </p>
          <button
            type="button"
            onClick={() => signInWithGoogle()}
            className="w-full py-3 min-h-[44px] bg-slate-900 hover:bg-emerald-600 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Sign in with Google
          </button>
        </div>
      </section>
    );
  }

  if (!isAuthorizedAdmin) {
    return (
      <section className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
          <h1 className="text-lg font-bold text-slate-900 mb-2">
            Access Restricted
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            Signed in as <span className="font-mono">{user.email}</span>. Only
            the verified store owner ({ADMIN_EMAIL}) can manage orders and
            products.
          </p>
          <button
            type="button"
            onClick={() => signOutUser()}
            className="px-4 py-2.5 border border-slate-300 text-slate-800 text-sm font-medium rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </section>
    );
  }

  const filteredOrders =
    statusFilter === 'all'
      ? orders
      : orders.filter((o) => o.status === statusFilter);

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            AI BuySelling Admin
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Signed in as {user.email}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {(
              [
                { key: 'orders', label: 'Orders' },
                { key: 'reviews', label: 'রিভিউ ম্যানেজমেন্ট' },
                { key: 'products', label: 'Products' },
                { key: 'settings', label: 'Settings' },
              ] as const
            ).map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                  tab === t.key
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => signOutUser()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {tab === 'orders' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(['all', 'pending', 'processing', 'delivered', 'cancelled'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize cursor-pointer ${
                      statusFilter === st
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {st}
                  </button>
                ),
              )}
            </div>

            <button
              type="button"
              onClick={loadOrders}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>

          {loadingOrders ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              Loading orders...
            </p>
          ) : filteredOrders.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No orders found for this filter.
            </p>
          ) : (
            <div className="divide-y divide-slate-200">
              {filteredOrders.map((order) => {
                const isEditing = editingOrder === order.orderCode;
                const waDigits = order.whatsappNumber.replace(/[^0-9]/g, '');
                const waLink = `https://wa.me/${waDigits.startsWith('88') ? waDigits : `88${waDigits}`}`;

                return (
                  <div key={order.id} className="py-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono font-bold text-sm text-slate-900">
                            {order.orderCode}
                          </span>
                          <span className="text-xs font-medium text-slate-500">
                            {order.paymentMethod} · TrxID:{' '}
                            <strong className="font-mono text-slate-900">
                              {order.trxId || 'Optional / Not provided'}
                            </strong>
                          </span>
                        </div>
                        <p className="text-sm font-medium text-slate-800 mt-1">
                          {order.customerName}
                          {order.customerEmail ? (
                            <span className="text-xs font-normal text-slate-600">
                              {' '}
                              · {order.customerEmail}
                            </span>
                          ) : null}{' '}
                          ·{' '}
                          <span className="font-mono">
                            {order.whatsappNumber}
                          </span>{' '}
                          <span className="text-xs text-slate-500">
                            (Sender: {order.senderNumber})
                          </span>
                        </p>
                        <p className="text-xs text-slate-600 mt-1">
                          {order.items
                            .map(
                              (i) =>
                                `${i.productName} — ${i.planLabel} x${i.quantity}`,
                            )
                            .join(' | ')}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-base font-bold font-mono tabular-nums text-slate-900">
                          ৳{order.totalBdt.toLocaleString('en-US')}
                        </span>
                        <span className="text-xs font-semibold capitalize text-emerald-700">
                          {order.status}
                        </span>
                        {order.status === 'delivered' && (
                          <button
                            type="button"
                            disabled={creatingInviteFor === order.orderCode}
                            onClick={() => handleOpenReviewInvite(order)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-lg cursor-pointer"
                          >
                            <MessageSquareHeart className="w-3.5 h-3.5" />
                            <span>
                              {creatingInviteFor === order.orderCode
                                ? 'তৈরি হচ্ছে...'
                                : 'WhatsApp-এ রিভিউ চাইুন'}
                            </span>
                          </button>
                        )}
                        <a
                          href={waLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <span>WhatsApp</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            if (isEditing) {
                              setEditingOrder(null);
                            } else {
                              setEditingOrder(order.orderCode);
                              setOrderStatusDraft(order.status);
                              setOrderNoteDraft(order.deliveryNote || '');
                            }
                          }}
                          className="px-3 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-emerald-600 cursor-pointer"
                        >
                          {isEditing ? 'Close' : 'Manage'}
                        </button>
                      </div>
                    </div>

                    {isEditing && (
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                        <div className="md:col-span-3">
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Order Status
                          </label>
                          <select
                            value={orderStatusDraft}
                            onChange={(e) =>
                              setOrderStatusDraft(e.target.value as OrderStatus)
                            }
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                          >
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>
                        <div className="md:col-span-7">
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Admin Delivery Note (private to customer account / admin)
                          </label>
                          <input
                            type="text"
                            value={orderNoteDraft}
                            onChange={(e) => setOrderNoteDraft(e.target.value)}
                            placeholder="e.g. Delivered via WhatsApp at 8:15 PM"
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <button
                            type="button"
                            disabled={savingOrder}
                            onClick={() => handleUpdateOrder(order)}
                            className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                          >
                            {savingOrder ? 'Saving...' : 'Update'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'reviews' && (
        <AdminReviewsTab
          products={products}
          onRefreshStoreReviews={onRefreshReviews}
        />
      )}

      {tab === 'products' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Products &amp; SEO Descriptions
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Sync the {DEFAULT_PRODUCTS.length} default products to Firestore
                to enable live price, stock, and SEO copy updates.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedDefaultProducts}
                className="px-4 py-2 border border-slate-300 hover:border-slate-400 text-slate-800 text-xs font-semibold rounded-lg cursor-pointer"
              >
                {seeding
                  ? 'Syncing...'
                  : `Sync ${DEFAULT_PRODUCTS.length} Default Products to Database`}
              </button>
              <button
                type="button"
                onClick={() =>
                  setEditingProduct({
                    id: '',
                    name: '',
                    slug: '',
                    category: 'AI Assistants',
                    tagline: '',
                    description: '',
                    seoKeywords: '',
                    imageUrl:
                      '/assets/aistudio/ChatGPT_Plus_Premium_Access_Banner_a6938a38.png',
                    deliveryTime: STANDARD_DELIVERY_SUMMARY,
                    warrantyNote: 'Full monthly replacement warranty.',
                    inStock: true,
                    sortOrder: products.length + 1,
                    features: ['Instant WhatsApp delivery'],
                    plans: [
                      {
                        id: 'plan-1',
                        label: 'Standard Plan',
                        duration: '1 Month',
                        priceBdt: 500,
                        note: 'Monthly subscription access',
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </button>
            </div>
          </div>

          {seedMessage && (
            <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
              {seedMessage}
            </p>
          )}

          {editingProduct && (
            <form
              onSubmit={handleSaveProduct}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">
                  {editingProduct.id
                    ? `Edit ${editingProduct.name}`
                    : 'New Digital Product'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Product Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        name: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    URL Slug (lowercase)
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.slug}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        slug: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        category: e.target.value as ProductCategory,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="AI Assistants">AI Assistants</option>
                    <option value="Video & Editing">Video &amp; Editing</option>
                    <option value="Voice & Audio">Voice &amp; Audio</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Card Tagline (1 line)
                </label>
                <input
                  type="text"
                  required
                  value={editingProduct.tagline}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      tagline: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Full SEO Product Description
                </label>
                <textarea
                  rows={4}
                  required
                  value={editingProduct.description}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      description: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    SEO Keywords
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.seoKeywords}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        seoKeywords: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div className="flex items-end gap-4">
                  <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer pb-2">
                    <input
                      type="checkbox"
                      checked={editingProduct.inStock}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          inStock: e.target.checked,
                        })
                      }
                      className="rounded border-slate-300"
                    />
                    <span>In Stock</span>
                  </label>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-900 mb-2">
                  Plan Pricing (BDT)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {editingProduct.plans.map((plan, idx) => (
                    <div
                      key={plan.id}
                      className="p-3 border border-slate-200 rounded-lg flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={plan.label}
                        onChange={(e) => {
                          const next = [...editingProduct.plans];
                          next[idx] = { ...plan, label: e.target.value };
                          setEditingProduct({ ...editingProduct, plans: next });
                        }}
                        className="flex-1 px-2 py-1.5 text-xs border border-slate-200 rounded"
                      />
                      <input
                        type="number"
                        min={1}
                        value={plan.priceBdt}
                        onChange={(e) => {
                          const next = [...editingProduct.plans];
                          next[idx] = {
                            ...plan,
                            priceBdt: Number(e.target.value),
                          };
                          setEditingProduct({ ...editingProduct, plans: next });
                        }}
                        className="w-24 px-2 py-1.5 text-xs font-mono border border-slate-200 rounded"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={savingProduct}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{savingProduct ? 'Saving...' : 'Save Product'}</span>
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-slate-500">
                    {product.category} ·{' '}
                    {product.inStock ? 'In Stock' : 'Out of Stock'}
                  </p>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">
                    {product.name}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                    {product.tagline}
                  </p>
                  <p className="text-xs font-mono text-slate-800 mt-2">
                    {product.plans
                      .map((p) => `${p.label}: ৳${p.priceBdt}`)
                      .join(' · ')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingProduct(product)}
                  className="px-3.5 py-2 border border-slate-200 hover:border-slate-300 rounded-lg text-xs font-medium text-slate-700 shrink-0 cursor-pointer"
                >
                  Edit
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <div className="space-y-6 max-w-2xl">
          <form
            onSubmit={handleSaveSettings}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <h2 className="text-lg font-bold text-slate-900">
              Payment &amp; WhatsApp Configuration
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  bKash Number
                </label>
                <input
                  type="text"
                  required
                  value={settingsDraft.bkashNumber}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      bkashNumber: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nagad Number
                </label>
                <input
                  type="text"
                  required
                  value={settingsDraft.nagadNumber}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      nagadNumber: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  WhatsApp Number
                </label>
                <input
                  type="text"
                  required
                  value={settingsDraft.whatsappNumber}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      whatsappNumber: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Top Announcement Bar Text
              </label>
              <input
                type="text"
                required
                value={settingsDraft.announcementText}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    announcementText: e.target.value,
                  })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Support Hours
              </label>
              <input
                type="text"
                required
                value={settingsDraft.supportHours}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    supportHours: e.target.value,
                  })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{savingSettings ? 'Saving...' : 'Save Settings'}</span>
              </button>
              {settingsSaved && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                  <Check className="w-4 h-4" />
                  <span>Saved</span>
                </span>
              )}
            </div>
          </form>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Mail className="w-5 h-5 text-emerald-600" />
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Gmail Order Notifications
                  </h2>
                  <p className="text-xs text-slate-500">
                    Alerts sent to{' '}
                    <span className="font-mono text-slate-700">
                      {emailStatus?.recipient || ADMIN_EMAIL}
                    </span>
                  </p>
                </div>
              </div>

              <span
                className={`text-xs font-semibold ${
                  emailStatus?.configured ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {emailStatus
                  ? emailStatus.configured
                    ? 'Active'
                    : 'App Password Needed'
                  : 'Checking...'}
              </span>
            </div>

            {!emailStatus?.configured && (
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs text-slate-600 space-y-1.5 leading-relaxed">
                <p className="font-semibold text-slate-800">
                  How to activate free Gmail alerts:
                </p>
                <p>
                  1. Turn on 2-Step Verification in your Google Account (
                  <span className="font-mono">{ADMIN_EMAIL}</span>).
                </p>
                <p>
                  2. Go to Google Account → Security → App Passwords and
                  create a 16-character App Password.
                </p>
                <p>
                  3. Add <span className="font-mono">GMAIL_APP_PASSWORD</span>{' '}
                  in Settings → Secrets (and in Vercel Environment Variables).
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={sendingTestEmail || !emailStatus?.configured}
                onClick={handleSendTestEmail}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-emerald-600 disabled:bg-slate-300 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>
                  {sendingTestEmail ? 'Sending...' : 'Send Test Email'}
                </span>
              </button>
              {testEmailFeedback && (
                <span
                  className={`text-xs font-medium ${
                    testEmailFeedback.ok ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {testEmailFeedback.text}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* WhatsApp Review Request Preview Modal */}
      {reviewInviteModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="WhatsApp-এ রিভিউ চাইুন"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setReviewInviteModal(null)}
        >
          <div
            className="bg-white rounded-xl max-w-lg w-full p-6 space-y-4 shadow-xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  WhatsApp-এ রিভিউ রিকোয়েস্ট প্রিভিউ
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Order: <span className="font-mono">{reviewInviteModal.orderCode}</span> ·{' '}
                  {reviewInviteModal.customerName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewInviteModal(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-emerald-50/70 border border-emerald-200 rounded-lg p-4 text-xs sm:text-sm text-slate-800 whitespace-pre-line leading-relaxed">
              {reviewInviteModal.message}
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold text-slate-600">
                ইউনিক রিভিউ লিংক (৩০ দিন মেয়াদ):
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={reviewInviteModal.reviewLink}
                  className="flex-1 px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg text-slate-700"
                />
                <button
                  type="button"
                  onClick={() => handleCopyInvite(reviewInviteModal.reviewLink)}
                  className="inline-flex items-center gap-1 px-3 py-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-medium text-slate-700 cursor-pointer shrink-0"
                >
                  {inviteCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>কপি হয়েছে</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>কপি</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReviewInviteModal(null)}
                className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-medium rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                বন্ধ করুন
              </button>
              <a
                href={reviewInviteModal.waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg"
              >
                <span>WhatsApp-এ পাঠান</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
