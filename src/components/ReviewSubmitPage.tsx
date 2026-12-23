import { User } from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { ArrowLeft, BadgeCheck, CheckCircle2, ShieldAlert } from 'lucide-react';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { ReviewTokenItem, ReviewTokenRecord } from '../types';
import {
  getFeedbackQuestionForProduct,
  isValidSafeHttpsUrl,
  toMillis,
} from '../utils/reviews';
import { StarDisplay, StarPicker } from './StarRating';

interface ReviewSubmitPageProps {
  token: string;
  user: User | null;
  onBackToStore: () => void;
  onRefreshReviews: () => Promise<void>;
}

interface SubmittedInfo {
  rating: number;
  comment: string;
}

export function ReviewSubmitPage({
  token,
  user,
  onBackToStore,
  onRefreshReviews,
}: ReviewSubmitPageProps) {
  const [loading, setLoading] = useState(true);
  const [tokenData, setTokenData] = useState<ReviewTokenRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedMap, setSubmittedMap] = useState<
    Record<string, SubmittedInfo>
  >({});

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [displayName, setDisplayName] = useState('');
  const [rating, setRating] = useState(5);
  const [productAnswer, setProductAnswer] = useState('');
  const [comment, setComment] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const loadToken = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      if (!/^[a-zA-Z0-9_-]{16,64}$/.test(token)) {
        setErrorMsg('রিভিউ লিংকটি সঠিক নয়। অনুগ্রহ করে সঠিক লিংকে ক্লিক করুন।');
        setLoading(false);
        return;
      }

      const snap = await getDoc(doc(db, 'reviewTokens', token));
      if (!snap.exists()) {
        setErrorMsg(
          'এই রিভিউ লিংকটি পাওয়া যায়নি অথবা মেয়াদ শেষ হয়ে গেছে।',
        );
        setLoading(false);
        return;
      }

      const raw = snap.data() as Omit<ReviewTokenRecord, 'id'>;
      if (raw.status !== 'active') {
        setErrorMsg('এই রিভিউ লিংকটি বর্তমানে নিষ্ক্রিয় রয়েছে।');
        setLoading(false);
        return;
      }

      const expiresMs = toMillis(raw.expiresAt);
      if (expiresMs < Date.now()) {
        setErrorMsg('এই রিভিউ লিংকটির মেয়াদ শেষ হয়ে গেছে।');
        setLoading(false);
        return;
      }

      const record: ReviewTokenRecord = { id: snap.id, ...raw };
      setTokenData(record);
      setDisplayName(record.displayName || '');

      const existingReviews: Record<string, SubmittedInfo> = {};
      await Promise.all(
        record.items.map(async (item) => {
          const revId = `rev_${item.orderItemKey}`;
          try {
            const revSnap = await getDoc(doc(db, 'reviews', revId));
            if (revSnap.exists()) {
              const d = revSnap.data() as { rating: number; comment: string };
              existingReviews[item.orderItemKey] = {
                rating: d.rating,
                comment: d.comment,
              };
            }
          } catch {
            // Item not yet reviewed
          }
        }),
      );
      setSubmittedMap(existingReviews);

      const firstPendingIdx = record.items.findIndex(
        (i) => !existingReviews[i.orderItemKey],
      );
      setActiveIndex(firstPendingIdx >= 0 ? firstPendingIdx : 0);
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.GET,
          `reviewTokens/${token}`,
        );
      } catch {
        // Logged
      }
      setErrorMsg(
        'রিভিউ পেজ লোড করতে সমস্যা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।',
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadToken();
  }, [loadToken]);

  const activeItem: ReviewTokenItem | null =
    tokenData?.items[activeIndex] || null;
  const isItemSubmitted = activeItem
    ? Boolean(submittedMap[activeItem.orderItemKey])
    : false;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!tokenData || !activeItem) return;
    setFormError('');

    const cleanName = displayName.trim();
    const cleanComment = comment.trim();
    const cleanAnswer = productAnswer.trim();
    const cleanScreenshot = screenshotUrl.trim();

    if (cleanName.length < 2 || cleanName.length > 60) {
      setFormError('অনুগ্রহ করে আপনার নাম লিখুন (কমপক্ষে ২ অক্ষর)।');
      return;
    }
    if (rating < 1 || rating > 5) {
      setFormError('অনুগ্রহ করে ১ থেকে ৫ স্টার সিলেক্ট করুন।');
      return;
    }
    if (cleanComment.length < 3 || cleanComment.length > 2000) {
      setFormError('অনুগ্রহ করে কমপক্ষে ৩ অক্ষরে আপনার মতামত লিখুন।');
      return;
    }
    if (!isValidSafeHttpsUrl(cleanScreenshot)) {
      setFormError('স্ক্রিনশট লিংকটি অবশ্যই https:// দিয়ে শুরু হতে হবে।');
      return;
    }

    setSubmitting(true);
    try {
      const reviewId = `rev_${activeItem.orderItemKey}`;
      const batch = writeBatch(db);

      batch.set(doc(db, 'reviews', reviewId), {
        productId: activeItem.productId,
        productSlug: activeItem.productSlug,
        productName: activeItem.productName.slice(0, 120),
        planLabel: activeItem.planLabel.slice(0, 100),
        accountType: activeItem.accountType,
        displayName: cleanName,
        avatarUrl:
          user?.photoURL && isValidSafeHttpsUrl(user.photoURL)
            ? user.photoURL.slice(0, 300)
            : '',
        rating: Math.round(rating),
        comment: cleanComment,
        productAnswer: cleanAnswer.slice(0, 500),
        screenshotUrl: cleanScreenshot,
        isVerified: true,
        source: 'whatsapp_link',
        status: 'published',
        orderItemKey: activeItem.orderItemKey,
        userId: user ? user.uid : 'whatsapp_buyer',
        helpfulCount: 0,
        adminReply: '',
        adminRepliedAt: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // Private split-collection receipt verifying active reviewToken without exposing token publicly
      batch.set(doc(db, 'reviewReceipts', reviewId), {
        reviewId,
        tokenId: tokenData.id,
        orderItemKey: activeItem.orderItemKey,
        itemIndex: activeIndex,
        productId: activeItem.productId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await batch.commit();

      setSubmittedMap((prev) => ({
        ...prev,
        [activeItem.orderItemKey]: {
          rating: Math.round(rating),
          comment: cleanComment,
        },
      }));
      setComment('');
      setProductAnswer('');
      setScreenshotUrl('');
      setRating(5);
      await onRefreshReviews();
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.CREATE,
          `reviews/rev_${activeItem.orderItemKey}`,
        );
      } catch {
        // Logged
      }
      setFormError(
        'রিভিউ জমা দিতে সমস্যা হয়েছে। এই আইটেমের রিভিউ আগে জমা হয়ে থাকতে পারে।',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <section className="max-w-xl mx-auto px-4 py-16">
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3 animate-pulse">
          <div className="h-5 w-40 bg-slate-200 rounded mx-auto" />
          <div className="h-4 w-64 bg-slate-100 rounded mx-auto" />
        </div>
      </section>
    );
  }

  if (errorMsg || !tokenData) {
    return (
      <section className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4">
          <ShieldAlert className="w-10 h-10 text-amber-600 mx-auto" />
          <h1 className="text-lg font-bold text-slate-900">
            লিংকটি পাওয়া যায়নি
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {errorMsg || 'এই রিভিউ লিংকটি আর কার্যকর নয়।'}
          </p>
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>স্টোরে ফিরে যান</span>
          </button>
        </div>
      </section>
    );
  }

  const allReviewed = tokenData.items.every(
    (item) => Boolean(submittedMap[item.orderItemKey]),
  );

  return (
    <section className="max-w-2xl mx-auto px-4 py-10 sm:py-12 space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
            <BadgeCheck className="w-3.5 h-3.5" />
            <span>যাচাইকৃত অর্ডার রিভিউ</span>
          </span>
          <h1 className="text-2xl font-bold text-slate-900">
            আসসালামু আলাইকুম {tokenData.displayName} ভাইয়া!
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            AI BuySelling থেকে সাবস্ক্রিপশন নেওয়ার জন্য ধন্যবাদ। মাত্র ৩০ সেকেন্ডে আপনার
            সৎ মতামত জানিয়ে দিন—এতে আপনার নামের পাশে{' '}
            <strong className="text-emerald-700">যাচাইকৃত ক্রেতা</strong> ব্যাজ যুক্ত হবে।
          </p>
        </div>

        {/* Item Switcher for Multi-item Orders */}
        {tokenData.items.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {tokenData.items.map((item, idx) => {
              const done = Boolean(submittedMap[item.orderItemKey]);
              const active = idx === activeIndex;
              return (
                <button
                  key={item.orderItemKey}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    setFormError('');
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                    active
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : done
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  {done && <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>
                    {item.productName} ({item.planLabel})
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {activeItem && isItemSubmitted ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 space-y-3 text-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h2 className="text-lg font-bold text-slate-900">
              জাযাকাল্লাহু খাইরান! রিভিউ জমা হয়েছে
            </h2>
            <p className="text-sm text-slate-700">
              <strong>{activeItem.productName}</strong> ({activeItem.planLabel}) এর জন্য
              আপনার যাচাইকৃত রিভিউটি সফলভাবে প্রকাশিত হয়েছে।
            </p>
            <div className="bg-white border border-emerald-100 rounded-lg p-4 text-left space-y-1.5 max-w-md mx-auto">
              <StarDisplay
                rating={submittedMap[activeItem.orderItemKey].rating}
                size="sm"
              />
              <p className="text-sm text-slate-700 whitespace-pre-line">
                {submittedMap[activeItem.orderItemKey].comment}
              </p>
            </div>
            {allReviewed && (
              <button
                type="button"
                onClick={onBackToStore}
                className="mt-2 inline-flex items-center gap-1.5 px-5 py-2.5 bg-slate-900 hover:bg-emerald-600 text-white text-sm font-semibold rounded-lg cursor-pointer"
              >
                <span>হোমপেজে ফিরে যান</span>
              </button>
            )}
          </div>
        ) : (
          activeItem && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-sm">
                <p className="text-xs text-slate-500">কেনা প্যাকেজ</p>
                <p className="font-bold text-slate-900">
                  {activeItem.productName} — {activeItem.planLabel}
                </p>
              </div>

              <div>
                <label
                  htmlFor="verified-name"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  পাবলিক ডিসপ্লে নাম *
                </label>
                <input
                  id="verified-name"
                  type="text"
                  required
                  maxLength={60}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  আপনার ফোন নম্বর, ইমেইল বা TrxID কখনোই প্রকাশ করা হবে না।
                </p>
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                  আপনার রেটিং দিন *
                </span>
                <StarPicker value={rating} onChange={setRating} />
              </div>

              <div>
                <label
                  htmlFor="verified-question"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  {getFeedbackQuestionForProduct(activeItem.productId)}{' '}
                  <span className="font-normal text-slate-500">(ঐচ্ছিক)</span>
                </label>
                <input
                  id="verified-question"
                  type="text"
                  maxLength={500}
                  value={productAnswer}
                  onChange={(e) => setProductAnswer(e.target.value)}
                  placeholder="সংক্ষেপে লিখুন..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label
                  htmlFor="verified-comment"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  আপনার অভিজ্ঞতা লিখুন (বাংলা / Banglish) *
                </label>
                <textarea
                  id="verified-comment"
                  rows={4}
                  required
                  maxLength={2000}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="সার্ভিস, ডেলিভারি আর একাউন্ট ব্যবহার করে আপনার কেমন লাগলো..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label
                  htmlFor="verified-screenshot"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  স্ক্রিনশট লিংক{' '}
                  <span className="font-normal text-slate-500">(ঐচ্ছিক, https://)</span>
                </label>
                <input
                  id="verified-screenshot"
                  type="url"
                  maxLength={500}
                  value={screenshotUrl}
                  onChange={(e) => setScreenshotUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                />
              </div>

              {formError && (
                <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2.5">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 min-h-[46px] bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                {submitting ? 'জমা হচ্ছে...' : 'যাচাইকৃত রিভিউ জমা দিন'}
              </button>
            </form>
          )
        )}
      </div>
    </section>
  );
}
