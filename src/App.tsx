import { onAuthStateChanged, User } from 'firebase/auth';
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
import { Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { ActiveView, Header } from './components/Header';
import { Hero } from './components/Hero';
import { HowItWorksAndFaq } from './components/HowItWorksAndFaq';
import { ProductCard } from './components/ProductCard';
import { ProductDetailView } from './components/ProductDetailView';
import { ProductModal } from './components/ProductModal';
import { ReviewSubmitPage } from './components/ReviewSubmitPage';
import { TrackOrderView } from './components/TrackOrderView';
import { DEFAULT_PRODUCTS, DEFAULT_STORE_SETTINGS } from './data/catalog';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { computeRatingSummary } from './utils/reviews';
import { applySeoForRoute } from './utils/seo';
import {
  CartItem,
  Product,
  ProductCategory,
  ProductPlan,
  ProductRatingSummary,
  ReviewRecord,
  StoreSettings,
} from './types';

const CART_STORAGE_KEY = 'aibuyselling_cart_v1';

const CATEGORIES: ('All' | ProductCategory)[] = [
  'All',
  'AI Assistants',
  'Video & Editing',
  'Voice & Audio',
];

function getRouteFromLocation(): {
  view: ActiveView;
  slug: string | null;
  reviewToken: string | null;
} {
  const path = window.location.pathname.replace(/\/+$/, '');
  if (path === '/admin' || window.location.hash === '#/admin') {
    return { view: 'admin', slug: null, reviewToken: null };
  }
  if (path === '/track') {
    return { view: 'track', slug: null, reviewToken: null };
  }
  if (path.startsWith('/review/')) {
    const token = path.slice('/review/'.length).trim();
    if (token) {
      return { view: 'review', slug: null, reviewToken: token };
    }
  }
  if (path.startsWith('/product/')) {
    const rawSlug = path.slice('/product/'.length).trim().toLowerCase();
    const slug =
      rawSlug === 'chatgpt-subscription-bd' ? 'chatgpt-plus' : rawSlug;
    if (slug) {
      return { view: 'product', slug, reviewToken: null };
    }
  }
  return { view: 'store', slug: null, reviewToken: null };
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [activeView, setActiveView] = useState<ActiveView>(
    () => getRouteFromLocation().view,
  );
  const [activeProductSlug, setActiveProductSlug] = useState<string | null>(
    () => getRouteFromLocation().slug,
  );
  const [activeReviewToken, setActiveReviewToken] = useState<string | null>(
    () => getRouteFromLocation().reviewToken,
  );
  const [trackCode, setTrackCode] = useState('');

  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [publishedReviews, setPublishedReviews] = useState<ReviewRecord[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(
    DEFAULT_STORE_SETTINGS,
  );
  const [selectedCategory, setSelectedCategory] = useState<
    'All' | ProductCategory
  >('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [modalProduct, setModalProduct] = useState<Product | null>(null);
  const [modalInitialPlan, setModalInitialPlan] = useState<ProductPlan | null>(
    null,
  );

  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const loadStorefrontData = useCallback(async () => {
    try {
      const productsQ = query(
        collection(db, 'products'),
        orderBy('sortOrder', 'asc'),
        limit(100),
      );
      const productsSnap = await getDocs(productsQ);
      if (!productsSnap.empty) {
        const baseBySlug = new Map(DEFAULT_PRODUCTS.map((p) => [p.slug, p]));
        const baseById = new Map(DEFAULT_PRODUCTS.map((p) => [p.id, p]));
        const loaded = productsSnap.docs.map((d) => {
          const data = d.data() as Omit<Product, 'id'>;
          const base = baseBySlug.get(data.slug) || baseById.get(d.id);
          return {
            ...(base || {}),
            id: d.id,
            ...data,
          };
        });
        const loadedIds = new Set(loaded.map((p) => p.id));
        const loadedSlugs = new Set(loaded.map((p) => p.slug));
        const missingDefaults = DEFAULT_PRODUCTS.filter(
          (p) => !loadedIds.has(p.id) && !loadedSlugs.has(p.slug),
        );
        const merged = [...loaded, ...missingDefaults].sort(
          (a, b) => a.sortOrder - b.sortOrder,
        );
        setProducts(merged);
      }

      const settingsSnap = await getDoc(doc(db, 'storeSettings', 'public'));
      if (settingsSnap.exists()) {
        setStoreSettings(settingsSnap.data() as StoreSettings);
      }
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.LIST, 'products');
      } catch (wrapped) {
        console.error(wrapped);
      }
    }
  }, []);

  const loadPublishedReviews = useCallback(async () => {
    setReviewsLoading(true);
    try {
      const reviewsQ = query(
        collection(db, 'reviews'),
        where('status', '==', 'published'),
        limit(500),
      );
      const snap = await getDocs(reviewsQ);
      setPublishedReviews(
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
    } finally {
      setReviewsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStorefrontData();
    loadPublishedReviews();
  }, [loadStorefrontData, loadPublishedReviews]);

  const reviewsByProduct = useMemo(() => {
    const map = new Map<string, ReviewRecord[]>();
    for (const rev of publishedReviews) {
      const list = map.get(rev.productId);
      if (list) {
        list.push(rev);
      } else {
        map.set(rev.productId, [rev]);
      }
    }
    return map;
  }, [publishedReviews]);

  const ratingsByProduct = useMemo(() => {
    const map = new Map<string, ProductRatingSummary>();
    for (const [productId, list] of reviewsByProduct.entries()) {
      map.set(productId, computeRatingSummary(list));
    }
    return map;
  }, [reviewsByProduct]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCategory =
        selectedCategory === 'All' || p.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.seoKeywords.toLowerCase().includes(q) ||
        Boolean(p.productTags?.some((tag) => tag.toLowerCase().includes(q)));
      return matchesCategory && matchesQuery;
    });
  }, [products, selectedCategory, searchQuery]);

  const activeProduct = useMemo(() => {
    if (!activeProductSlug) return null;
    return (
      products.find(
        (p) => p.slug === activeProductSlug || p.id === activeProductSlug,
      ) || null
    );
  }, [products, activeProductSlug]);

  useEffect(() => {
    applySeoForRoute({
      view: activeView,
      product: activeProduct,
      ratingSummary: activeProduct
        ? ratingsByProduct.get(activeProduct.id) || null
        : null,
    });
  }, [activeView, activeProduct, ratingsByProduct]);

  useEffect(() => {
    const syncRoute = () => {
      const next = getRouteFromLocation();
      setActiveView(next.view);
      setActiveProductSlug(next.slug);
      setActiveReviewToken(next.reviewToken);
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const handleNavigate = (view: ActiveView, sectionId?: string) => {
    setActiveView(view);
    if (view === 'store') {
      setActiveProductSlug(null);
      if (window.location.pathname !== '/' || window.location.hash) {
        window.history.pushState(null, '', '/');
      }
    } else if (view === 'track') {
      setActiveProductSlug(null);
      if (window.location.pathname !== '/track') {
        window.history.pushState(null, '', '/track');
      }
    }
    if (view === 'store' && sectionId) {
      setTimeout(() => {
        document
          .getElementById(sectionId)
          ?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenProductPage = (
    prod: Product,
    plan?: ProductPlan,
    hash?: string,
  ) => {
    setModalInitialPlan(plan || null);
    setActiveProductSlug(prod.slug);
    setActiveReviewToken(null);
    setActiveView('product');
    const targetPath = `/product/${prod.slug}${hash || ''}`;
    if (`${window.location.pathname}${window.location.hash}` !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    if (hash === '#reviews') {
      setTimeout(() => {
        document
          .getElementById('reviews')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const addItemToCart = (product: Product, plan: ProductPlan) => {
    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (item) => item.productId === product.id && item.planId === plan.id,
      );
      if (existingIdx >= 0) {
        return prev.map((item, idx) =>
          idx === existingIdx
            ? { ...item, quantity: Math.min(10, item.quantity + 1) }
            : item,
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          productName: product.name,
          planId: plan.id,
          planLabel: plan.label,
          duration: plan.duration,
          priceBdt: plan.priceBdt,
          quantity: 1,
          imageUrl: product.imageUrl,
        },
      ];
    });
  };

  const handleQuickAdd = (product: Product, plan: ProductPlan) => {
    addItemToCart(product, plan);
    setCartOpen(true);
  };

  const handleBuyNow = (product: Product, plan: ProductPlan) => {
    addItemToCart(product, plan);
    setCartOpen(true);
  };

  const handleUpdateQty = (
    productId: string,
    planId: string,
    delta: number,
  ) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.planId === planId
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (productId: string, planId: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.planId === planId),
      ),
    );
  };

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#F8F9FB] text-slate-900">
        <Header
          announcementText={storeSettings.announcementText}
          activeView={activeView}
          onNavigate={handleNavigate}
          cartCount={totalCartItems}
          onOpenCart={() => setCartOpen(true)}
        />

        <main className="flex-1">
          {activeView === 'store' && (
            <>
              <Hero
                whatsappNumber={storeSettings.whatsappNumber}
                onBrowseCatalog={() => handleNavigate('store', 'catalog')}
                onTrackOrder={() => handleNavigate('track')}
              />

              <section
                id="catalog"
                className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8"
              >
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                  <div>
                    <p className="text-xs font-medium text-emerald-700 mb-1.5">
                      জনপ্রিয় সাবস্ক্রিপশনসমূহ
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                      AI ও Creator Tools কালেকশন
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="টুল খুঁজুন (যেমন ChatGPT)..."
                        aria-label="Search digital tools"
                        className="pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600 w-56"
                      />
                    </div>

                    <div
                      className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto"
                      role="tablist"
                      aria-label="Filter products by category"
                    >
                      {CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          role="tab"
                          aria-selected={selectedCategory === cat}
                          onClick={() => setSelectedCategory(cat)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            selectedCategory === cat
                              ? 'bg-white text-slate-900 shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
                    <p className="text-sm font-medium text-slate-900">
                      কোনো সাবস্ক্রিপশন পাওয়া যায়নি
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory('All');
                        setSearchQuery('');
                      }}
                      className="mt-3 text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                    >
                      সবগুলো দেখুন
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                    {filteredProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        ratingSummary={ratingsByProduct.get(product.id)}
                        onSelectProduct={(prod, plan) => {
                          handleOpenProductPage(prod, plan);
                        }}
                        onViewReviews={(prod) => {
                          handleOpenProductPage(prod, undefined, '#reviews');
                        }}
                        onQuickAdd={handleQuickAdd}
                      />
                    ))}
                  </div>
                )}
              </section>

              <HowItWorksAndFaq
                bkashNumber={storeSettings.bkashNumber}
                whatsappNumber={storeSettings.whatsappNumber}
              />
            </>
          )}

          {activeView === 'product' && (
            activeProduct ? (
              <ProductDetailView
                product={activeProduct}
                whatsappNumber={storeSettings.whatsappNumber}
                initialPlan={modalInitialPlan}
                relatedProducts={products.filter(
                  (p) => p.id !== activeProduct.id,
                )}
                reviews={reviewsByProduct.get(activeProduct.id) || []}
                ratingSummary={ratingsByProduct.get(activeProduct.id)}
                reviewsLoading={reviewsLoading}
                user={user}
                onRefreshReviews={loadPublishedReviews}
                onBackToStore={() => handleNavigate('store', 'catalog')}
                onSelectRelated={(rel) => handleOpenProductPage(rel)}
                onAddToCart={addItemToCart}
                onBuyNow={handleBuyNow}
              />
            ) : (
              <section className="max-w-md mx-auto px-4 py-16 text-center">
                <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-4">
                  <h1 className="text-lg font-bold text-slate-900">
                    প্রোডাক্টটি পাওয়া যায়নি
                  </h1>
                  <p className="text-sm text-slate-600">
                    অনুগ্রহ করে আমাদের সব ডিজিটাল সাবস্ক্রিপশন দেখতে Catalog-এ ফিরে যান।
                  </p>
                  <button
                    type="button"
                    onClick={() => handleNavigate('store', 'catalog')}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg cursor-pointer"
                  >
                    Back to Catalog
                  </button>
                </div>
              </section>
            )
          )}

          {activeView === 'track' && (
            <TrackOrderView
              initialOrderCode={trackCode}
              user={user}
              authReady={authReady}
            />
          )}

          {activeView === 'review' && activeReviewToken && (
            <ReviewSubmitPage
              token={activeReviewToken}
              user={user}
              onBackToStore={() => handleNavigate('store', 'catalog')}
              onRefreshReviews={loadPublishedReviews}
            />
          )}

          {activeView === 'admin' && (
            <AdminDashboard
              user={user}
              authReady={authReady}
              products={products}
              storeSettings={storeSettings}
              onRefreshStore={loadStorefrontData}
              onRefreshReviews={loadPublishedReviews}
            />
          )}
        </main>

        <Footer storeSettings={storeSettings} onNavigate={handleNavigate} />

        <ProductModal
          product={modalProduct}
          initialPlan={modalInitialPlan}
          onClose={() => setModalProduct(null)}
          onAddToCart={addItemToCart}
          onBuyNow={handleBuyNow}
        />

        <CartCheckoutDrawer
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          items={cart}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onClearCart={() => setCart([])}
          storeSettings={storeSettings}
          user={user}
          onTrackCreatedOrder={(code) => {
            setTrackCode(code);
            handleNavigate('track');
          }}
        />
      </div>
    </ErrorBoundary>
  );
}
