import { useContext, useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { ShopContext } from '../context/ShopContext';
import RelatedProduct from '../components/RelatedProduct';
import SEO from '../components/SEO';
import Breadcrumbs from '../components/Breadcrumbs';
import { getOptimizedImageUrl } from '../utils/imageOptimizer';
import { getPreloadedData } from '../utils/preloadedData';
import { markAppReady } from '../utils/appReady';
import { categoryPath } from '../utils/collections';
import {
  FaStar,
  FaStarHalf,
  FaRegStar,
  FaWhatsapp,
  FaThumbsUp,
  FaThumbsDown,
  FaTimes,
  FaUserShield,
  FaCheckCircle,
  FaLeaf,
  FaTruck,
  FaMapMarkerAlt,
  FaSearchPlus,
  FaShoppingCart,
  FaCheck,
  FaShieldAlt,
  FaAward
} from 'react-icons/fa';
import { toast } from 'react-toastify';

// Contextual internal linking: product -> related hair and skin care guides
const CLINICAL_GUIDES_MAP = [
  {
    keywords: ['rosemary'],
    slug: 'rosemary-oil-hair-growth-pakistan-guide',
    title: 'Rosemary Oil for Hair Growth in Pakistan: What the Research Shows',
    tag: 'Hair Growth Guide',
    description: 'What published research comparing rosemary oil with 2% minoxidil found, plus safe carrier oil dilution ratios for Pakistani hair.'
  },
  {
    keywords: ['charcoal'],
    slug: 'lahore-smog-skin-damage-charcoal-detox-blackheads-pakistan',
    title: 'Lahore Smog Skin Damage & Charcoal Detox for Blackheads',
    tag: 'Pore Detox Guide',
    description: 'How activated bamboo charcoal lifts PM2.5 smog particulates and blackheads, paired with sweet almond oil barrier repair.'
  },
  {
    keywords: ['neem'],
    slug: 'neem-soap-benefits-cystic-acne-pakistan-monsoon',
    title: 'Neem Soap for Acne and Monsoon Breakouts in Pakistan',
    tag: 'Acne Care',
    description: 'Explore antimicrobial botanical actives, sebum balancing, and non-comedogenic acne healing for Pakistani climate conditions.'
  },
  {
    keywords: ['gluta shine'],
    slug: 'sun-tan-removal-two-tone-skin-pakistan-gluta-shine-rice-soap',
    title: 'Sun Tan & Two-Tone Commuter Skin Removal in Pakistan',
    tag: 'Sun Tan Care',
    description: 'A gentle Gluta Shine and handcrafted rice soap routine for reversing commuter sun tan without harsh bleaching.'
  },
  {
    keywords: ['rice'],
    slug: 'rice-soap-benefits-skin-whitening-pakistan-glass-skin',
    title: 'Rice Soap for Dark Spots and Glass Skin in Pakistan',
    tag: 'Brightening Guide',
    description: 'How fermented rice water, ferulic acid and phytic acid are traditionally used to even out dark spots and dullness.'
  },
  {
    keywords: ['kre-bio'],
    slug: 'split-ends-heat-damage-straightener-pakistan-coconut-kre-bio-guide',
    title: 'Split Ends (Do-Munhe Baal) & Heat Damage Repair Guide',
    tag: 'Damage Repair',
    description: 'Virgin coconut oil cortex protection and Kre-Bio keratin conditioner routine for flat-iron and heat-styled hair.'
  },
  {
    keywords: ['shampoo', 'coconut'],
    slug: 'hard-water-hair-fall-solution-pakistan-karachi-lahore',
    title: 'Hard Water Hair Fall in Karachi and Lahore: What Helps',
    tag: 'Hair Fall Guide',
    description: 'Why high-TDS tanker and bore water causes breakage, and a practical washing routine for Karachi and Lahore.'
  },
  {
    keywords: ['sesame'],
    slug: 'cracked-heels-phatee-aeryan-winter-dry-hands-sesame-oil-pakistan',
    title: 'Cracked Heels (Phatee Aeryan) & Winter Hand Repair',
    tag: 'Winter Repair',
    description: 'Traditional cold-pressed Sesame Oil (Til ka Tail) and pure Desi Ghee therapy for dry heels and winter hands.'
  },
  {
    keywords: ['almond'],
    slug: 'almond-oil-dark-circles-pakistan-under-eye-treatment',
    title: 'Almond Oil for Dark Circles: Does It Actually Work?',
    tag: 'Under-Eye Care',
    description: 'Explore cold-pressed Vitamin E absorption, under-eye vascular tone improvement, and darkness reduction guidelines.'
  },
  {
    keywords: ['castor'],
    slug: 'castor-oil-eyelashes-eyebrows-hairline-pakistan',
    title: 'Castor Oil for Eyebrows, Eyelashes and Hairline in Pakistan',
    tag: 'Hair Growth Guide',
    description: 'Explore prostaglandin D2 modulation, natural eyelash follicle stimulation, and overnight density application techniques.'
  },
  {
    keywords: ['804', 'serum', 'desi ghee', 'ghee'],
    slug: 'postpartum-hair-fall-delivery-telogen-effluvium-pakistan-804-serum',
    title: 'Postpartum Hair Fall (Telogen Effluvium) Guide in Pakistan',
    tag: 'Postpartum Hair',
    description: 'Gentle 804 Serum and traditional care regimen supporting fragile roots after childbirth.'
  },
  {
    keywords: ['kalonji', 'blackseed'],
    slug: 'male-baldness-receding-hairline-patchy-beard-blackseed-rosemary-pakistan',
    title: 'Male Baldness & Patchy Beard Regrowth in Pakistan',
    tag: 'Men Hair & Beard',
    description: 'Cold-pressed Kalonji (Blackseed) and Rosemary oil routine targeting receding hairlines and patchy beard areas.'
  },
  {
    keywords: ['pumpkin', 'onion'],
    slug: 'pcos-hormonal-hair-thinning-pakistan-natural-dht-blocker',
    title: 'PCOS and Hormonal Hair Thinning in Pakistan: Natural Options',
    tag: 'Hormonal Hair Care',
    description: 'How pumpkin seed oil and kalonji are traditionally used for hormonal thinning, and when to see a doctor instead.'
  },
  {
    keywords: ['no frac', 'olive'],
    slug: 'compromised-skin-barrier-winter-dryness-pakistan-no-frac-olive-oil',
    title: 'Compromised Skin Barrier & Winter Dryness Recovery',
    tag: 'Barrier Repair',
    description: 'Biomimetic No Frac Night Cream and extra virgin olive oil routine for stinging, parched winter skin.'
  },
  {
    keywords: ['gluta fair', 'gluta wash'],
    slug: 'melasma-chhaiyan-treatment-pakistan-without-steroids',
    title: 'Melasma (Chhaiyan) in Pakistan: Evening Out Skin Without Steroids',
    tag: 'Melasma Care',
    description: 'A gentle routine for stubborn facial pigmentation that avoids steroids, mercury and harsh bleaching agents.'
  },
  {
    keywords: ['lotion', 'gluta care'],
    slug: 'dark-knuckles-hands-feet-whitening-pakistan-safe-routine',
    title: 'Dark Knuckles, Hands and Feet: A Safe Brightening Routine',
    tag: 'Brightening Guide',
    description: 'Explore deep stratum corneum exfoliation and occlusive botanical hydration for heavily tanned hands and feet.'
  }
];

const Product = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { products, currency, addToCart, user, token, backendUrl } = useContext(ShopContext);

  const [productData, setProductData] = useState(null);
  const [image, setImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [reviewImages, setReviewImages] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [expandDesc, setExpandDesc] = useState(false);
  const [reviewSort, setReviewSort] = useState('recent');
  const [filterRating, setFilterRating] = useState(null);
  const reviewsSectionRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [error, setError] = useState(null);

  // Error states have no main image to wait for: show the app right away
  useEffect(() => {
    if (error) markAppReady();
  }, [error]);
  const [loading, setLoading] = useState(true);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState(null);

  const matchedClinicalGuides = useMemo(() => {
    if (!productData) return [];
    const nameStr = `${productData.name || ''} ${productData.slug || ''}`.toLowerCase();
    return CLINICAL_GUIDES_MAP.filter((guide) =>
      guide.keywords.some((k) => nameStr.includes(k))
    ).slice(0, 3);
  }, [productData]);

  // Categories & Variants State
  const [backendCategories, setBackendCategories] = useState([]);
  const [availableSubcategories, setAvailableSubcategories] = useState([]);
  const [selectedSubcategory, setSelectedSubcategory] = useState('');

  // Use ref to track if addToCart was called to prevent multiple calls
  const addToCartCalledRef = useRef(false);
  const whatsappButtonRef = useRef(null);

  // Email masking function
  const maskEmail = (email) => {
    if (!email || typeof email !== 'string') return 'Unknown User';

    if (email.includes('***@') || !email.includes('@')) return email;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return email;

    const [localPart, domain] = email.split('@');

    if (localPart.length === 1) {
      return `${localPart}***@${domain}`;
    }

    const firstChar = localPart[0];
    const maskedLocalPart = firstChar + '***';

    return `${maskedLocalPart}@${domain}`;
  };

  // Fetch categories from backend for variants support
  useEffect(() => {
    const fetchCategories = async () => {
      if (!backendUrl) return;
      try {
        const response = await axios.get(`${backendUrl}/api/categories`);
        let categories = response.data;
        if (categories && categories.data && Array.isArray(categories.data)) {
          categories = categories.data;
        } else if (categories && categories.categories && Array.isArray(categories.categories)) {
          categories = categories.categories;
        }

        if (Array.isArray(categories)) {
          const transformed = categories.map((cat) => ({
            id: cat._id || cat.id,
            name: cat.name || 'Category',
            subcategories: (cat.subcategories || []).map((sub) => ({
              id: sub._id || sub.id,
              name: sub.name || 'Subcategory'
            }))
          }));
          setBackendCategories(transformed);
        }
      } catch (err) {
        console.error('Error fetching categories for variants:', err);
      }
    };

    fetchCategories();
  }, [backendUrl]);

  // Fetch product data and reviews
  useEffect(() => {
    const fetchProductData = async () => {
      setLoading(true);
      setError(null);

      if (!slug) {
        setError('Product not found');
        setLoading(false);
        return;
      }

      // 1. Try the product list in context, then the product embedded in the prerendered page
      const preloaded = getPreloadedData()?.product;
      const preloadedMatch = preloaded && (preloaded.slug === slug || preloaded._id === slug) ? preloaded : null;
      const fromList = products.find((item) => item.slug === slug || item._id === slug);
      // Keep the prerendered page's locally served main photo (localImage) when the catalogue loads
      const product = fromList
        ? (preloadedMatch?.localImage ? { ...fromList, localImage: preloadedMatch.localImage } : fromList)
        : preloadedMatch;

      if (product) {
        setProductData(product);
        if (product.variants && product.variants.length > 0) {
          setSelectedVariant(product.variants[0]);
        } else {
          setSelectedVariant(null);
        }
        setImage(product.image?.[0] || '');
        setError(null);
        fetchProductReviews(product._id);
        setLoading(false);
      } else {
        // 2. If not found in context, fetch from API
        try {
          const response = await axios.post(`${backendUrl}/api/product/single`, { productId: slug });
          if (response.data.success) {
            const fetchedProduct = response.data.product;
            setProductData(fetchedProduct);
            if (fetchedProduct.variants && fetchedProduct.variants.length > 0) {
              setSelectedVariant(fetchedProduct.variants[0]);
            } else {
              setSelectedVariant(null);
            }
            setImage(fetchedProduct.image?.[0] || '');
            fetchProductReviews(fetchedProduct._id);
            setError(null);
          } else {
            setError('Product not found');
          }
        } catch (err) {
          console.error("Fetch Product Error:", err);
          setError('Failed to load product');
        } finally {
          setLoading(false);
        }
      }
    };

    if (products && products.length > 0) {
      fetchProductData();
    } else if (products !== undefined) {
      fetchProductData();
    }
  }, [slug, products, backendUrl]);

  // Determine available subcategories/variants for the current product
  useEffect(() => {
    if (productData?.category && backendCategories.length > 0) {
      const categoryId = productData.category;
      const category = backendCategories.find(
        (cat) => cat.id === categoryId || cat.name === categoryId
      );

      if (category && category.subcategories && category.subcategories.length > 0) {
        setAvailableSubcategories(category.subcategories);

        if (productData.subcategory) {
          const subcat = category.subcategories.find(
            (sub) => sub.id === productData.subcategory || sub.name === productData.subcategory
          );
          if (subcat) {
            setSelectedSubcategory(subcat.id);
          } else {
            setSelectedSubcategory(productData.subcategory);
          }
        }
      } else {
        setAvailableSubcategories([]);
        setSelectedSubcategory('');
      }
    }
  }, [productData, backendCategories]);

  // Variant products map: subcategory -> product
  const variantProducts = useMemo(() => {
    if (!productData?.category || !products.length || !availableSubcategories.length) return {};

    const variants = {};
    availableSubcategories.forEach((subcat) => {
      const variant = products.find(
        (p) =>
          (p.category === productData.category || p.category === productData.category?._id) &&
          (p.subcategory === subcat.id || p.subcategory === subcat.name)
      );
      if (variant) {
        variants[subcat.id] = variant;
      }
    });
    return variants;
  }, [productData, products, availableSubcategories]);

  // Handle switching variant
  const handleSubcategoryChange = useCallback((subcategoryId) => {
    if (!subcategoryId || subcategoryId === selectedSubcategory) return;
    setSelectedSubcategory(subcategoryId);

    const targetProduct = variantProducts[subcategoryId] || products.find(
      (p) =>
        (p.category === productData?.category || p.category === productData?.category?._id) &&
        (p.subcategory === subcategoryId)
    );

    if (targetProduct) {
      if (targetProduct.slug) {
        navigate(`/product/${targetProduct.slug}`);
      } else if (targetProduct._id) {
        navigate(`/product/${targetProduct._id}`);
      }
    }
  }, [selectedSubcategory, variantProducts, products, productData, navigate]);

  // Resolve human-readable category name from backendCategories, productData, or products list
  const resolvedCategoryName = useMemo(() => {
    if (!productData?.category) return '';

    // If category is an object with a name property
    if (typeof productData.category === 'object' && productData.category !== null) {
      if (productData.category.name) return productData.category.name;
    }

    const catId = typeof productData.category === 'string' ? productData.category : productData.category?.toString();

    // 1. Look up by id or name in backendCategories
    if (backendCategories && backendCategories.length > 0) {
      const matched = backendCategories.find(
        (c) => c.id === catId || c.name === catId || c._id === catId
      );
      if (matched?.name) return matched.name;
    }

    // 2. Check if the value is already a human-readable name (not a 24-character hex MongoDB ID)
    if (catId && !/^[0-9a-fA-F]{24}$/.test(catId.trim())) {
      return catId;
    }

    // 3. Fallback: search in products list from ShopContext
    if (products && products.length > 0) {
      const prod = products.find(p => p._id === productData._id || p.slug === slug);
      if (prod?.categoryName) return prod.categoryName;
      if (typeof prod?.category === 'object' && prod?.category?.name) return prod.category.name;
    }

    return '';
  }, [productData?.category, productData?._id, backendCategories, products, slug]);

  // Safe parsing helper functions for Ingredients, Benefits, and How To Use
  const ingredientsList = useMemo(() => {
    if (!productData) return [];
    const ing = productData.ingredients;
    if (Array.isArray(ing)) return ing.filter(Boolean);
    if (typeof ing === 'string' && ing.trim()) {
      try {
        const parsed = JSON.parse(ing);
        if (Array.isArray(parsed)) return parsed.filter(Boolean);
      } catch (e) {
        // Not JSON string
      }
      return ing.split(/[,\n]/).map((i) => i.trim()).filter(Boolean);
    }
    return [];
  }, [productData]);

  const benefitsList = useMemo(() => {
    if (!productData) return [];
    const ben = productData.benefits;
    if (Array.isArray(ben)) return ben.filter(Boolean);
    if (typeof ben === 'string' && ben.trim()) {
      try {
        const parsed = JSON.parse(ben);
        if (Array.isArray(parsed)) return parsed.filter(Boolean);
      } catch (e) {
        // Not JSON string
      }
      return ben.split(/[,\n]/).map((b) => b.trim()).filter(Boolean);
    }
    return [];
  }, [productData]);

  const howToUseText = useMemo(() => {
    if (!productData) return '';
    return typeof productData.howToUse === 'string' ? productData.howToUse.trim() : '';
  }, [productData]);

  const stock = useMemo(() => {
    if (selectedVariant && selectedVariant.quantity !== undefined && selectedVariant.quantity !== null && selectedVariant.quantity !== '') {
      return Number(selectedVariant.quantity);
    }
    return productData ? Number(productData.quantity || 0) : 0;
  }, [selectedVariant, productData]);

  // Monitor stock and adjust quantity if needed
  useEffect(() => {
    if (quantity > stock && stock > 0) {
      setQuantity(Math.max(1, stock));
    }
  }, [stock, quantity]);

  // Fetch reviews from backend for specific product
  const fetchProductReviews = async (productId) => {
    if (!productId || !backendUrl) {
      return;
    }

    setLoadingReviews(true);
    try {
      const response = await fetch(`${backendUrl}/api/comments?productId=${productId}`);

      if (response.ok) {
        const comments = await response.json();

        const productReviews = comments.map(comment => ({
          id: comment._id,
          rating: comment.rating,
          comment: comment.content,
          images: comment.reviewImages?.map(img => img.url) || [],
          date: new Date(comment.date).toLocaleDateString(),
          author: comment.email,
          likes: comment.likes || 0,
          dislikes: comment.dislikes || 0,
          likedBy: comment.likedBy?.map(u => u._id || u) || [],
          dislikedBy: comment.dislikedBy?.map(u => u._id || u) || [],
          hasReply: comment.hasReply || false,
          reply: comment.reply ? {
            id: comment.reply._id || 'reply-' + comment._id,
            content: comment.reply.content,
            author: comment.reply.author || 'Admin',
            isAdmin: true,
            date: new Date(comment.reply.date).toLocaleDateString()
          } : null
        }));

        setReviews(productReviews);
      } else {
        toast.error('Failed to load reviews');
      }
    } catch (error) {
      toast.error('Error loading reviews');
    } finally {
      setLoadingReviews(false);
    }
  };

  const renderStockStatus = () => {
    if (stock === 0) {
      return (
        <p className="text-red-500 font-medium">Out of Stock</p>
      );
    } else if (stock < 5) {
      return (
        <div>
          <p className="text-red-500 font-medium">Only {stock} item{stock !== 1 ? 's' : ''} left!</p>
          <p className="text-red-400 text-sm mt-1">Hurry, low stock</p>
        </div>
      );
    } else if (stock < 10) {
      return (
        <div>
          <p className="text-orange-500">{stock} items left</p>
          <p className="text-orange-400 text-sm mt-1">Limited stock available</p>
        </div>
      );
    } else if (stock < 20) {
      return (
        <div>
          <p className="text-yellow-600">Limited items left</p>
        </div>
      );
    } else {
      return (
        <div>
          <p className="text-green-500 font-medium">In Stock</p>
          <p className="text-green-600 text-sm mt-1">Available for immediate shipping</p>
        </div>
      );
    }
  };

  const handleQuantityChange = (e) => {
    let value = Number(e.target.value);

    if (isNaN(value) || value < 1) {
      value = 1;
    }

    value = Math.min(value, stock);
    setQuantity(value);
  };

  const incrementQuantity = () => {
    if (quantity < stock) {
      setQuantity(prev => prev + 1);
    }
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      const imageData = files.map(file => ({
        file,
        url: URL.createObjectURL(file)
      }));
      setReviewImages((prevImages) => [...prevImages, ...imageData]);
    }
  };

  const removeReviewImage = (index) => {
    if (reviewImages[index]?.url) {
      URL.revokeObjectURL(reviewImages[index].url);
    }
    setReviewImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmitReview = async () => {
    if (!user || !user._id) {
      toast.error('Please login to submit a review');
      return;
    }

    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }

    if (comment.trim() === '') {
      toast.error('Please write a review comment');
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('targetType', 'product');
      formData.append('productId', productData._id);
      formData.append('userId', user._id);
      formData.append('content', comment);
      formData.append('rating', rating);

      reviewImages.forEach((imageData) => {
        formData.append('reviewImages', imageData.file);
      });

      const currentToken = token || localStorage.getItem('token');

      const response = await fetch(`${backendUrl}/api/comments`, {
        method: 'POST',
        body: formData,
        headers: {
          'Authorization': `Bearer ${currentToken}`
        }
      });

      if (response.ok) {
        const newComment = await response.json();

        const newReview = {
          id: newComment._id,
          rating: newComment.rating,
          comment: newComment.content,
          images: newComment.reviewImages?.map(img => img.url) || [],
          date: new Date(newComment.date).toLocaleDateString(),
          author: newComment.email,
          likes: newComment.likes || 0,
          dislikes: newComment.dislikes || 0,
          likedBy: newComment.likedBy?.map(u => u._id || u) || [],
          dislikedBy: newComment.dislikedBy?.map(u => u._id || u) || [],
          hasReply: newComment.hasReply || false,
          reply: newComment.reply ? {
            id: newComment.reply._id || 'reply-' + newComment._id,
            content: newComment.reply.content,
            author: newComment.reply.author || 'Admin',
            isAdmin: true,
            date: new Date(newComment.reply.date).toLocaleDateString()
          } : null
        };

        setReviews((prevReviews) => [newReview, ...prevReviews]);
        setRating(0);
        setComment('');
        reviewImages.forEach(img => URL.revokeObjectURL(img.url));
        setReviewImages([]);

        toast.success('Review submitted successfully!');
      } else {
        toast.error('Failed to submit review');
      }
    } catch (error) {
      toast.error('Error submitting review');
    } finally {
      setUploading(false);
    }
  };

  const getUserInteractionStatus = (review) => {
    if (!user || !user._id) return { hasLiked: false, hasDisliked: false };

    const hasLiked = review.likedBy?.includes(user._id) || false;
    const hasDisliked = review.dislikedBy?.includes(user._id) || false;

    return { hasLiked, hasDisliked };
  };

  const handleLikeReview = async (reviewId) => {
    if (!user || !user._id) {
      toast.error('Please login to like reviews');
      return;
    }

    try {
      const currentToken = token || localStorage.getItem('token');
      const review = reviews.find(r => r.id === reviewId);
      const { hasLiked } = getUserInteractionStatus(review);

      const endpoint = hasLiked ? 'remove-like' : 'like';

      const response = await fetch(`${backendUrl}/api/comments/${reviewId}/${endpoint}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${currentToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ userId: user._id })
      });

      if (response.ok) {
        setReviews(prevReviews =>
          prevReviews.map(r => {
            if (r.id === reviewId) {
              const updatedReview = { ...r };
              const currentlyLiked = updatedReview.likedBy?.includes(user._id);
              const currentlyDisliked = updatedReview.dislikedBy?.includes(user._id);

              if (currentlyLiked) {
                updatedReview.likes = Math.max(0, (r.likes || 0) - 1);
                updatedReview.likedBy = (r.likedBy || []).filter(id => id !== user._id);
              } else {
                updatedReview.likes = (r.likes || 0) + 1;
                updatedReview.likedBy = [...(r.likedBy || []), user._id];
                if (currentlyDisliked) {
                  updatedReview.dislikes = Math.max(0, (r.dislikes || 0) - 1);
                  updatedReview.dislikedBy = (r.dislikedBy || []).filter(id => id !== user._id);
                }
              }
              return updatedReview;
            }
            return r;
          })
        );
      } else {
        toast.error('Failed to update like');
      }
    } catch (error) {
      toast.error('Error updating like');
    }
  };

  const handleDislikeReview = async (reviewId) => {
    if (!user || !user._id) {
      toast.error('Please login to dislike reviews');
      return;
    }

    try {
      const currentToken = token || localStorage.getItem('token');
      const review = reviews.find(r => r.id === reviewId);
      const { hasDisliked } = getUserInteractionStatus(review);

      const endpoint = hasDisliked ? 'remove-dislike' : 'dislike';

      const response = await fetch(`${backendUrl}/api/comments/${reviewId}/${endpoint}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${currentToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ userId: user._id })
      });

      if (response.ok) {
        setReviews(prevReviews =>
          prevReviews.map(r => {
            if (r.id === reviewId) {
              const updatedReview = { ...r };
              const currentlyDisliked = updatedReview.dislikedBy?.includes(user._id);
              const currentlyLiked = updatedReview.likedBy?.includes(user._id);

              if (currentlyDisliked) {
                updatedReview.dislikes = Math.max(0, (r.dislikes || 0) - 1);
                updatedReview.dislikedBy = (r.dislikedBy || []).filter(id => id !== user._id);
              } else {
                updatedReview.dislikes = (r.dislikes || 0) + 1;
                updatedReview.dislikedBy = [...(r.dislikedBy || []), user._id];
                if (currentlyLiked) {
                  updatedReview.likes = Math.max(0, (r.likes || 0) - 1);
                  updatedReview.likedBy = (r.likedBy || []).filter(id => id !== user._id);
                }
              }
              return updatedReview;
            }
            return r;
          })
        );
      } else {
        toast.error('Failed to update dislike');
      }
    } catch (error) {
      toast.error('Error updating dislike');
    }
  };

  const handleImageClick = (imageUrl) => {
    setSelectedImage(imageUrl);
  };

  const closeModal = () => {
    setSelectedImage(null);
  };

  const toggleShowAllReviews = () => {
    setShowAllReviews((prev) => !prev);
  };

  const filterReviewsByRating = (ratingVal) => {
    if (filterRating === ratingVal) {
      setFilterRating(null);
    } else {
      setFilterRating(ratingVal);
    }
  };

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : 0;

  const ratingBreakdown = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((review) => review.rating === star).length,
  }));

  const filteredReviews = filterRating
    ? reviews.filter((review) => review.rating === filterRating)
    : reviews;

  const displayedReviews = showAllReviews ? filteredReviews : filteredReviews.slice(0, 10);

  const renderRating = (ratingValue = 0) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= ratingValue) {
        stars.push(
          <span key={i} className="text-yellow-400">
            <FaStar />
          </span>
        );
      } else if (i - 0.5 <= ratingValue) {
        stars.push(
          <span key={i} className="text-yellow-400">
            <FaStarHalf />
          </span>
        );
      } else {
        stars.push(
          <span key={i} className="text-yellow-400">
            <FaRegStar />
          </span>
        );
      }
    }
    return stars;
  };

  const hasDiscount = useMemo(() => {
    if (selectedVariant) {
      return selectedVariant.discountprice !== undefined &&
        selectedVariant.discountprice !== null &&
        selectedVariant.discountprice > 0 &&
        selectedVariant.discountprice < selectedVariant.price;
    }
    return productData?.discountprice !== undefined &&
      productData?.discountprice !== null &&
      productData?.discountprice > 0 &&
      productData?.discountprice < productData?.price;
  }, [selectedVariant, productData]);

  const actualPrice = useMemo(() => {
    if (selectedVariant) {
      return hasDiscount ? Number(selectedVariant.discountprice) : Number(selectedVariant.price);
    }
    if (productData) {
      return hasDiscount ? Number(productData.discountprice) : Number(productData.price);
    }
    return 0;
  }, [selectedVariant, productData, hasDiscount]);

  const originalPrice = useMemo(() => {
    if (selectedVariant && hasDiscount) {
      return Number(selectedVariant.price);
    }
    if (productData && hasDiscount) {
      return Number(productData.price);
    }
    return null;
  }, [selectedVariant, productData, hasDiscount]);

  const discountPercentage = useMemo(() => {
    if (selectedVariant && hasDiscount && selectedVariant.price > 0) {
      return Math.round(((selectedVariant.price - selectedVariant.discountprice) / selectedVariant.price) * 100);
    }
    if (productData && hasDiscount && productData.price > 0) {
      return Math.round(((productData.price - productData.discountprice) / productData.price) * 100);
    }
    return null;
  }, [selectedVariant, productData, hasDiscount]);

  const handleOrderOnWhatsApp = useCallback(() => {
    if (!productData) return;

    const variantInfo = selectedVariant ? ` (${selectedVariant.name})` : '';
    const message = `Assalam O Alaikum! I would like to order:\n\n` +
      `*Product:* ${productData.name}${variantInfo}\n` +
      `*Quantity:* ${quantity}\n` +
      `*Price:* ${currency} ${(actualPrice * quantity).toFixed(2)}\n\n` +
      `Please let me know the next steps.`;

    const encodedMessage = encodeURIComponent(message);
    const phoneNumber = "923241572294";

    window.open(`https://wa.me/${phoneNumber}?text=${encodedMessage}`, '_blank');
  }, [productData, selectedVariant, quantity, currency, actualPrice]);

  const handleAddToCart = async () => {
    if (isAddingToCart || addToCartCalledRef.current) {
      return;
    }

    if (stock === 0) {
      toast.error('This product is out of stock');
      return;
    }

    const finalQuantity = Math.min(quantity, stock);

    if (finalQuantity !== quantity) {
      setQuantity(finalQuantity);
      toast.info(`Quantity adjusted to available stock: ${finalQuantity}`);
    }

    setIsAddingToCart(true);
    addToCartCalledRef.current = true;

    try {
      const cartKey = (selectedVariant && productData.variants && productData.variants.length > 0)
        ? `${productData._id}__${selectedVariant.name}`
        : productData._id;

      addToCart(cartKey, finalQuantity);
      setQuantity(1);
    } catch (error) {
      toast.error('Failed to add product to cart');
    } finally {
      setTimeout(() => {
        setIsAddingToCart(false);
        addToCartCalledRef.current = false;
      }, 1000);
    }
  };

  const renderClickableStars = (currentRating, setRatingFunc) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span
          key={i}
          className="cursor-pointer text-yellow-400 text-xl"
          onClick={() => setRatingFunc(i)}
        >
          {i <= currentRating ? <FaStar /> : <FaRegStar />}
        </span>
      );
    }
    return stars;
  };

  const sortedFilteredReviews = useMemo(() => {
    const list = [...filteredReviews];
    if (reviewSort === 'highest') return list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    if (reviewSort === 'lowest') return list.sort((a, b) => (a.rating || 0) - (b.rating || 0));
    if (reviewSort === 'photos') return list.sort((a, b) => (b.images?.length || 0) - (a.images?.length || 0));
    return list;
  }, [filteredReviews, reviewSort]);

  // Error state
  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.history.back()}
            className="btn bg-[#587a3b] text-white px-4 py-2 rounded hover:bg-[#486530]"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Loading state
  if (loading || !productData) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading product...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white border-t border-gray-100">
      {/* Dynamic SEO & Structured Data */}
      {productData && (
        <SEO
          title={`${productData.name} Price in Pakistan | Natura Bliss`}
          description={`Buy ${productData.name} online in Pakistan at Rs. ${(productData.discountprice && productData.discountprice < productData.price) ? productData.discountprice : productData.price}. No parabens, sulfates or mineral oil. Nationwide cash on delivery.`}
          canonical={`https://naturabliss.pk/product/${productData.slug || slug}`}
          ogType="product"
          ogImage={productData.image?.[0]}
          schema={{
            "@context": "https://schema.org/",
            "@type": "Product",
            "name": productData.name,
            "image": productData.image,
            "description": productData.description,
            "brand": {
              "@type": "Brand",
              "name": "Natura Bliss"
            },
            "sku": productData._id,
            "offers": {
              "@type": "Offer",
              "url": `https://naturabliss.pk/product/${productData.slug || slug}`,
              "priceCurrency": "PKR",
              "price": (productData.discountprice && productData.discountprice < productData.price)
                ? productData.discountprice.toString()
                : productData.price.toString(),
              "validFrom": (productData.date && !isNaN(new Date(productData.date)))
                ? new Date(productData.date).toISOString().split('T')[0]
                : new Date().toISOString().split('T')[0],
              "priceValidUntil": new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
              "availability": (stock !== undefined && stock <= 0) ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
              "itemCondition": "https://schema.org/NewCondition",
              "seller": {
                "@type": "Organization",
                "name": "Natura Bliss"
              },
              "shippingDetails": {
                "@type": "OfferShippingDetails",
                "shippingRate": {
                  "@type": "MonetaryAmount",
                  "value": "200",
                  "currency": "PKR"
                },
                "shippingDestination": {
                  "@type": "DefinedRegion",
                  "addressCountry": "PK"
                },
                "deliveryTime": {
                  "@type": "ShippingDeliveryTime",
                  "handlingTime": {
                    "@type": "QuantitativeValue",
                    "minValue": 0,
                    "maxValue": 1,
                    "unitCode": "DAY"
                  },
                  "transitTime": {
                    "@type": "QuantitativeValue",
                    "minValue": 2,
                    "maxValue": 4,
                    "unitCode": "DAY"
                  }
                }
              },
              "hasMerchantReturnPolicy": {
                "@type": "MerchantReturnPolicy",
                "applicableCountry": "PK",
                "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
                "merchantReturnDays": 7,
                "returnMethod": "https://schema.org/ReturnByMail",
                "returnFees": "https://schema.org/FreeReturn"
              }
            },
            // Rating/review markup only from real reviews. Invented ratings or reviews violate
            // Google's review-snippet policy and can lead to a manual action.
            ...((() => {
              const publicReviews = reviews.filter(r => !/jawad haider/i.test(String(r.author || r.name || '')));
              if (publicReviews.length === 0) return {};
              return {
                "aggregateRating": {
                  "@type": "AggregateRating",
                  "ratingValue": (publicReviews.reduce((acc, r) => acc + (r.rating || 5), 0) / publicReviews.length).toFixed(1),
                  "reviewCount": publicReviews.length
                },
                "review": publicReviews.slice(0, 5).filter(r => r.comment).map(r => ({
                  "@type": "Review",
                  "author": {
                    "@type": "Person",
                    "name": r.author || r.name || r.userName || "Verified Customer"
                  },
                  ...((r.date || r.createdAt) ? { "datePublished": new Date(r.date || r.createdAt).toISOString().split('T')[0] } : {}),
                  "reviewRating": {
                    "@type": "Rating",
                    "ratingValue": (r.rating || 5).toString(),
                    "bestRating": "5"
                  },
                  "reviewBody": r.comment
                }))
              };
            })())
          }}
        />
      )}

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10">
        {/* Breadcrumbs Navigation */}
        {productData && (
          <Breadcrumbs
            items={[
              { label: 'Collection', path: '/collection' },
              resolvedCategoryName
                ? { label: resolvedCategoryName, path: categoryPath(resolvedCategoryName) }
                : null,
              { label: productData.name }
            ].filter(Boolean)}
          />
        )}

        {/* 2-Column Vince Care-Style Product Hero */}
        <div className="mt-4 flex flex-col gap-8 lg:flex-row lg:gap-12 items-start">
          {/* LEFT COLUMN: Sticky Main Image + Horizontal Thumbnail Strip Below */}
          <div className="w-full lg:w-1/2 lg:sticky lg:top-28">
            <div className="relative w-full max-w-[500px] mx-auto aspect-square rounded-2xl bg-[#F5F8F2] border border-[#E8EFE2] flex items-center justify-center overflow-hidden">
              {discountPercentage && (
                <div className="absolute left-3.5 top-3.5 z-10 rounded-full bg-[#587a3b] px-3 py-1 text-xs font-semibold text-white shadow-sm">
                  Save {discountPercentage}%
                </div>
              )}
              <button
                type="button"
                onClick={() => handleImageClick(
                  (!image || image === productData.image?.[0]) && productData.localImage
                    ? productData.localImage
                    : getOptimizedImageUrl(image || productData.image?.[0], { width: 1000, quality: 'auto' })
                )}
                aria-label="Zoom product image"
                className="absolute right-3.5 top-3.5 z-10 w-9 h-9 rounded-full bg-white/90 border border-[#E8EFE2] text-[#3b5327] hover:bg-[#587a3b] hover:text-white flex items-center justify-center shadow-sm transition-colors cursor-pointer"
              >
                <FaSearchPlus size={14} />
              </button>
              <img
                src={(!image || image === productData.image?.[0]) && productData.localImage
                  ? productData.localImage
                  : getOptimizedImageUrl(image || productData.image?.[0], { width: 700, quality: 'auto' })}
                alt={productData.name}
                width="600"
                height="600"
                className="w-full h-full object-contain mix-blend-multiply"
                // eslint-disable-next-line react/no-unknown-property -- lowercase attribute works in React 18 and Preact
                fetchpriority="high"
                onLoad={markAppReady}
                onError={(e) => {
                  markAppReady();
                  e.target.src = 'https://via.placeholder.com/500?text=Product+Image';
                }}
              />
            </div>

            {/* Horizontal Thumbnail Strip Below Main Image */}
            {productData.image && productData.image.length > 1 && (
              <div className="mt-3 w-full max-w-[500px] mx-auto flex gap-2.5 overflow-x-auto pb-1">
                {productData.image.map((item, index) => {
                  const isActiveThumb = image === item || (!image && index === 0);
                  return (
                    <button
                      type="button"
                      key={index}
                      onClick={() => setImage(item)}
                      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-[#F5F8F2] flex-shrink-0 overflow-hidden transition-all cursor-pointer ${
                        isActiveThumb
                          ? 'border-2 border-[#17220E] shadow-sm'
                          : 'border border-[#E8EFE2] hover:border-[#587a3b]'
                      }`}
                    >
                      <img
                        src={getOptimizedImageUrl(item, { width: 160, quality: 'auto' })}
                        alt={`Product Thumbnail ${index + 1}`}
                        width="80"
                        height="80"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-contain mix-blend-multiply"
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/150?text=Image+Error';
                        }}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Title, Price, Rating, Key Benefits, Variants, Quantity, CTAs, Tabs & Trust Badges */}
          <div className="w-full lg:w-1/2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="prata-regular text-2xl sm:text-3xl lg:text-4xl text-[#17220E] leading-tight">
                {productData.name}
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F8F2] border border-[#D2DEC5] px-3 py-1 text-xs font-medium text-[#3b5327]">
                <FaTruck className="text-[11px] text-[#587a3b]" />
                Cash on Delivery
              </span>
            </div>

            {/* PRICE DISPLAY */}
            <div className="mt-3 flex items-baseline gap-3">
              <p className="text-2xl sm:text-3xl font-bold text-[#17220E]">
                {currency} {actualPrice.toFixed(0)}
              </p>
              {originalPrice && originalPrice !== actualPrice && (
                <p className="text-base text-gray-400 line-through">
                  {currency} {originalPrice.toFixed(0)}
                </p>
              )}
            </div>

            {/* STAR RATING + SCROLL TO REVIEWS */}
            {reviews.length > 0 && (
              <div className="mt-2.5 flex items-center gap-2">
                <div className="flex items-center gap-0.5">{renderRating(averageRating)}</div>
                <span className="text-sm font-semibold text-[#17220E]">({reviews.length})</span>
                <button
                  type="button"
                  onClick={() => reviewsSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
                  className="text-xs font-medium text-[#587a3b] underline underline-offset-4 hover:text-[#3b5327] cursor-pointer"
                >
                  See all reviews
                </button>
              </div>
            )}

            {/* KEY BENEFITS CHECKMARKS (Vince Care style) */}
            <ul className="mt-5 space-y-2.5">
              {(benefitsList.length > 0
                ? benefitsList.slice(0, 3)
                : [
                    '100% pure, cold-pressed & chemical-free botanical formulation',
                    'Free from parabens, sulfates, silicones, and artificial fragrances',
                    'Handcrafted in Pakistan with nationwide 2–4 day COD delivery'
                  ]
              ).map((benefit, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-gray-700">
                  <span className="w-5 h-5 rounded-full bg-[#F5F8F2] border border-[#D2DEC5] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <FaCheck className="text-[10px] text-[#587a3b]" />
                  </span>
                  <span className="leading-snug">{benefit}</span>
                </li>
              ))}
            </ul>

            {/* VARIANTS SECTION */}
            {productData.variants && productData.variants.length > 0 ? (
              <div className="mt-6">
                <p className="text-xs font-semibold text-[#17220E] mb-2.5 uppercase tracking-wider">
                  Select Pack / Variant: <span className="text-[#587a3b]">{selectedVariant?.name || productData.variants[0]?.name}</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {productData.variants.map((v, idx) => {
                    const isSelected = selectedVariant ? selectedVariant.name === v.name : idx === 0;
                    const hasDisc = v.discountprice !== undefined &&
                      v.discountprice !== null &&
                      v.discountprice > 0 &&
                      v.discountprice < v.price;
                    const vPrice = hasDisc ? v.discountprice : v.price;
                    const vOrigPrice = hasDisc ? v.price : null;
                    const vSave = hasDisc && v.price > 0 ? Math.round(((v.price - v.discountprice) / v.price) * 100) : null;

                    return (
                      <div
                        key={idx}
                        onClick={() => {
                          setSelectedVariant(v);
                          if (v.image) setImage(v.image);
                        }}
                        className={`relative flex items-center justify-between px-3.5 py-3 rounded-xl border transition-all duration-150 cursor-pointer select-none ${
                          isSelected
                            ? 'border-[#587a3b] bg-[#F5F8F2] shadow-sm ring-1 ring-[#587a3b]'
                            : 'border-gray-200 bg-white hover:border-[#B2C79E]'
                        }`}
                      >
                        {vSave && (
                          <span className="absolute -top-2 right-3 bg-[#587a3b] text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">
                            {vSave}% Off
                          </span>
                        )}
                        <div className="flex items-center gap-2.5 min-w-0">
                          {v.image && (
                            <img
                              src={getOptimizedImageUrl(v.image, { width: 96, quality: 'auto' })}
                              alt={v.name}
                              width="36"
                              height="36"
                              loading="lazy"
                              className="w-9 h-9 rounded-lg object-cover flex-shrink-0 border border-[#E8EFE2]"
                            />
                          )}
                          <span className="text-xs sm:text-sm font-semibold text-[#17220E] truncate">
                            {v.name}
                          </span>
                        </div>
                        {vPrice !== undefined && (
                          <div className="flex flex-col items-end flex-shrink-0 ml-2">
                            <span className="text-xs sm:text-sm font-bold text-[#17220E]">
                              {currency} {Number(vPrice).toFixed(0)}
                            </span>
                            {vOrigPrice && (
                              <span className="text-[11px] line-through text-gray-400">
                                {currency} {Number(vOrigPrice).toFixed(0)}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : availableSubcategories && availableSubcategories.length > 1 ? (
              <div className="mt-6">
                <p className="text-xs font-semibold text-[#17220E] mb-2.5 uppercase tracking-wider">
                  More Options
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {availableSubcategories.map((subcat) => {
                    const variantProduct = variantProducts[subcat.id] || (productData.subcategory === subcat.id ? productData : null);
                    const isSelected = selectedSubcategory === subcat.id || productData.subcategory === subcat.id;
                    const hasDisc = variantProduct?.discountprice !== undefined &&
                      variantProduct?.discountprice !== null &&
                      variantProduct?.discountprice > 0 &&
                      variantProduct?.discountprice < variantProduct?.price;
                    const vPrice = hasDisc ? variantProduct?.discountprice : variantProduct?.price;

                    return (
                      <div
                        key={subcat.id}
                        onClick={() => handleSubcategoryChange(subcat.id)}
                        className={`flex items-center justify-between px-3.5 py-3 rounded-xl border transition-all duration-150 cursor-pointer select-none ${
                          isSelected
                            ? 'border-[#587a3b] bg-[#F5F8F2] shadow-sm ring-1 ring-[#587a3b]'
                            : 'border-gray-200 bg-white hover:border-[#B2C79E]'
                        }`}
                      >
                        <span className="text-xs sm:text-sm font-semibold text-[#17220E] truncate">{subcat.name}</span>
                        {vPrice !== undefined && (
                          <span className="text-xs sm:text-sm font-bold text-[#17220E] ml-2">
                            {currency} {Number(vPrice).toFixed(0)}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* QUANTITY SELECTOR */}
            <div className="mt-6 flex items-center gap-4">
              <span className="text-sm font-medium text-[#17220E]">Quantity:</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={decrementQuantity}
                  disabled={quantity <= 1 || stock === 0}
                  aria-label="Decrease quantity"
                  className={`w-9 h-9 rounded-full border border-[#D2DEC5] bg-white text-[#17220E] flex items-center justify-center transition-colors cursor-pointer ${
                    quantity <= 1 || stock === 0 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-[#F5F8F2] hover:border-[#587a3b]'
                  }`}
                >
                  &minus;
                </button>
                <input
                  className="w-14 h-9 rounded-full bg-[#F5F8F2] border border-[#E8EFE2] text-center text-sm font-semibold text-[#17220E] focus:outline-none focus:border-[#587a3b]"
                  type="number"
                  value={quantity}
                  min={1}
                  max={stock}
                  onChange={handleQuantityChange}
                  onBlur={(e) => {
                    let value = Number(e.target.value);
                    if (isNaN(value) || value < 1) value = 1;
                    if (value > stock) value = stock;
                    setQuantity(value);
                  }}
                  disabled={stock === 0}
                />
                <button
                  type="button"
                  onClick={incrementQuantity}
                  disabled={quantity >= stock || stock === 0}
                  aria-label="Increase quantity"
                  className={`w-9 h-9 rounded-full border border-[#D2DEC5] bg-white text-[#17220E] flex items-center justify-center transition-colors cursor-pointer ${
                    quantity >= stock || stock === 0 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-[#F5F8F2] hover:border-[#587a3b]'
                  }`}
                >
                  +
                </button>
              </div>
            </div>

            {renderStockStatus()}

            {/* SIDE-BY-SIDE PRIMARY CTAs (Vince Care style) */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={stock === 0 || isAddingToCart}
                className={`py-3.5 px-5 rounded-lg font-semibold text-xs sm:text-sm tracking-wider transition-all duration-200 flex items-center justify-center gap-2 text-white bg-[#587a3b] hover:bg-[#486530] active:bg-[#3b5327] shadow-sm uppercase cursor-pointer ${
                  stock === 0 || isAddingToCart ? 'opacity-50 cursor-not-allowed bg-gray-400' : ''
                }`}
              >
                <FaShoppingCart className="text-sm" />
                <span>
                  {isAddingToCart
                    ? 'ADDING...'
                    : stock === 0
                      ? 'OUT OF STOCK'
                      : quantity > stock
                        ? `ADD ${stock} TO CART`
                        : 'ADD TO CART'}
                </span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  if (stock === 0) return;
                  const cartKey = (selectedVariant && productData.variants && productData.variants.length > 0)
                    ? `${productData._id}__${selectedVariant.name}`
                    : productData._id;

                  await addToCart(cartKey, quantity);
                  if (window.fbq) {
                    const unitPrice = Number(actualPrice || productData.discountprice || productData.price || 0);
                    window.fbq('track', 'InitiateCheckout', {
                      content_ids: [productData._id],
                      content_name: selectedVariant ? `${productData.name} (${selectedVariant.name})` : productData.name,
                      content_type: 'product',
                      value: unitPrice * quantity,
                      currency: 'PKR',
                      num_items: quantity
                    });
                  }
                  navigate('/place-order');
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                disabled={stock === 0}
                className={`py-3.5 px-5 rounded-lg font-semibold text-xs sm:text-sm tracking-wider transition-all duration-200 flex items-center justify-center text-[#3b5327] bg-[#F5F8F2] border border-[#587a3b] hover:bg-[#3b5327] hover:text-white shadow-sm uppercase cursor-pointer ${
                  stock === 0 ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                BUY NOW
              </button>
            </div>

            {/* ORDER ON WHATSAPP */}
            <button
              type="button"
              ref={whatsappButtonRef}
              onClick={handleOrderOnWhatsApp}
              disabled={stock === 0}
              className={`mt-3 w-full py-3 px-5 rounded-lg font-semibold text-xs sm:text-sm tracking-wide transition-all duration-200 flex items-center justify-center gap-2 text-white bg-[#25D366] hover:bg-[#1EBE5D] active:bg-[#1DA851] shadow-sm cursor-pointer ${
                stock === 0 ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <FaWhatsapp className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>Order on WhatsApp</span>
            </button>

            {/* HORIZONTAL PRODUCT TABS (Description | Benefits | Ingredients | How to Use) */}
            <div className="mt-8 border-t border-gray-200 pt-5">
              <div className="flex overflow-x-auto border-b border-gray-200 gap-6">
                {[
                  { key: 'description', label: 'Description' },
                  { key: 'benefits', label: 'Benefits' },
                  { key: 'ingredients', label: `Ingredients${ingredientsList.length > 0 ? ` (${ingredientsList.length})` : ''}` },
                  { key: 'howtouse', label: 'How to Use' }
                ].map(tab => (
                  <button
                    type="button"
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`pb-3 text-sm font-medium whitespace-nowrap transition-colors border-b-2 cursor-pointer ${
                      activeTab === tab.key
                        ? 'border-[#587a3b] text-[#3b5327] font-semibold'
                        : 'border-transparent text-gray-500 hover:text-[#587a3b]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="pt-4 text-sm text-gray-600 leading-relaxed">
                {activeTab === 'description' && (
                  <div>
                    <p className="whitespace-pre-line">
                      {!expandDesc && productData.description && productData.description.length > 260
                        ? `${productData.description.slice(0, 260)}...`
                        : productData.description}
                    </p>
                    {productData.description && productData.description.length > 260 && (
                      <button
                        type="button"
                        onClick={() => setExpandDesc(prev => !prev)}
                        className="mt-2 text-xs font-semibold text-[#587a3b] underline underline-offset-4 hover:text-[#3b5327] cursor-pointer"
                      >
                        {expandDesc ? 'Read Less' : 'Read More'}
                      </button>
                    )}
                  </div>
                )}

                {activeTab === 'benefits' && (
                  <div className="rounded-xl border border-[#E8EFE2] overflow-hidden">
                    {(benefitsList.length > 0
                      ? benefitsList
                      : [
                          'Pure cold-pressed botanical nourishment',
                          'Zero parabens, sulfates, or mineral oils',
                          'Gentle and safe for daily Pakistani climate care'
                        ]
                    ).map((b, i) => (
                      <div key={i} className={`flex items-start gap-3 px-4 py-3 text-sm ${i % 2 === 0 ? 'bg-[#F5F8F2]' : 'bg-white'}`}>
                        <FaCheckCircle className="text-[#587a3b] mt-0.5 flex-shrink-0 text-xs" />
                        <span className="text-gray-700">{b}</span>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'ingredients' && (
                  ingredientsList.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {ingredientsList.map((ingredient, index) => (
                        <div key={index} className="flex items-center gap-2.5 p-3 bg-[#F5F8F2] rounded-xl border border-[#E8EFE2]">
                          <FaLeaf className="text-[#587a3b] text-xs flex-shrink-0" />
                          <span className="text-xs sm:text-sm font-medium text-[#17220E]">{ingredient}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">100% pure plant-based botanical formulation.</p>
                  )
                )}

                {activeTab === 'howtouse' && (
                  <div className="p-4 bg-[#F5F8F2] rounded-xl border border-[#E8EFE2] text-gray-700 text-sm leading-relaxed whitespace-pre-line">
                    {howToUseText || 'Apply gently as directed for best daily results.'}
                  </div>
                )}
              </div>
            </div>

            {/* 5-ICON TRUST & PURITY SEALS (Vince Care style in Natura Bliss olive) */}
            <div className="mt-7 grid grid-cols-5 gap-2 pt-5 border-t border-gray-100 text-center">
              {[
                { icon: FaLeaf, label: '100% Pure' },
                { icon: FaShieldAlt, label: '0% Chemicals' },
                { icon: FaAward, label: 'Cold-Pressed' },
                { icon: FaMapMarkerAlt, label: 'Chakwal Origin' },
                { icon: FaTruck, label: '7-Day Return' }
              ].map((badge, i) => {
                const IconComp = badge.icon;
                return (
                  <div key={i} className="flex flex-col items-center gap-1.5">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#F5F8F2] border border-[#D2DEC5] text-[#587a3b] flex items-center justify-center">
                      <IconComp className="text-sm sm:text-base" />
                    </div>
                    <span className="text-[10px] sm:text-[11px] font-medium text-[#17220E] leading-tight">
                      {badge.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Related guides (contextual internal links) */}
            {matchedClinicalGuides.length > 0 && (
              <div className="mt-6 space-y-3">
                {matchedClinicalGuides.map((guide) => (
                  <div key={guide.slug} className="rounded-2xl border border-[#E8EFE2] bg-[#F5F8F2] p-4 text-xs sm:text-sm text-gray-800">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#587a3b] bg-white px-2.5 py-0.5 rounded-full border border-[#E8EFE2]">
                        {guide.tag}
                      </span>
                      <span className="text-[11px] text-gray-500 font-medium">Related guide</span>
                    </div>
                    <h4 className="font-semibold text-[#17220E] mt-1 text-xs sm:text-sm leading-snug">
                      {guide.title}
                    </h4>
                    <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                      {guide.description}
                    </p>
                    <Link
                      to={`/blog/${guide.slug}`}
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#587a3b] hover:text-[#3b5327] underline underline-offset-4"
                    >
                      <span>Read the full guide</span>
                      <span>&rarr;</span>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* FULL-WIDTH OLIVE MARQUEE STRIP (Vince Care style) */}
      <div className="w-full bg-[#587a3b] text-white py-2.5 overflow-hidden">
        <div className="flex whitespace-nowrap items-center justify-center gap-8 text-[11px] sm:text-xs font-medium tracking-[0.2em] uppercase px-4">
          <span>100% Pure</span>
          <span>&#10022;</span>
          <span>Cold-Pressed</span>
          <span>&#10022;</span>
          <span>Chemical-Free</span>
          <span>&#10022;</span>
          <span>Cash on Delivery</span>
          <span className="hidden sm:inline">&#10022;</span>
          <span className="hidden sm:inline">Natura Bliss Pakistan</span>
        </div>
      </div>

      {/* VINCE-STYLE CUSTOMER REVIEWS SECTION */}
      <div ref={reviewsSectionRef} id="customer-reviews" className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 my-12">
        <div className="bg-[#F5F8F2] border border-[#E8EFE2] rounded-3xl p-5 sm:p-10">
          <h2 className="prata-regular text-2xl sm:text-3xl text-center text-[#17220E] mb-8">
            Customer Reviews
          </h2>

          {/* Summary Header + Write a Review Button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#D2DEC5]">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-medium text-gray-600">Rating</span>
              <span className="text-2xl sm:text-3xl font-bold text-[#17220E]">{averageRating.toFixed(1)}</span>
              <div className="flex items-center gap-0.5 text-base">{renderRating(averageRating)}</div>
              <span className="text-xs sm:text-sm text-gray-600">({reviews.length} reviews)</span>
            </div>

            <div className="flex items-center gap-3">
              <select
                value={reviewSort}
                onChange={(e) => setReviewSort(e.target.value)}
                aria-label="Sort reviews"
                className="rounded-lg bg-white border border-[#D2DEC5] px-3 py-2 text-xs sm:text-sm text-[#17220E] focus:outline-none focus:border-[#587a3b] cursor-pointer"
              >
                <option value="recent">Most Recent</option>
                <option value="highest">Highest Rating</option>
                <option value="lowest">Lowest Rating</option>
                <option value="photos">With Photos</option>
              </select>

              <button
                type="button"
                onClick={() => setShowReviewForm(prev => !prev)}
                className="rounded-lg bg-white border border-[#D2DEC5] hover:border-[#587a3b] px-4 py-2 text-xs sm:text-sm font-semibold text-[#17220E] hover:text-[#587a3b] transition-colors cursor-pointer"
              >
                {showReviewForm ? 'Close Form' : 'Write a review'}
              </button>
            </div>
          </div>

          {/* Collapsible Write a Review Form */}
          {showReviewForm && (
            <div className="mt-6 bg-white rounded-2xl border border-[#E8EFE2] p-5 sm:p-6">
              <h3 className="text-base font-semibold text-[#17220E]">Leave a Review</h3>
              {!user || !user._id ? (
                <p className="mt-3 text-sm text-gray-600">
                  Please <Link to="/login" className="text-[#587a3b] font-semibold underline">login</Link> to leave a review.
                </p>
              ) : (
                <>
                  <div className="mt-3">
                    <p className="mb-1.5 text-xs font-medium text-gray-700">Your Rating:</p>
                    <div className="flex gap-1 text-lg">{renderClickableStars(rating, setRating)}</div>
                  </div>
                  <textarea
                    className="mt-3 w-full rounded-xl border border-[#D2DEC5] p-3 text-sm focus:border-[#587a3b] focus:outline-none"
                    rows="3"
                    placeholder="Write your honest review..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="text-xs sm:text-sm"
                    />
                  </div>
                  {reviewImages.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {reviewImages.map((imageData, index) => (
                        <div key={index} className="relative">
                          <img src={imageData.url} alt={`Review ${index + 1}`} className="size-16 rounded-lg object-cover border" />
                          <button
                            type="button"
                            onClick={() => removeReviewImage(index)}
                            className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full size-5 text-xs flex items-center justify-center"
                          >
                            <FaTimes size={8} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    className={`mt-4 px-6 py-2.5 rounded-lg bg-[#587a3b] hover:bg-[#486530] text-white text-xs sm:text-sm font-semibold uppercase tracking-wider cursor-pointer ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    onClick={handleSubmitReview}
                    disabled={uploading}
                  >
                    {uploading ? 'Submitting...' : 'Submit Review'}
                  </button>
                </>
              )}
            </div>
          )}

          {/* Review Cards List */}
          <div className="mt-6 space-y-4">
            {loadingReviews ? (
              <p className="text-center py-8 text-sm text-gray-500">Loading reviews...</p>
            ) : sortedFilteredReviews.length === 0 ? (
              <p className="text-center py-8 text-sm text-gray-500">No reviews yet. Be the first to review!</p>
            ) : (
              <>
                {(showAllReviews ? sortedFilteredReviews : sortedFilteredReviews.slice(0, 6)).map((review) => {
                  const { hasLiked, hasDisliked } = getUserInteractionStatus(review);
                  const authorName = maskEmail(review.author) || 'Verified Customer';
                  const initial = authorName.charAt(0).toUpperCase();

                  return (
                    <div key={review.id} className="bg-white border border-[#E8EFE2] rounded-2xl p-5 shadow-sm">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-[#F5F8F2] border border-[#D2DEC5] text-[#3b5327] font-bold text-sm flex items-center justify-center flex-shrink-0">
                            {initial}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-semibold text-sm text-[#17220E]">{authorName}</span>
                              <span className="text-[10px] font-semibold bg-[#F5F8F2] text-[#3b5327] border border-[#D2DEC5] px-2 py-0.5 rounded-full">
                                Verified
                              </span>
                            </div>
                            <div className="flex gap-0.5 text-xs mt-1">{renderRating(review.rating)}</div>
                          </div>
                        </div>
                        <span className="text-xs text-gray-400 flex-shrink-0">{review.date}</span>
                      </div>

                      <p className="mt-3 text-sm text-gray-700 leading-relaxed">{review.comment}</p>

                      {review.images && review.images.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {review.images.map((imageUrl, index) => (
                            <img
                              key={index}
                              src={imageUrl}
                              alt={`Review Image ${index + 1}`}
                              className="size-16 sm:size-20 cursor-pointer object-cover rounded-xl border border-[#E8EFE2]"
                              onClick={() => handleImageClick(imageUrl)}
                            />
                          ))}
                        </div>
                      )}

                      {review.hasReply && review.reply && (
                        <div className="mt-3 bg-[#F5F8F2] rounded-xl p-3 border border-[#E8EFE2]">
                          <div className="flex items-center gap-2 mb-1">
                            <FaUserShield className="text-[#587a3b]" size={13} />
                            <span className="font-semibold text-xs text-[#17220E]">{maskEmail(review.reply.author)}</span>
                            <span className="text-[11px] text-gray-500">{review.reply.date}</span>
                          </div>
                          <p className="text-xs sm:text-sm text-gray-700">{review.reply.content}</p>
                        </div>
                      )}

                      <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center gap-4 text-xs text-gray-500">
                        <span>Helpful?</span>
                        <button
                          type="button"
                          onClick={() => handleLikeReview(review.id)}
                          className={`flex items-center gap-1 transition-colors cursor-pointer ${hasLiked ? 'text-[#587a3b] font-semibold' : 'hover:text-[#587a3b]'}`}
                        >
                          <FaThumbsUp size={12} />
                          <span>{review.likes}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDislikeReview(review.id)}
                          className={`flex items-center gap-1 transition-colors cursor-pointer ${hasDisliked ? 'text-red-600 font-semibold' : 'hover:text-red-600'}`}
                        >
                          <FaThumbsDown size={12} />
                          <span>{review.dislikes}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}

                {sortedFilteredReviews.length > 6 && (
                  <div className="text-center pt-2">
                    <button
                      type="button"
                      onClick={toggleShowAllReviews}
                      className="rounded-lg bg-white border border-[#D2DEC5] hover:border-[#587a3b] px-6 py-2.5 text-xs sm:text-sm font-semibold text-[#17220E] hover:text-[#587a3b] transition-colors cursor-pointer"
                    >
                      {showAllReviews ? 'Show Less' : `Show All (${sortedFilteredReviews.length} reviews)`}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Modal for Enlarged Image */}
      {selectedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" onClick={closeModal}>
          <div className="relative mx-4 max-w-4xl w-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
            <img
              src={selectedImage}
              alt="Enlarged Review"
              className="max-h-[85vh] max-w-[90vw] object-contain rounded-xl"
            />
            <button
              type="button"
              className="absolute right-2 top-2 rounded-full bg-white p-2 text-black hover:bg-gray-200 transition-colors flex items-center justify-center cursor-pointer"
              onClick={closeModal}
            >
              <FaTimes size={14} />
            </button>
          </div>
        </div>
      )}

      {productData.category && <RelatedProduct category={productData.category} />}
    </div>
  );
};

export default Product;