import { useContext, useState, useEffect, useMemo, useCallback } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import { assets } from "../assets/assets";
import Title from '../components/Title';
import ProductItem from "../components/ProductItem";
import SEO from "../components/SEO";
import Breadcrumbs from "../components/Breadcrumbs";
import FaqAccordion from "../components/FaqAccordion";
import { COLLECTIONS, collectionBySlug, fillTokens } from "../utils/collections";
import { markAppReady } from "../utils/appReady";

const Collection = () => {
  const [searchParams] = useSearchParams();
  const { collectionSlug } = useParams();
  const collection = collectionBySlug(collectionSlug);
  const { products, search, showSearch } = useContext(ShopContext);
  const [showFilter, setShowFilter] = useState(false);
  const [filterProducts, setFilterProducts] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedSubCategories, setSelectedSubCategories] = useState([]);
  const [sortType, setSortType] = useState('default');
  const [backendCategories, setBackendCategories] = useState([]);
  const [categoryIdMap, setCategoryIdMap] = useState({});
  const [subcategoryIdMap, setSubcategoryIdMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const backendURL = import.meta.env.VITE_BACKEND_URL;

  // Facebook & TikTok Pixel tracking for collection view
  useEffect(() => {
    if (filterProducts.length === 0) return;

    // Facebook Pixel
    if (window.fbq) {
      window.fbq('track', 'ViewCategory', {
        content_category: 'Collection',
        content_type: 'product',
        num_items: filterProducts.length,
        search_term: search || undefined
      });

      console.log('📊 Facebook Pixel: Collection view tracked', {
        items: filterProducts.length,
        hasSearch: !!search
      });
    }

    // TikTok Pixel
    if (window.ttq) {
      window.ttq.track('ViewContent', {  // TikTok does not have ViewCategory, so we use ViewContent for category
        content_category: 'Collection',
        content_type: 'product',
        num_items: filterProducts.length,
        search_term: search || undefined
      });

      console.log('📊 TikTok Pixel: Collection view tracked', {
        items: filterProducts.length,
        hasSearch: !!search
      });
    }
  }, [filterProducts, search]);


  // Track individual product views (when product is visible)
  const trackProductView = useCallback((product) => {
    const price = product.discountprice > 0 ? product.discountprice : product.price;
    const categoryName = product.category || 'Product';

    // Facebook Pixel
    if (window.fbq) {
      window.fbq('track', 'ViewContent', {
        content_ids: [product._id],
        content_name: product.name,
        content_type: 'product',
        content_category: categoryName,
        value: price,
        currency: 'PKR'
      });
    }

    // TikTok Pixel
    if (window.ttq) {
      window.ttq.track('ViewContent', {
        content_id: product._id,
        content_name: product.name,
        content_type: 'product',
        content_category: categoryName,
        price: price,
        currency: 'PKR'
      });
    }

    console.log('📊 Product view tracked:', product.name);
  }, []);

  useEffect(() => {
    if (selectedCategories.length === 0) return;

    // Facebook
    if (window.fbq) {
      window.fbq('trackCustom', 'FilterByCategory', {
        categories: selectedCategories,
        num_categories: selectedCategories.length
      });
    }

    // TikTok
    if (window.ttq) {
      window.ttq.track('FilterByCategory', {
        categories: selectedCategories,
        num_categories: selectedCategories.length
      });
    }

    console.log('📊 Category filter applied:', selectedCategories);
  }, [selectedCategories]);


  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${backendURL}/api/categories`);
        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
        const data = await response.json();

        let categories = data.data || data.categories || data;
        if (!Array.isArray(categories)) throw new Error('Categories data is not an array');

        const idToNameMap = {};
        const subcategoryIdToNameMap = {};

        const transformedCategories = categories.map((cat) => {
          const categoryId = cat._id || cat.id;
          const categoryName = cat.name || cat.categoryName || cat.title || 'Category';

          if (categoryId) idToNameMap[categoryId] = categoryName;

          const subcategories = (cat.subcategories || cat.subCategories || []).map((sub) => {
            const subcategoryId = sub._id || sub.id;
            const subcategoryName = sub.name || sub.subcategoryName || sub.title || sub || 'Subcategory';
            if (subcategoryId) subcategoryIdToNameMap[subcategoryId] = subcategoryName;
            return { id: subcategoryId, name: subcategoryName };
          });

          return { id: categoryId, name: categoryName, subcategories };
        });

        setBackendCategories(transformedCategories);
        setCategoryIdMap(idToNameMap);
        setSubcategoryIdMap(subcategoryIdToNameMap);
        setError(null);
      } catch (error) {
        setError(error.message);
        const categoryMap = {};
        products.forEach(product => {
          if (!product || !product.category) return;
          if (!categoryMap[product.category]) categoryMap[product.category] = { name: product.category, subcategories: new Set() };
          if (product.subcategory) categoryMap[product.category].subcategories.add(product.subcategory);
        });

        setBackendCategories(Object.values(categoryMap).map(cat => ({
          name: cat.name,
          subcategories: Array.from(cat.subcategories).map(sub => ({ name: sub }))
        })));
      } finally {
        setLoading(false);
      }
    };

    if (backendURL) fetchCategories();
    else { setError('Backend URL configuration missing'); setLoading(false); }
  }, [backendURL]);

  // Helper functions
  const getCategoryName = useCallback((categoryId) => {
    return categoryIdMap[categoryId] || categoryId;
  }, [categoryIdMap]);

  const getSubcategoryName = useCallback((subcategoryId) => {
    return subcategoryIdMap[subcategoryId] || subcategoryId;
  }, [subcategoryIdMap]);

  const getCategoryId = useCallback((categoryName) => {
    return Object.keys(categoryIdMap).find(id => categoryIdMap[id] === categoryName) || categoryName;
  }, [categoryIdMap]);

  const getSubcategoryId = useCallback((subcategoryName) => {
    return Object.keys(subcategoryIdMap).find(id => subcategoryIdMap[id] === subcategoryName) || subcategoryName;
  }, [subcategoryIdMap]);

  // Toggle functions
  const toggleCategory = useCallback((categoryName) => {
    setSelectedCategories(prev =>
      prev.includes(categoryName) ? prev.filter(c => c !== categoryName) : [...prev, categoryName]
    );
    setSelectedSubCategories([]);
  }, []);

  const toggleSubCategory = useCallback((subcategoryName) => {
    setSelectedSubCategories(prev =>
      prev.includes(subcategoryName) ? prev.filter(s => s !== subcategoryName) : [...prev, subcategoryName]
    );
  }, []);

  // Reset all filters function
  const resetAllFilters = useCallback(() => {
    setSelectedCategories([]);
    setSelectedSubCategories([]);
    setSortType('default');
  }, []);

  // A /collection/<slug> page that mirrors a DB category preselects it, so the sidebar filters
  // stay in sync with the page the visitor landed on. Concern-led collections list products by
  // slug instead and are applied in the filter effect below.
  useEffect(() => {
    if (collection?.categories?.length) setSelectedCategories(collection.categories);
    else if (collection) setSelectedCategories([]);
  }, [collection]);

  // Sync URL search parameters to category & bestseller filters
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      const resolved = categoryIdMap[categoryParam] || categoryParam;
      setSelectedCategories([resolved]);
    }
    const subcategoryParam = searchParams.get('subcategory');
    if (subcategoryParam) {
      const resolvedSub = subcategoryIdMap[subcategoryParam] || subcategoryParam;
      setSelectedSubCategories([resolvedSub]);
    }
    if (searchParams.get('bestseller') === 'true') {
      setSortType('bestseller');
    }
  }, [searchParams, categoryIdMap, subcategoryIdMap]);

  // The products this page is actually about: a concern-led collection's own list when there is
  // one, narrowed by whatever category the visitor ticked. Everything the sidebar offers as a
  // subcategory filter is derived from this, so /collection/hair-fall-oils never offers "Neem
  // Soap" or "Keratin Shampoo" as a way to filter a list of oils.
  const scopedProducts = useMemo(() => {
    let scoped = products;

    if (collection?.productSlugs) {
      scoped = collection.productSlugs
        .map(slug => scoped.find(p => p.slug === slug))
        .filter(Boolean);
    }

    if (selectedCategories.length > 0) {
      scoped = scoped.filter(item => {
        const itemCategoryId = String(typeof item.category === 'object' ? item.category?._id : item.category || '');
        const itemCategoryName = String(getCategoryName(itemCategoryId) || (typeof item.category === 'object' ? item.category?.name : '') || item.category || '');

        return selectedCategories.some(selectedCat => {
          if (!selectedCat) return false;
          const targetStr = String(selectedCat).trim().toLowerCase();
          const selectedCategoryId = String(getCategoryId(selectedCat) || '').toLowerCase();

          return (
            (itemCategoryId && itemCategoryId.toLowerCase() === targetStr) ||
            (selectedCategoryId && itemCategoryId && itemCategoryId.toLowerCase() === selectedCategoryId) ||
            (itemCategoryName && itemCategoryName.toLowerCase() === targetStr) ||
            (item.category && String(item.category).toLowerCase() === targetStr)
          );
        });
      });
    }

    return scoped;
  }, [products, collection, selectedCategories, getCategoryName, getCategoryId]);

  // Subcategories actually represented by the products in scope, in the order the admin's
  // category tree lists them.
  const getAvailableSubcategories = useCallback(() => {
    const present = new Set();
    scopedProducts.forEach(product => {
      const subId = String(typeof product.subcategory === 'object' ? product.subcategory?._id : product.subcategory || '');
      const subName =
        getSubcategoryName(subId) ||
        (typeof product.subcategory === 'object' ? product.subcategory?.name : '') ||
        product.subcategory;
      if (subName) present.add(String(subName));
    });

    const ordered = [];
    backendCategories.forEach(cat => {
      (cat.subcategories || []).forEach(sub => {
        if (present.has(sub.name) && !ordered.includes(sub.name)) ordered.push(sub.name);
      });
    });
    // Anything the products name that the category tree doesn't know about still gets offered,
    // rather than silently dropping a filter the grid would respond to.
    present.forEach(name => {
      if (!ordered.includes(name)) ordered.push(name);
    });

    return ordered;
  }, [scopedProducts, backendCategories, getSubcategoryName]);

  // Apply filters and sorting
  useEffect(() => {
    let productsCopy = [...scopedProducts];

    // Search filter
    if (showSearch && search) {
      productsCopy = productsCopy.filter(item =>
        item.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Sub-category filter
    if (selectedSubCategories.length > 0) {
      productsCopy = productsCopy.filter(item => {
        const itemSubcategoryId = String(typeof item.subcategory === 'object' ? item.subcategory?._id : item.subcategory || '');
        const itemSubcategoryName = String(getSubcategoryName(itemSubcategoryId) || (typeof item.subcategory === 'object' ? item.subcategory?.name : '') || item.subcategory || '');

        return selectedSubCategories.some(selectedSub => {
          if (!selectedSub) return false;
          const targetStr = String(selectedSub).trim().toLowerCase();
          const selectedSubcategoryId = String(getSubcategoryId(selectedSub) || '').toLowerCase();

          return (
            (itemSubcategoryId && itemSubcategoryId.toLowerCase() === targetStr) ||
            (selectedSubcategoryId && itemSubcategoryId && itemSubcategoryId.toLowerCase() === selectedSubcategoryId) ||
            (itemSubcategoryName && itemSubcategoryName.toLowerCase() === targetStr) ||
            (item.subcategory && String(item.subcategory).toLowerCase() === targetStr)
          );
        });
      });
    }

    // Apply sorting
    switch (sortType) {
      case 'low-high':
        productsCopy.sort((a, b) => (a.discountprice || a.price) - (b.discountprice || b.price));
        break;
      case 'high-low':
        productsCopy.sort((a, b) => (b.discountprice || b.price) - (a.discountprice || a.price));
        break;
      case 'bestseller':
        productsCopy.sort((a, b) => {
          const aBest = a.bestseller ? 1 : 0;
          const bBest = b.bestseller ? 1 : 0;
          return bBest - aBest;
        });
        break;
      case 'rating':
        productsCopy.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      default:
        // A concern-led collection keeps the curated order from collections.js, which is also the
        // order the prerendered HTML shows, so React's first render doesn't reshuffle the grid.
        if (!collection?.productSlugs) {
          productsCopy.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
        }
        break;
    }

    setFilterProducts(productsCopy);
  }, [
    scopedProducts,
    collection,
    search,
    showSearch,
    selectedSubCategories,
    sortType,
    getSubcategoryName,
    getSubcategoryId
  ]);

  // Get product counts for categories
  const getCategoryProductCount = useCallback((categoryName) => {
    const categoryId = getCategoryId(categoryName);
    return products.filter(product => {
      const productCategoryId = product.category;
      const productCategoryName = getCategoryName(productCategoryId);
      return productCategoryId === categoryId || productCategoryName === categoryName;
    }).length;
  }, [products, getCategoryId, getCategoryName]);

  // Get product counts for subcategories. Counted over the page's own products, so the number
  // beside a filter matches what ticking it would actually leave in the grid.
  const getSubcategoryProductCount = useCallback((subcategoryName) => {
    const subcategoryId = getSubcategoryId(subcategoryName);
    return scopedProducts.filter(product => {
      const productSubcategoryId = product.subcategory;
      const productSubcategoryName = getSubcategoryName(productSubcategoryId);
      return productSubcategoryId === subcategoryId || productSubcategoryName === subcategoryName;
    }).length;
  }, [scopedProducts, getSubcategoryId, getSubcategoryName]);

  // Signal ready for static-first swap as soon as collection data finishes loading
  useEffect(() => {
    if (!loading) markAppReady();
  }, [loading]);

  // Check if any filters are active
  const hasActiveFilters = selectedCategories.length > 0 || selectedSubCategories.length > 0 || sortType !== 'default';

  // Collection-page copy: same text and tokens the prerendered HTML uses, so React's swap-in
  // doesn't change the words on screen.
  const pageCopy = useMemo(() => {
    if (!collection) return null;
    const prices = filterProducts.map(p => (p.discountprice && p.discountprice < p.price ? p.discountprice : p.price)).filter(n => n > 0);
    const money = (n) => `Rs. ${Number(n).toLocaleString('en-PK')}`;
    const vars = {
      count: filterProducts.length,
      priceRange: prices.length
        ? (Math.min(...prices) === Math.max(...prices)
          ? money(prices[0])
          : `${money(Math.min(...prices))} to ${money(Math.max(...prices))}`)
        : '',
      phone: '+92 324 1572294',
    };
    return {
      url: `https://naturabliss.pk/collection/${collection.slug}`,
      intro: fillTokens(collection.intro, vars),
      faqs: collection.faqs.map(f => ({ q: fillTokens(f.q, vars), a: fillTokens(f.a, vars) })),
    };
  }, [collection, filterProducts]);

  // An unknown /collection/<slug>: the build writes no page for it, so Vercel already serves a
  // real 404 to crawlers. Keep the app honest about it too instead of showing all products.
  if (collectionSlug && !collection) {
    return (
      <div className="w-full bg-white border-t border-gray-100">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center gap-4 py-24 text-center">
          <SEO title="Collection not found | Natura Bliss" noindex />
          <h1 className="prata-regular text-3xl text-[#17220E]">Collection not found</h1>
          <p className="text-gray-600 max-w-md">That range doesn’t exist. Browse the full catalogue instead.</p>
          <Link to="/collection" className="rounded-xl bg-[#587a3b] px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#486530]">
            All products
          </Link>
        </div>
      </div>
    );
  }

  // Available subcategories
  const availableSubcategories = getAvailableSubcategories();

  // Show error state
  if (error) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center h-64 gap-4">
        <div className="text-red-500 text-lg font-medium">Error loading categories</div>
        <div className="text-gray-500 text-sm">{error}</div>
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-2.5 bg-[#587a3b] text-white hover:bg-[#486530] transition-colors rounded-xl shadow-sm font-medium cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#587a3b]"></div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white border-t border-gray-100">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col gap-6 lg:flex-row lg:gap-10">
      {collection ? (
        <SEO
          title={collection.title}
          description={collection.description}
          canonical={pageCopy.url}
          schema={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "CollectionPage",
                "@id": `${pageCopy.url}#collection`,
                "name": collection.h1,
                "url": pageCopy.url,
                "description": collection.description,
                "mainEntity": {
                  "@type": "ItemList",
                  "name": collection.h1,
                  "numberOfItems": filterProducts.length,
                  "itemListElement": filterProducts.map((p, i) => ({
                    "@type": "ListItem",
                    "position": i + 1,
                    "url": `https://naturabliss.pk/product/${p.slug}`,
                    "name": p.name
                  }))
                }
              },
              {
                "@type": "FAQPage",
                "@id": `${pageCopy.url}#faq`,
                "mainEntity": pageCopy.faqs.map(f => ({
                  "@type": "Question",
                  "name": f.q,
                  "acceptedAnswer": { "@type": "Answer", "text": f.a }
                }))
              }
            ]
          }}
        />
      ) : (
        <SEO
          title="100% Pure Organic Skincare & Cold-Pressed Oils in Pakistan | Collection"
          description="Shop pure extra-virgin cold-pressed oils, botanical shampoos, artisan handmade soaps, and Gluta beauty products in Pakistan. Nationwide Cash on Delivery."
          canonical="https://naturabliss.pk/collection"
          schema={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "CollectionPage",
                "@id": "https://naturabliss.pk/collection#collection",
                "name": "Natura Bliss Product Collection",
                "url": "https://naturabliss.pk/collection",
                "description": "Authentic organic skincare, cold-pressed oils, and herbal haircare with nationwide delivery in Pakistan.",
                "mainEntity": {
                  "@type": "ItemList",
                  "numberOfItems": filterProducts.length,
                  "itemListElement": filterProducts.map((p, i) => ({
                    "@type": "ListItem",
                    "position": i + 1,
                    "url": `https://naturabliss.pk/product/${p.slug}`,
                    "name": p.name
                  }))
                }
              },
              {
                "@type": "OfferCatalog",
                "@id": "https://naturabliss.pk/collection#catalog",
                "name": "Natura Bliss product ranges",
                "url": "https://naturabliss.pk/collection",
                "itemListElement": COLLECTIONS.map((c, i) => ({
                  "@type": "OfferCatalog",
                  "position": i + 1,
                  "name": c.h1,
                  "url": `https://naturabliss.pk/collection/${c.slug}`
                }))
              }
            ]
          }}
        />
      )}
      {/* Filters Sidebar */}
      {/* The filter panel stays pinned while the grid scrolls past it on desktop. self-start stops
          the flex row from stretching the aside to full height, which would make sticky a no-op;
          top-28 clears the sticky header (same 7rem the article headings use for scroll-mt), and the
          max-height lets the panel scroll on its own if it ever outgrows a short viewport. Left
          static below lg, where it is a collapsible drawer above the grid rather than a column. */}
      <aside className="w-full lg:w-64 flex-shrink-0 lg:sticky lg:top-28 lg:self-start lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
        <button
          type="button"
          onClick={() => setShowFilter(!showFilter)}
          className="w-full lg:w-auto flex items-center justify-between gap-2 rounded-xl border border-[#E8EFE2] bg-[#F5F8F2] px-4 py-2.5 lg:border-0 lg:bg-transparent lg:p-0 cursor-pointer"
        >
          <span className="prata-regular text-lg sm:text-xl text-[#17220E]">Filters</span>
          <img
            className={`h-3 lg:hidden transition-transform ${showFilter ? 'rotate-90' : ''}`}
            src={assets.dropdown_icon}
            alt=""
          />
        </button>

        <div className={`mt-4 rounded-2xl border border-[#E8EFE2] bg-[#F5F8F2]/60 p-5 ${showFilter ? 'block' : 'hidden'} lg:block`}>
          {error && (
            <div className="mb-4 p-2.5 bg-yellow-50 border border-yellow-200 rounded-xl text-xs text-yellow-900">
              <strong>Note:</strong> Using fallback categories. {error}
            </div>
          )}

          {/* Categories Section */}
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#3b5327]">Categories</p>
          <div className="flex flex-col gap-2.5 text-sm text-[#17220E]">
            {backendCategories.length > 0 ? (
              backendCategories.map(cat => {
                const productCount = getCategoryProductCount(cat.name);
                return (
                  <label key={cat.name} className="flex gap-2.5 items-center cursor-pointer hover:text-[#587a3b] transition-colors">
                    <input
                      className="w-4 h-4 accent-[#587a3b] cursor-pointer rounded"
                      type="checkbox"
                      checked={selectedCategories.includes(cat.name)}
                      onChange={() => toggleCategory(cat.name)}
                    />
                    <span className="flex justify-between items-center w-full">
                      <span>{cat.name}</span>
                      <span className="text-[#587a3b] bg-white border border-[#E8EFE2] rounded-full px-2 py-0.5 text-[11px] font-medium">{productCount}</span>
                    </span>
                  </label>
                );
              })
            ) : (
              <div className="text-gray-500 text-sm">No categories available</div>
            )}
          </div>

          {/* Subcategories Section */}
          {availableSubcategories.length > 0 && (
            <>
              <p className="mt-6 mb-3 pt-4 border-t border-[#E8EFE2] text-xs font-bold uppercase tracking-wider text-[#3b5327]">Subcategories</p>
              <div className="flex flex-col gap-2.5 text-sm text-[#17220E]">
                {availableSubcategories.map(sub => {
                  const productCount = getSubcategoryProductCount(sub);
                  return (
                    <label key={sub} className="flex gap-2.5 items-center cursor-pointer hover:text-[#587a3b] transition-colors">
                      <input
                        className="w-4 h-4 accent-[#587a3b] cursor-pointer rounded"
                        type="checkbox"
                        checked={selectedSubCategories.includes(sub)}
                        onChange={() => toggleSubCategory(sub)}
                        disabled={productCount === 0}
                      />
                      <span className="flex justify-between items-center w-full">
                        <span className={productCount === 0 ? 'text-gray-400' : ''}>
                          {sub}
                        </span>
                        <span className={`rounded-full border border-[#E8EFE2] bg-white px-2 py-0.5 text-[11px] font-medium ${productCount === 0 ? 'text-gray-400' : 'text-[#587a3b]'}`}>{productCount}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </>
          )}

          {/* Clear Filters Button */}
          {hasActiveFilters && (
            <button
              onClick={resetAllFilters}
              className="mt-5 w-full rounded-xl border border-[#587a3b] py-2 text-xs font-semibold uppercase tracking-wider text-[#3b5327] hover:bg-[#587a3b] hover:text-white transition-colors cursor-pointer"
            >
              Clear all filters
            </button>
          )}
        </div>
      </aside>

      {/* Products Grid */}
      <div className="flex-1 min-w-0">
        <Breadcrumbs
          items={[
            { label: 'Collection', path: '/collection' },
            collection
              ? { label: collection.name }
              : (selectedCategories.length === 1 ? { label: selectedCategories[0] } : null)
          ].filter(Boolean)}
        />

        {collection && (
          <header className="mb-8">
            <h1 className="prata-regular text-2xl sm:text-3xl lg:text-4xl text-[#17220E] mb-3">{collection.h1}</h1>
            <p className="text-gray-600 leading-relaxed text-sm sm:text-base">{pageCopy.intro}</p>
            <div className="mt-4 rounded-xl bg-[#F5F8F2] border border-[#E8EFE2] px-4 py-2.5 text-xs sm:text-sm font-medium text-[#3b5327]">
              Cold-pressed without heat or hexane · No parabens, sulfates or mineral oil · Small batches
              from Talagang, Punjab · Cash on delivery nationwide · 7-day replacement on damaged parcels
            </div>

            <h2 className="prata-regular mt-8 mb-3 text-xl text-[#17220E]">{collection.choose.title}</h2>
            <div className="overflow-x-auto rounded-2xl border border-[#E8EFE2]">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr>
                    {collection.choose.head.map((h, i) => (
                      <th key={i} className="border-b border-r last:border-r-0 border-[#E8EFE2] bg-[#F5F8F2] p-3 text-left font-semibold text-[#17220E]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {collection.choose.rows.map((row, i) => (
                    <tr key={i} className="border-b last:border-b-0 border-[#E8EFE2]">
                      {row.map((cell, j) => (
                        <td key={j} className="border-r last:border-r-0 border-[#E8EFE2] p-3 align-top text-gray-600">{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </header>
        )}

        <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-gray-100">
          <div>
            {collection
              ? <Title text1={'OUR'} text2={'RANGE'} />
              : <Title text1={'ALL'} text2={'COLLECTIONS'} />}
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              Showing {filterProducts.length} of {products.length} products
            </p>
          </div>

          {/* Sort Dropdown */}
          <select
            onChange={(e) => setSortType(e.target.value)}
            className="border border-[#E8EFE2] bg-[#F5F8F2] text-[#17220E] px-4 py-2.5 text-sm rounded-xl font-medium focus:outline-none focus:border-[#587a3b] cursor-pointer"
            value={sortType}
          >
            <option value="default">Sort by: Relevance</option>
            <option value="bestseller">Sort by: Bestseller</option>
            <option value="rating">Sort by: Highest Rated</option>
            <option value="low-high">Sort by: Price: Low to High</option>
            <option value="high-low">Sort by: Price: High to Low</option>
          </select>
        </div>

        {/* Active Filters Display */}
        {hasActiveFilters && (
          <div className="mb-5 flex flex-wrap gap-2">
            {selectedCategories.map(cat => (
              <span
                key={cat}
                className="bg-[#F5F8F2] border border-[#D2DEC5] text-[#3b5327] px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1.5"
              >
                {cat}
                <button
                  onClick={() => setSelectedCategories(prev => prev.filter(c => c !== cat))}
                  className="text-[#3b5327] hover:text-[#17220E] font-bold cursor-pointer"
                >
                  ×
                </button>
              </span>
            ))}
            {selectedSubCategories.map(sub => (
              <span
                key={sub}
                className="bg-[#F5F8F2] border border-[#D2DEC5] text-[#3b5327] px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1.5"
              >
                {sub}
                <button
                  onClick={() => setSelectedSubCategories(prev => prev.filter(s => s !== sub))}
                  className="text-[#3b5327] hover:text-[#17220E] font-bold cursor-pointer"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Products Grid */}
        {filterProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
            {filterProducts.map((item) => (
              <ProductItem
                key={item._id}
                id={item._id}
                slug={item.slug}
                image={item.image && item.image.length > 0 ? item.image[0] : assets.logo}
                name={item.name}
                price={item.price}
                discount={item.discountprice}
                rating={item.rating || 0}
                bestseller={item.bestseller}
                // Add onClick to track product view when clicked
                onClick={() => trackProductView(item)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 rounded-2xl bg-[#F5F8F2] border border-[#E8EFE2]">
            <p className="text-gray-600 text-lg">No products found matching your filters.</p>
            {hasActiveFilters && (
              <button
                onClick={resetAllFilters}
                className="mt-4 px-6 py-2.5 rounded-xl bg-[#587a3b] text-white text-sm font-semibold hover:bg-[#486530] transition-colors cursor-pointer"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}

        {/* Collection page: safety note, FAQs and links across to the other ranges */}
        {collection && (
          <section className="mt-12">
            {collection.note && (
              <p className="border-l-4 border-[#587a3b] bg-[#F5F8F2] rounded-r-xl p-4 text-sm italic leading-relaxed text-[#17220E]">
                {collection.note}
              </p>
            )}

            {/* Same accordion the homepage uses, so the two pages read as one site. The answers
                stay in the DOM while collapsed, so the FAQPage schema above still matches what a
                crawler can read on the page. */}
            <h2 className="prata-regular mb-4 mt-10 text-xl sm:text-2xl text-[#17220E]">Frequently asked questions</h2>
            <FaqAccordion items={pageCopy.faqs} idPrefix="collection-faq" />

            <h2 className="prata-regular mb-3 mt-10 text-xl text-[#17220E]">Other ranges</h2>
            <ul className="flex flex-wrap gap-2 text-sm">
              {COLLECTIONS.filter(x => x.slug !== collection.slug).map(x => (
                <li key={x.slug}>
                  <Link to={`/collection/${x.slug}`} className="inline-block rounded-full bg-[#F5F8F2] border border-[#E8EFE2] px-3.5 py-1.5 text-[#3b5327] hover:border-[#587a3b] transition-colors">{x.h1}</Link>
                </li>
              ))}
              <li><Link to="/collection" className="inline-block rounded-full bg-[#587a3b] px-3.5 py-1.5 text-white hover:bg-[#486530] transition-colors">All products</Link></li>
            </ul>
          </section>
        )}

        {/* Pakistan Regional Shopping Guide & Trust */}
        <div className="mt-14 pt-8 border-t border-gray-100">
          <div className="bg-[#F5F8F2] rounded-2xl p-6 md:p-8 border border-[#E8EFE2] text-left">
            <h2 className="prata-regular text-xl sm:text-2xl text-[#17220E] mb-3">
              Buy 100% Pure Organic Skincare &amp; Cold-Pressed Oils Online in Pakistan
            </h2>
            <p className="text-gray-600 text-sm leading-relaxed mb-5">
              Natura Bliss is proud to bring you pure, unadulterated cold-pressed seed oils, botanical hair therapies, and handmade skincare across all provinces of Pakistan. From our extraction facility in Chakwal, Punjab to your doorstep in Karachi, Lahore, Islamabad, Rawalpindi, Peshawar, Multan, Quetta, or any rural district — we deliver authentic nature straight to your home.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-5 border-t border-[#E8EFE2] text-sm">
              <div className="bg-white rounded-xl p-4 border border-[#E8EFE2]">
                <strong className="text-[#17220E] block mb-1">Cash on Delivery (COD)</strong>
                <span className="text-gray-600 text-xs">Pay cash at doorstep on delivery anywhere in Pakistan.</span>
              </div>
              <div className="bg-white rounded-xl p-4 border border-[#E8EFE2]">
                <strong className="text-[#17220E] block mb-1">100% Extra-Virgin &amp; Unrefined</strong>
                <span className="text-gray-600 text-xs">Zero heat damage, zero mineral oil, zero synthetic perfumes.</span>
              </div>
              <div className="bg-white rounded-xl p-4 border border-[#E8EFE2]">
                <strong className="text-[#17220E] block mb-1">Fast 2-4 Days Shipping</strong>
                <span className="text-gray-600 text-xs">Dispatched within 24 hours with SMS and WhatsApp tracking.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default Collection;