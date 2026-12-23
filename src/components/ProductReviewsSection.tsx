import { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  increment,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  BadgeCheck,
  Check,
  Edit3,
  Eye,
  Image as ImageIcon,
  MessageSquare,
  ShieldCheck,
  ThumbsUp,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { getDemoReviewsForProduct } from '../data/demoReviews';
import {
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
} from '../firebase';
import { Product, ReviewAccountType, ReviewRecord } from '../types';
import {
  computeRatingSummary,
  deriveAccountType,
  formatBangladeshReviewDate,
  formatRatingBn,
  getAvatarColorClass,
  getFeedbackQuestionForProduct,
  getLocalVotedReviewIds,
  getOrCreateVoterKey,
  isValidSafeHttpsUrl,
  markLocalReviewVoted,
  toBanglaNumber,
  toMillis,
} from '../utils/reviews';
import { StarDisplay, StarPicker } from './StarRating';

type ReviewFilterKey =
  | 'all'
  | 'latest'
  | 'helpful'
  | '5'
  | '4'
  | '3'
  | '2'
  | '1'
  | 'with_photo';

interface ProductReviewsSectionProps {
  product: Product;
  reviews: ReviewRecord[];
  loading: boolean;
  user: User | null;
  onRefreshReviews: () => Promise<void>;
}

const FILTER_OPTIONS: { key: ReviewFilterKey; label: string }[] = [
  { key: 'all', label: 'সব রিভিউ' },
  { key: 'latest', label: 'সর্বশেষ রিভিউ' },
  { key: 'helpful', label: 'সবচেয়ে উপকারী' },
  { key: '5', label: '৫ স্টার' },
  { key: '4', label: '৪ স্টার' },
  { key: '3', label: '৩ স্টার' },
  { key: '2', label: '২ স্টার' },
  { key: '1', label: '১ স্টার' },
  { key: 'with_photo', label: 'ছবি সহ রিভিউ' },
];

const INITIAL_VISIBLE = 5;

export function ProductReviewsSection({
  product,
  reviews,
  loading,
  user,
  onRefreshReviews,
}: ProductReviewsSectionProps) {
  const isDevPreview = import.meta.env.DEV;
  const [showDemoPreview, setShowDemoPreview] = useState<boolean>(false);

  const [filter, setFilter] = useState<ReviewFilterKey>('all');
  const [accountFilter, setAccountFilter] = useState<
    'all' | 'Shared' | 'Personal'
  >('all');
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

  const [formOpen, setFormOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<ReviewRecord | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [planLabel, setPlanLabel] = useState(product.plans[0]?.label || '');
  const [rating, setRating] = useState(5);
  const [productAnswer, setProductAnswer] = useState('');
  const [comment, setComment] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [votedIds, setVotedIds] = useState<Set<string>>(() =>
    getLocalVotedReviewIds(),
  );
  const [votingId, setVotingId] = useState<string | null>(null);
  const [localHelpfulDelta, setLocalHelpfulDelta] = useState<
    Record<string, number>
  >({});

  useEffect(() => {
    setPlanLabel(product.plans[0]?.label || 'Standard Plan');
    setVisibleCount(INITIAL_VISIBLE);
    setFilter('all');
    setAccountFilter('all');
    setEditingReview(null);
    setFormError('');
    setFormSuccess('');
  }, [product]);

  useEffect(() => {
    if (user?.displayName && !displayName && !editingReview) {
      setDisplayName(user.displayName.slice(0, 60));
    }
  }, [user, displayName, editingReview]);

  const demoReviews = useMemo(
    () => (isDevPreview ? getDemoReviewsForProduct(product.id) : []),
    [isDevPreview, product.id],
  );

  // Live reviews are strictly separated from dev-only demo preview records.
  const activeReviews =
    isDevPreview && showDemoPreview ? demoReviews : reviews;

  const summary = useMemo(
    () => computeRatingSummary(activeReviews),
    [activeReviews],
  );

  const productQuestion = getFeedbackQuestionForProduct(product.id);

  const filteredReviews = useMemo(() => {
    let list = [...activeReviews];

    if (accountFilter !== 'all') {
      list = list.filter((r) => r.accountType === accountFilter);
    }

    if (filter === 'with_photo') {
      list = list.filter((r) => Boolean(r.screenshotUrl));
    } else if (
      filter === '5' ||
      filter === '4' ||
      filter === '3' ||
      filter === '2' ||
      filter === '1'
    ) {
      const target = Number(filter);
      list = list.filter((r) => Math.round(r.rating) === target);
    }

    if (filter === 'helpful') {
      list.sort(
        (a, b) =>
          b.helpfulCount +
          (localHelpfulDelta[b.id] || 0) -
          (a.helpfulCount + (localHelpfulDelta[a.id] || 0)),
      );
    } else {
      list.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
    }

    return list;
  }, [activeReviews, filter, accountFilter, localHelpfulDelta]);

  const visibleReviews = filteredReviews.slice(0, visibleCount);
  const hasMore = visibleCount < filteredReviews.length;

  const hasAccountTypeSplit = useMemo(() => {
    const types = new Set(activeReviews.map((r) => r.accountType));
    return types.has('Shared') || types.has('Personal');
  }, [activeReviews]);

  const resetForm = () => {
    setEditingReview(null);
    setDisplayName(user?.displayName?.slice(0, 60) || '');
    setPlanLabel(product.plans[0]?.label || 'Standard Plan');
    setRating(5);
    setProductAnswer('');
    setComment('');
    setScreenshotUrl('');
    setFormError('');
  };

  const handleOpenEdit = (rev: ReviewRecord) => {
    setEditingReview(rev);
    setDisplayName(rev.displayName);
    setPlanLabel(rev.planLabel);
    setRating(rev.rating);
    setProductAnswer(rev.productAnswer || '');
    setComment(rev.comment);
    setScreenshotUrl(rev.screenshotUrl || '');
    setFormError('');
    setFormSuccess('');
    setFormOpen(true);
    setTimeout(() => {
      document
        .getElementById('review-form-card')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    const cleanName = displayName.trim();
    const cleanComment = comment.trim();
    const cleanAnswer = productAnswer.trim();
    const cleanScreenshot = screenshotUrl.trim();
    const cleanPlan = (planLabel || product.plans[0]?.label || 'Standard Plan').trim();
    const accountType: ReviewAccountType = deriveAccountType(cleanPlan);

    if (cleanName.length < 2 || cleanName.length > 60) {
      setFormError('অনুগ্রহ করে আপনার নাম লিখুন (কমপক্ষে ২ অক্ষর)।');
      return;
    }
    if (rating < 1 || rating > 5) {
      setFormError('অনুগ্রহ করে ১ থেকে ৫ স্টারের মধ্যে রেটিং দিন।');
      return;
    }
    if (cleanComment.length < 3 || cleanComment.length > 2000) {
      setFormError('অনুগ্রহ করে আপনার মতামত লিখুন (কমপক্ষে ৩ অক্ষর)।');
      return;
    }
    if (cleanAnswer.length > 500) {
      setFormError('অতিরিক্ত প্রশ্নের উত্তর ৫০০ অক্ষরের মধ্যে রাখুন।');
      return;
    }
    if (!isValidSafeHttpsUrl(cleanScreenshot)) {
      setFormError('স্ক্রিনশট লিংকটি অবশ্যই https:// দিয়ে শুরু হতে হবে।');
      return;
    }

    setSubmitting(true);
    try {
      if (editingReview) {
        await updateDoc(doc(db, 'reviews', editingReview.id), {
          rating: Math.round(rating),
          comment: cleanComment,
          productAnswer: cleanAnswer,
          planLabel: cleanPlan.slice(0, 100),
          accountType,
          displayName: cleanName,
          screenshotUrl: cleanScreenshot,
          updatedAt: serverTimestamp(),
        });
        setFormSuccess('আপনার রিভিউটি সফলভাবে আপডেট হয়েছে। ধন্যবাদ!');
        setFormOpen(false);
        resetForm();
        await onRefreshReviews();
      } else {
        await addDoc(collection(db, 'reviews'), {
          productId: product.id,
          productSlug: product.slug,
          productName: product.name.slice(0, 120),
          planLabel: cleanPlan.slice(0, 100),
          accountType,
          displayName: cleanName,
          avatarUrl:
            user?.photoURL && isValidSafeHttpsUrl(user.photoURL)
              ? user.photoURL.slice(0, 300)
              : '',
          rating: Math.round(rating),
          comment: cleanComment,
          productAnswer: cleanAnswer,
          screenshotUrl: cleanScreenshot,
          isVerified: false,
          source: 'website',
          status: 'pending',
          orderItemKey: '',
          userId: user ? user.uid : 'guest',
          helpfulCount: 0,
          adminReply: '',
          adminRepliedAt: null,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setFormSuccess(
          'ধন্যবাদ ভাইয়া! আপনার রিভিউটি জমা হয়েছে। যাচাই করে শীঘ্রই প্রকাশ করা হবে।',
        );
        setFormOpen(false);
        resetForm();
        await onRefreshReviews();
      }
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          editingReview ? OperationType.UPDATE : OperationType.CREATE,
          editingReview ? `reviews/${editingReview.id}` : 'reviews',
        );
      } catch {
        // Error logged by handleFirestoreError
      }
      setFormError(
        'রিভিউ জমা দিতে একটু সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleHelpful = async (rev: ReviewRecord) => {
    if (votedIds.has(rev.id) || votingId === rev.id) return;

    if (rev.isDemo) {
      setVotedIds((prev) => new Set(prev).add(rev.id));
      setLocalHelpfulDelta((prev) => ({
        ...prev,
        [rev.id]: (prev[rev.id] || 0) + 1,
      }));
      return;
    }

    setVotingId(rev.id);
    try {
      const voterKey = getOrCreateVoterKey();
      const voteId = `${rev.id}_${voterKey}`;
      const batch = writeBatch(db);
      batch.set(doc(db, 'reviewVotes', voteId), {
        reviewId: rev.id,
        voterKey,
        createdAt: serverTimestamp(),
      });
      batch.update(doc(db, 'reviews', rev.id), {
        helpfulCount: increment(1),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      markLocalReviewVoted(rev.id);
      setVotedIds((prev) => new Set(prev).add(rev.id));
      setLocalHelpfulDelta((prev) => ({
        ...prev,
        [rev.id]: (prev[rev.id] || 0) + 1,
      }));
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, `reviewVotes/${rev.id}`);
      } catch {
        // Ignore duplicate vote error
      }
    } finally {
      setVotingId(null);
    }
  };

  return (
    <section
      id="reviews"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-8 space-y-6 scroll-mt-24"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            আমাদের ক্রেতারা কী বলছেন?
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            যারা এই সাবস্ক্রিপশনটি নিয়েছেন, তাদের অভিজ্ঞতা জানুন।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isDevPreview && (
            <button
              type="button"
              onClick={() => setShowDemoPreview((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                showDemoPreview
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>
                {showDemoPreview ? 'লাইভ রিভিউ দেখুন' : 'ডেমো প্রিভিউ (Dev)'}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (formOpen && !editingReview) {
                setFormOpen(false);
              } else {
                resetForm();
                setFormSuccess('');
                setFormOpen(true);
              }
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" />
            <span>রিভিউ লিখুন</span>
          </button>
        </div>
      </div>

      {/* Dev Demo Warning Banner */}
      {isDevPreview && showDemoPreview && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-amber-900 flex items-start gap-2.5">
          <Eye className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <p className="leading-relaxed">
            <strong>ডেমো রিভিউ প্রিভিউ:</strong> এখানে দেখানো রিভিউগুলো শুধুমাত্র ডিজাইন ও
            লেআউট দেখার জন্য (Database-এ সংরক্ষিত নয় এবং লাইভ রেটিং বা SEO-তে যুক্ত হয় না)।
          </p>
        </div>
      )}

      {/* Success Toast */}
      {formSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{formSuccess}</span>
        </div>
      )}

      {/* Review Summary */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-slate-50 border border-slate-200/80 rounded-xl p-5">
        <div className="md:col-span-4 flex flex-col items-center justify-center text-center md:border-r md:border-slate-200 md:pr-6">
          <span className="text-4xl sm:text-5xl font-bold text-slate-900 tabular-nums">
            {summary.count > 0 ? formatRatingBn(summary.average) : '০.০'}
          </span>
          <StarDisplay
            rating={summary.average}
            size="lg"
            className="mt-2"
          />
          <p className="text-sm font-medium text-slate-700 mt-2">
            {summary.count > 0
              ? `মোট ${toBanglaNumber(summary.count)}টি রিভিউ`
              : 'এখনও কোনো রেটিং নেই'}
          </p>
          {summary.verifiedCount > 0 && (
            <p className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 mt-1">
              <BadgeCheck className="w-3.5 h-3.5" />
              <span>
                {toBanglaNumber(summary.verifiedCount)} জন যাচাইকৃত ক্রেতা
              </span>
            </p>
          )}
        </div>

        <div className="md:col-span-8 flex flex-col justify-center gap-2">
          {([5, 4, 3, 2, 1] as const).map((star) => {
            const count = summary.distribution[star];
            const percent =
              summary.count > 0
                ? Math.round((count / summary.count) * 100)
                : 0;
            const isSelected = filter === String(star);

            return (
              <button
                key={star}
                type="button"
                onClick={() =>
                  setFilter(isSelected ? 'all' : (String(star) as ReviewFilterKey))
                }
                className="flex items-center gap-3 text-xs sm:text-sm group cursor-pointer text-left"
              >
                <span className="w-14 shrink-0 font-medium text-slate-700 group-hover:text-emerald-700">
                  {toBanglaNumber(star)} স্টার
                </span>
                <span className="flex-1 h-2.5 bg-slate-200 rounded-full overflow-hidden">
                  <span
                    className={`block h-full rounded-full transition-all duration-300 ${
                      isSelected ? 'bg-emerald-600' : 'bg-amber-400'
                    }`}
                    style={{ width: `${percent}%` }}
                  />
                </span>
                <span className="w-12 text-right tabular-nums text-slate-500">
                  {toBanglaNumber(count)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Inline Review Submission / Edit Form */}
      {formOpen && (
        <form
          id="review-form-card"
          onSubmit={handleSubmit}
          className="bg-slate-50 border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                {editingReview
                  ? 'আপনার রিভিউ সম্পাদনা করুন'
                  : `${product.name} সম্পর্কে আপনার মতামত লিখুন`}
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                বাংলা, Banglish বা ইংরেজি—যেকোনো ভাষায় সহজেই লিখতে পারবেন।
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                resetForm();
              }}
              aria-label="Close review form"
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/60 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="review-display-name"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                আপনার নাম *
              </label>
              <input
                id="review-display-name"
                type="text"
                required
                maxLength={60}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="যেমন: তানভীর আহমেদ"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label
                htmlFor="review-plan"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                কোন প্যাকেজটি নিয়েছেন? *
              </label>
              <select
                id="review-plan"
                value={planLabel}
                onChange={(e) => setPlanLabel(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
              >
                {product.plans.map((p) => (
                  <option key={p.id} value={p.label}>
                    {p.label} ({p.duration})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">
              আপনার রেটিং দিন *
            </span>
            <StarPicker value={rating} onChange={setRating} />
          </div>

          <div>
            <label
              htmlFor="review-product-answer"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              {productQuestion} <span className="font-normal text-slate-500">(ঐচ্ছিক)</span>
            </label>
            <input
              id="review-product-answer"
              type="text"
              maxLength={500}
              value={productAnswer}
              onChange={(e) => setProductAnswer(e.target.value)}
              placeholder="সংক্ষেপে আপনার অভিজ্ঞতা লিখুন..."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div>
            <label
              htmlFor="review-comment"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              আপনার বিস্তারিত মতামত *
            </label>
            <textarea
              id="review-comment"
              rows={4}
              required
              maxLength={2000}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="যেমন: ভাইয়া পেমেন্ট করার পর দ্রুত ডেলিভারি পেয়েছি, সার্ভিস ভালো ছিল..."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div>
            <label
              htmlFor="review-screenshot"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              স্ক্রিনশট ছবির লিংক{' '}
              <span className="font-normal text-slate-500">(ঐচ্ছিক, https://)</span>
            </label>
            <input
              id="review-screenshot"
              type="url"
              maxLength={500}
              value={screenshotUrl}
              onChange={(e) => setScreenshotUrl(e.target.value)}
              placeholder="https://example.com/screenshot.jpg"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              নিরাপত্তার জন্য স্ক্রিনশটে আপনার পাসওয়ার্ড, ইমেইল বা ফোন নম্বর লুকিয়ে রাখুন।
            </p>
          </div>

          {!editingReview && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  ওয়েবসাইট থেকে দেওয়া রিভিউ যাচাইয়ের পর প্রকাশিত হবে।{' '}
                  {user
                    ? 'পরে চাইলে আপনার রিভিউটি সম্পাদনা করতে পারবেন।'
                    : 'পরে সম্পাদনা করতে চাইলে Google দিয়ে লগইন করে নিতে পারেন।'}
                </span>
              </div>
              {!user && (
                <button
                  type="button"
                  onClick={() => signInWithGoogle()}
                  className="text-emerald-700 font-semibold hover:underline cursor-pointer shrink-0"
                >
                  Google সাইন-ইন
                </button>
              )}
            </div>
          )}

          {formError && (
            <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2.5">
              {formError}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 min-h-[42px] bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              {submitting
                ? 'জমা হচ্ছে...'
                : editingReview
                  ? 'আপডেট সেভ করুন'
                  : 'রিভিউ জমা দিন'}
            </button>
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                resetForm();
              }}
              className="px-4 py-2.5 min-h-[42px] border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-white cursor-pointer"
            >
              বাতিল
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      {activeReviews.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {FILTER_OPTIONS.map((opt) => {
              const active = filter === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setFilter(opt.key);
                    setVisibleCount(INITIAL_VISIBLE);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {hasAccountTypeSplit && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium">অ্যাকাউন্ট টাইপ:</span>
              {(['all', 'Shared', 'Personal'] as const).map((type) => {
                const label =
                  type === 'all'
                    ? 'সবগুলো'
                    : type === 'Shared'
                      ? 'Shared'
                      : 'Personal';
                const active = accountFilter === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      setAccountFilter(type);
                      setVisibleCount(INITIAL_VISIBLE);
                    }}
                    className={`px-2.5 py-1 rounded-md font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-800'
                        : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Loading Skeleton */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="border border-slate-200 rounded-xl p-5 animate-pulse space-y-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-200" />
                <div className="space-y-1.5 flex-1">
                  <div className="h-3.5 w-32 bg-slate-200 rounded" />
                  <div className="h-3 w-48 bg-slate-100 rounded" />
                </div>
              </div>
              <div className="h-3.5 w-full bg-slate-100 rounded" />
              <div className="h-3.5 w-2/3 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      ) : activeReviews.length === 0 ? (
        <div className="border border-dashed border-slate-300 rounded-xl p-8 sm:p-10 text-center space-y-3 bg-slate-50/60">
          <p className="text-sm sm:text-base font-medium text-slate-800 whitespace-pre-line leading-relaxed">
            {'এখনও কোনো রিভিউ নেই।\nএই প্রোডাক্টটি কিনে থাকলে প্রথম রিভিউটি আপনিই দিন।'}
          </p>
          <button
            type="button"
            onClick={() => {
              resetForm();
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-slate-900 hover:bg-emerald-600 text-white text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer"
          >
            প্রথম রিভিউ লিখুন
          </button>
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="border border-slate-200 rounded-xl p-8 text-center space-y-2">
          <p className="text-sm text-slate-700">
            এই ফিল্টারে কোনো রিভিউ পাওয়া যায়নি।
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setAccountFilter('all');
            }}
            className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
          >
            সব রিভিউ দেখুন
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleReviews.map((rev) => {
            const initial = (rev.displayName.trim()[0] || 'ক').toUpperCase();
            const isOwner =
              !rev.isDemo && Boolean(user) && rev.userId === user?.uid;
            const helpfulTotal =
              rev.helpfulCount + (localHelpfulDelta[rev.id] || 0);
            const hasVoted = votedIds.has(rev.id);

            return (
              <article
                key={rev.id}
                className="border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3 bg-white hover:border-slate-300 transition-colors"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    {rev.avatarUrl && isValidSafeHttpsUrl(rev.avatarUrl) ? (
                      <img
                        src={rev.avatarUrl}
                        alt={rev.displayName}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                      />
                    ) : (
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${getAvatarColorClass(
                          rev.displayName,
                        )}`}
                      >
                        {initial}
                      </div>
                    )}

                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">
                          {rev.displayName}
                        </span>
                        {rev.isVerified && !rev.isDemo && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                            <BadgeCheck className="w-3 h-3" />
                            <span>যাচাইকৃত ক্রেতা</span>
                          </span>
                        )}
                        {rev.isDemo && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                            <span>ডেমো রিভিউ</span>
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <StarDisplay rating={rev.rating} size="xs" />
                        <span>·</span>
                        <span className="font-medium text-slate-700">
                          {rev.planLabel}
                        </span>
                        <span>·</span>
                        <span>{formatBangladeshReviewDate(rev.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(rev)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-emerald-700 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>সম্পাদনা</span>
                    </button>
                  )}
                </div>

                <p className="text-sm sm:text-[15px] text-slate-800 leading-relaxed whitespace-pre-line">
                  {rev.comment}
                </p>

                {rev.productAnswer && (
                  <div className="bg-slate-50 border border-slate-100 rounded-lg px-3.5 py-2.5 text-xs text-slate-700">
                    <span className="font-semibold text-slate-900 block mb-0.5">
                      {productQuestion}
                    </span>
                    <span>{rev.productAnswer}</span>
                  </div>
                )}

                {rev.screenshotUrl && isValidSafeHttpsUrl(rev.screenshotUrl) && (
                  <button
                    type="button"
                    onClick={() => setLightboxUrl(rev.screenshotUrl)}
                    className="group relative inline-flex items-center gap-2 border border-slate-200 rounded-lg p-1.5 hover:border-emerald-400 transition-colors cursor-pointer"
                  >
                    <img
                      src={rev.screenshotUrl}
                      alt={`${rev.displayName} review screenshot`}
                      referrerPolicy="no-referrer"
                      className="w-20 h-16 object-cover rounded"
                    />
                    <span className="inline-flex items-center gap-1 text-xs text-slate-600 group-hover:text-emerald-700 pr-2">
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>বড় করে দেখুন</span>
                    </span>
                  </button>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    disabled={hasVoted || votingId === rev.id}
                    onClick={() => handleHelpful(rev)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer disabled:cursor-default ${
                      hasVoted
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>উপকারী লেগেছে</span>
                    {helpfulTotal > 0 && (
                      <span className="tabular-nums font-semibold">
                        ({toBanglaNumber(helpfulTotal)})
                      </span>
                    )}
                  </button>
                </div>

                {rev.adminReply && (
                  <div className="bg-emerald-50/70 border border-emerald-100 rounded-lg px-4 py-3 space-y-1">
                    <p className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>AI BuySelling Team</span>
                    </p>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                      {rev.adminReply}
                    </p>
                  </div>
                )}
              </article>
            );
          })}

          {hasMore && (
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 5)}
                className="px-6 py-2.5 min-h-[42px] border border-slate-300 hover:border-slate-400 bg-white text-slate-800 text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                আরও রিভিউ দেখুন ({toBanglaNumber(filteredReviews.length - visibleCount)}টি বাকি)
              </button>
            </div>
          )}
        </div>
      )}

      {/* Screenshot Lightbox */}
      {lightboxUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="স্ক্রিনশট প্রিভিউ"
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <div
            className="relative max-w-3xl w-full bg-white rounded-xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxUrl(null)}
              aria-label="Close image preview"
              className="absolute top-3 right-3 w-9 h-9 rounded-full bg-slate-900/80 text-white flex items-center justify-center hover:bg-slate-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={lightboxUrl}
              alt="Customer review screenshot"
              referrerPolicy="no-referrer"
              className="w-full max-h-[80vh] object-contain bg-slate-950"
            />
          </div>
        </div>
      )}
    </section>
  );
}
