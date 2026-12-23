import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  BadgeCheck,
  Check,
  Plus,
  RefreshCw,
  Reply,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Product, ReviewRecord, ReviewStatus } from '../types';
import {
  computeRatingSummary,
  deriveAccountType,
  formatBangladeshReviewDate,
  formatRatingBn,
  isValidSafeHttpsUrl,
  toBanglaNumber,
  toMillis,
} from '../utils/reviews';
import { StarDisplay, StarPicker } from './StarRating';

type AdminReviewFilter = 'all' | 'new' | 'pending' | 'published' | 'spam';

interface AdminReviewsTabProps {
  products: Product[];
  onRefreshStoreReviews: () => Promise<void>;
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function AdminReviewsTab({
  products,
  onRefreshStoreReviews,
}: AdminReviewsTabProps) {
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusTab, setStatusTab] = useState<AdminReviewFilter>('all');
  const [productFilter, setProductFilter] = useState('all');
  const [ratingFilter, setRatingFilter] = useState('all');

  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(
    null,
  );

  // Import permitted real customer feedback state
  const [importOpen, setImportOpen] = useState(false);
  const [importProductId, setImportProductId] = useState(
    products[0]?.id || '',
  );
  const [importPlanLabel, setImportPlanLabel] = useState(
    products[0]?.plans[0]?.label || '',
  );
  const [importName, setImportName] = useState('');
  const [importRating, setImportRating] = useState(5);
  const [importComment, setImportComment] = useState('');
  const [importAnswer, setImportAnswer] = useState('');
  const [importScreenshot, setImportScreenshot] = useState('');
  const [importPermission, setImportPermission] = useState(false);
  const [importing, setImporting] = useState(false);

  const selectedImportProduct = useMemo(
    () => products.find((p) => p.id === importProductId) || products[0],
    [products, importProductId],
  );

  useEffect(() => {
    if (selectedImportProduct) {
      setImportPlanLabel(selectedImportProduct.plans[0]?.label || 'Standard Plan');
    }
  }, [selectedImportProduct]);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, 'reviews'),
        orderBy('createdAt', 'desc'),
        limit(200),
      );
      const snap = await getDocs(q);
      setReviews(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ReviewRecord, 'id'>),
        })),
      );
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.LIST, 'reviews');
      } catch (wrapped) {
        console.error(wrapped);
      }
      setFeedback({ ok: false, text: 'রিভিউ লোড করতে সমস্যা হয়েছে।' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const publishedReviews = useMemo(
    () => reviews.filter((r) => r.status === 'published'),
    [reviews],
  );
  const analytics = useMemo(
    () => computeRatingSummary(publishedReviews),
    [publishedReviews],
  );
  const pendingCount = useMemo(
    () => reviews.filter((r) => r.status === 'pending').length,
    [reviews],
  );
  const newCount = useMemo(
    () =>
      reviews.filter((r) => Date.now() - toMillis(r.createdAt) <= SEVEN_DAYS_MS)
        .length,
    [reviews],
  );

  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      if (statusTab === 'new') {
        if (Date.now() - toMillis(r.createdAt) > SEVEN_DAYS_MS) return false;
      } else if (statusTab !== 'all' && r.status !== statusTab) {
        return false;
      }
      if (productFilter !== 'all' && r.productId !== productFilter) return false;
      if (ratingFilter !== 'all' && Math.round(r.rating) !== Number(ratingFilter)) {
        return false;
      }
      return true;
    });
  }, [reviews, statusTab, productFilter, ratingFilter]);

  const handleStatusChange = async (rev: ReviewRecord, nextStatus: ReviewStatus) => {
    setSavingId(rev.id);
    setFeedback(null);
    try {
      await updateDoc(doc(db, 'reviews', rev.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setReviews((prev) =>
        prev.map((item) =>
          item.id === rev.id ? { ...item, status: nextStatus } : item,
        ),
      );
      await onRefreshStoreReviews();
      setFeedback({
        ok: true,
        text:
          nextStatus === 'published'
            ? 'রিভিউটি প্রকাশ করা হয়েছে।'
            : nextStatus === 'spam'
              ? 'রিভিউটি স্প্যাম হিসেবে চিহ্নিত করা হয়েছে।'
              : 'রিভিউটি অপেক্ষমাণ তালিকায় নেওয়া হয়েছে।',
      });
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `reviews/${rev.id}`);
      } catch (wrapped) {
        console.error(wrapped);
      }
      setFeedback({ ok: false, text: 'স্ট্যাটাস আপডেট করা যায়নি।' });
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveReply = async (rev: ReviewRecord) => {
    setSavingId(rev.id);
    setFeedback(null);
    try {
      const cleanReply = replyDraft.trim().slice(0, 800);
      await updateDoc(doc(db, 'reviews', rev.id), {
        adminReply: cleanReply,
        adminRepliedAt: cleanReply ? serverTimestamp() : null,
        updatedAt: serverTimestamp(),
      });
      setReviews((prev) =>
        prev.map((item) =>
          item.id === rev.id
            ? { ...item, adminReply: cleanReply, adminRepliedAt: Date.now() }
            : item,
        ),
      );
      setReplyingId(null);
      setReplyDraft('');
      await onRefreshStoreReviews();
      setFeedback({ ok: true, text: 'AI BuySelling Team-এর উত্তর সেভ হয়েছে।' });
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `reviews/${rev.id}`);
      } catch (wrapped) {
        console.error(wrapped);
      }
      setFeedback({ ok: false, text: 'উত্তর সেভ করা যায়নি।' });
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (rev: ReviewRecord) => {
    setSavingId(rev.id);
    setFeedback(null);
    try {
      await deleteDoc(doc(db, 'reviews', rev.id));
      setReviews((prev) => prev.filter((item) => item.id !== rev.id));
      await onRefreshStoreReviews();
      setFeedback({ ok: true, text: 'রিভিউটি মুছে ফেলা হয়েছে।' });
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `reviews/${rev.id}`);
      } catch (wrapped) {
        console.error(wrapped);
      }
      setFeedback({ ok: false, text: 'রিভিউ মুছতে সমস্যা হয়েছে।' });
    } finally {
      setSavingId(null);
    }
  };

  const handleImportSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedImportProduct) return;
    setFeedback(null);

    if (!importPermission) {
      setFeedback({
        ok: false,
        text: 'ইমপোর্ট করার আগে কাস্টমারের অনুমতি নিশ্চিত করুন।',
      });
      return;
    }
    const cleanName = importName.trim();
    const cleanComment = importComment.trim();
    const cleanScreenshot = importScreenshot.trim();

    if (cleanName.length < 2 || cleanComment.length < 3) {
      setFeedback({
        ok: false,
        text: 'কাস্টমারের নাম এবং মতামত সঠিকভাবে লিখুন।',
      });
      return;
    }
    if (!isValidSafeHttpsUrl(cleanScreenshot)) {
      setFeedback({
        ok: false,
        text: 'স্ক্রিনশট লিংকটি অবশ্যই https:// দিয়ে শুরু হতে হবে।',
      });
      return;
    }

    setImporting(true);
    try {
      const planLabel = (importPlanLabel || selectedImportProduct.plans[0]?.label || 'Standard Plan').slice(0, 100);
      await addDoc(collection(db, 'reviews'), {
        productId: selectedImportProduct.id,
        productSlug: selectedImportProduct.slug,
        productName: selectedImportProduct.name.slice(0, 120),
        planLabel,
        accountType: deriveAccountType(planLabel),
        displayName: cleanName.slice(0, 60),
        avatarUrl: '',
        rating: Math.round(importRating),
        comment: cleanComment.slice(0, 2000),
        productAnswer: importAnswer.trim().slice(0, 500),
        screenshotUrl: cleanScreenshot,
        // Never fake verified buyer badge on manually imported feedback
        isVerified: false,
        source: 'admin_import',
        status: 'published',
        orderItemKey: '',
        userId: 'admin_import',
        helpfulCount: 0,
        adminReply: '',
        adminRepliedAt: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setImportName('');
      setImportComment('');
      setImportAnswer('');
      setImportScreenshot('');
      setImportRating(5);
      setImportPermission(false);
      setImportOpen(false);
      await loadReviews();
      await onRefreshStoreReviews();
      setFeedback({
        ok: true,
        text: 'অনুমতিপ্রাপ্ত কাস্টমার রিভিউটি সফলভাবে যোগ করা হয়েছে।',
      });
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, 'reviews');
      } catch (wrapped) {
        console.error(wrapped);
      }
      setFeedback({ ok: false, text: 'রিভিউ ইমপোর্ট করা যায়নি।' });
    } finally {
      setImporting(false);
    }
  };

  const verifiedPercent =
    analytics.count > 0
      ? Math.round((analytics.verifiedCount / analytics.count) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Analytics Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">মোট প্রকাশিত রিভিউ</p>
          <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {toBanglaNumber(analytics.count)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">গড় রেটিং</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-2xl font-bold text-slate-900 tabular-nums">
              {analytics.count > 0 ? formatRatingBn(analytics.average) : '০.০'}
            </span>
            <StarDisplay rating={analytics.average} size="sm" />
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">যাচাইকৃত ক্রেতা</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
            {toBanglaNumber(verifiedPercent)}%
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">অপেক্ষমাণ / নতুন</p>
          <p className="text-2xl font-bold text-amber-700 mt-1 tabular-nums">
            {toBanglaNumber(pendingCount)} / {toBanglaNumber(newCount)}
          </p>
        </div>
      </div>

      {/* Transparency Policy Reminder */}
      <div className="bg-amber-50/70 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-900 flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
        <p className="leading-relaxed">
          সততার নীতিমালা: শুধুমাত্র কম স্টার রেটিং দেওয়ার কারণে কোনো আসল ক্রেতার রিভিউ লুকাবেন না
          বা মুছবেন না। প্রকৃত স্প্যাম বা আপত্তিকর কনটেন্ট হলে তবেই &ldquo;স্প্যাম&rdquo; হিসেবে চিহ্নিত করুন।
        </p>
      </div>

      {/* Action Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              রিভিউ ম্যানেজমেন্ট
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              ক্রেতাদের রিভিউ অনুমোদন, রিপ্লাই এবং WhatsApp ফিডব্যাক পরিচালনা করুন।
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setImportOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>ফিডব্যাক যোগ করুন</span>
            </button>
            <button
              type="button"
              onClick={loadReviews}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {feedback && (
          <div
            className={`rounded-lg px-4 py-2.5 text-xs font-medium border ${
              feedback.ok
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-700'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Import Permitted Real Customer Feedback Form */}
        {importOpen && (
          <form
            onSubmit={handleImportSubmit}
            className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                অনুমতিপ্রাপ্ত আসল কাস্টমার ফিডব্যাক ইমপোর্ট
              </h3>
              <button
                type="button"
                onClick={() => setImportOpen(false)}
                className="text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  প্রোডাক্ট
                </label>
                <select
                  value={importProductId}
                  onChange={(e) => setImportProductId(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  প্যাকেজ
                </label>
                <select
                  value={importPlanLabel}
                  onChange={(e) => setImportPlanLabel(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                >
                  {(selectedImportProduct?.plans || []).map((pl) => (
                    <option key={pl.id} value={pl.label}>
                      {pl.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  কাস্টমারের নাম *
                </label>
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={importName}
                  onChange={(e) => setImportName(e.target.value)}
                  placeholder="যেমন: রাফিউল ভাইয়া"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <StarPicker value={importRating} onChange={setImportRating} />

            <textarea
              rows={3}
              required
              maxLength={2000}
              value={importComment}
              onChange={(e) => setImportComment(e.target.value)}
              placeholder="কাস্টমারের মূল মতামত (ভাষা, বানান ও ইমোজি অপরিবর্তিত রাখুন)..."
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                maxLength={500}
                value={importAnswer}
                onChange={(e) => setImportAnswer(e.target.value)}
                placeholder="প্রোডাক্ট-নির্দিষ্ট প্রশ্নের উত্তর (ঐচ্ছিক)"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
              />
              <input
                type="url"
                maxLength={500}
                value={importScreenshot}
                onChange={(e) => setImportScreenshot(e.target.value)}
                placeholder="স্ক্রিনশট https:// লিংক (ঐচ্ছিক)"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
              />
            </div>

            <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={importPermission}
                onChange={(e) => setImportPermission(e.target.checked)}
                className="mt-0.5 rounded border-slate-300"
              />
              <span>
                আমি নিশ্চিত করছি এটি একজন প্রকৃত কাস্টমারের ফিডব্যাক এবং এটি ওয়েবসাইটে প্রকাশের
                অনুমতি নেওয়া হয়েছে। (ম্যানুয়াল ইমপোর্টে ভুয়া &ldquo;যাচাইকৃত ক্রেতা&rdquo; ব্যাজ যুক্ত হবে না।)
              </span>
            </label>

            <button
              type="submit"
              disabled={importing}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white text-xs font-semibold rounded-lg cursor-pointer"
            >
              {importing ? 'সংরক্ষণ হচ্ছে...' : 'প্রকাশ করুন'}
            </button>
          </form>
        )}

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {(
              [
                { key: 'all', label: 'সকল রিভিউ' },
                { key: 'new', label: 'নতুন রিভিউ' },
                { key: 'pending', label: 'অপেক্ষমাণ রিভিউ' },
                { key: 'published', label: 'প্রকাশিত রিভিউ' },
                { key: 'spam', label: 'স্প্যাম' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setStatusTab(opt.key)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
                  statusTab === opt.key
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={productFilter}
              onChange={(e) => setProductFilter(e.target.value)}
              className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
            >
              <option value="all">সব প্রোডাক্ট</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
            >
              <option value="all">সব রেটিং</option>
              {[5, 4, 3, 2, 1].map((s) => (
                <option key={s} value={String(s)}>
                  {toBanglaNumber(s)} স্টার
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Reviews List */}
        {loading ? (
          <p className="text-sm text-slate-500 py-8 text-center">
            রিভিউ লোড হচ্ছে...
          </p>
        ) : filteredReviews.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">
            এই ফিল্টারে কোনো রিভিউ পাওয়া যায়নি।
          </p>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredReviews.map((rev) => (
              <div key={rev.id} className="py-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {rev.displayName}
                      </span>
                      {rev.isVerified && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                          <BadgeCheck className="w-3 h-3" />
                          <span>যাচাইকৃত ক্রেতা</span>
                        </span>
                      )}
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                          rev.status === 'published'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : rev.status === 'spam'
                              ? 'bg-rose-50 border-rose-200 text-rose-700'
                              : 'bg-amber-50 border-amber-200 text-amber-800'
                        }`}
                      >
                        {rev.status === 'published'
                          ? 'প্রকাশিত'
                          : rev.status === 'spam'
                            ? 'স্প্যাম'
                            : 'অপেক্ষমাণ'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <StarDisplay rating={rev.rating} size="xs" />
                      <span>·</span>
                      <span className="font-medium text-slate-700">
                        {rev.productName} ({rev.planLabel})
                      </span>
                      <span>·</span>
                      <span>{formatBangladeshReviewDate(rev.createdAt)}</span>
                      <span>·</span>
                      <span className="uppercase text-[10px] font-mono">
                        {rev.source}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {rev.status !== 'published' && (
                      <button
                        type="button"
                        disabled={savingId === rev.id}
                        onClick={() => handleStatusChange(rev, 'published')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg cursor-pointer"
                      >
                        <Check className="w-3 h-3" />
                        <span>প্রকাশ করুন</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setReplyingId(replyingId === rev.id ? null : rev.id);
                        setReplyDraft(rev.adminReply || '');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg cursor-pointer"
                    >
                      <Reply className="w-3 h-3" />
                      <span>রিপ্লাই</span>
                    </button>
                    {rev.status !== 'spam' && (
                      <button
                        type="button"
                        disabled={savingId === rev.id}
                        onClick={() => handleStatusChange(rev, 'spam')}
                        className="px-2.5 py-1.5 border border-amber-200 hover:bg-amber-50 text-amber-800 text-xs font-medium rounded-lg cursor-pointer"
                      >
                        স্প্যাম
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={savingId === rev.id}
                      onClick={() => handleDelete(rev)}
                      aria-label="Delete review"
                      className="p-1.5 border border-rose-200 hover:bg-rose-50 text-rose-700 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                  {rev.comment}
                </p>

                {rev.productAnswer && (
                  <p className="text-xs text-slate-600 bg-slate-50 rounded-lg px-3 py-2">
                    <strong>অতিরিক্ত উত্তর:</strong> {rev.productAnswer}
                  </p>
                )}

                {rev.adminReply && replyingId !== rev.id && (
                  <div className="bg-emerald-50/70 border border-emerald-100 rounded-lg px-3.5 py-2.5 text-xs text-slate-700">
                    <strong className="text-emerald-800">AI BuySelling Team:</strong>{' '}
                    {rev.adminReply}
                  </div>
                )}

                {replyingId === rev.id && (
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2">
                    <textarea
                      rows={2}
                      maxLength={800}
                      value={replyDraft}
                      onChange={(e) => setReplyDraft(e.target.value)}
                      placeholder="AI BuySelling Team হিসেবে রিপ্লাই লিখুন..."
                      className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-lg"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={savingId === rev.id}
                        onClick={() => handleSaveReply(rev)}
                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                      >
                        রিপ্লাই সেভ করুন
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReplyingId(null);
                          setReplyDraft('');
                        }}
                        className="px-3 py-1.5 border border-slate-200 text-slate-600 text-xs rounded-lg cursor-pointer"
                      >
                        বাতিল
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
