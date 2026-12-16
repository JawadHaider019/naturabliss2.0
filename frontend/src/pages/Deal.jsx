import { useContext, useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ShopContext } from '../context/ShopContext';
import RelatedProduct from '../components/RelatedProduct';
import RelatedDeals from '../components/RelatedDeals';
import SEO from '../components/SEO';
import Breadcrumbs from '../components/Breadcrumbs';
import { FaStar, FaStarHalf, FaRegStar, FaThumbsUp, FaThumbsDown, FaTimes, FaUserShield, FaClock, FaFire } from 'react-icons/fa';
import { toast } from 'react-toastify';

const Deal = () => {
  const { dealId } = useParams();
  const { 
    backendUrl, 
    currency, 
    addDealToCart,
    user, 
    token
  } = useContext(ShopContext);
  const [dealData, setDealData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [image, setImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('reviews');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [reviewImages, setReviewImages] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [filterRating, setFilterRating] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [loadingReviews, setLoadingReviews] = useState(false);

  // Email masking function
  const maskEmail = (input) => {
    if (!input || typeof input !== 'string') return 'Unknown User';
    
    // If it's already masked, return as is
    if (input.includes('***')) return input;
    
    // If it contains @, treat as email
    if (input.includes('@')) {
      const [localPart, domain] = input.split('@');
      const firstChar = localPart[0];
      return `${firstChar}***@${domain}`;
    }
    
    // Otherwise treat as username
    if (input.length <= 2) {
      return input + '***';
    }
    const visiblePart = input.substring(0, 2);
    return `${visiblePart}***`;
  };

  // Fetch deal data and reviews
  useEffect(() => {
    const fetchDeal = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`${backendUrl}/api/deal/single`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ dealId }),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (data.success && data.deal) {
          setDealData(data.deal);
          if (data.deal.dealImages && data.deal.dealImages.length > 0) {
            setImage(data.deal.dealImages[0]);
          }
          
          // Fetch deal reviews
          fetchDealReviews(dealId);
        } else {
          throw new Error(data.message || 'Deal not found');
        }
      } catch (error) {
        setError(error.message || 'Failed to load deal');
      } finally {
        setLoading(false);
      }
    };

    if (dealId) {
      fetchDeal();
    } else {
      setError('No deal ID provided');
      setLoading(false);
    }
  }, [dealId, backendUrl]);

  // Fetch reviews from backend for specific deal
  const fetchDealReviews = async (dealId) => {
    setLoadingReviews(true);
    try {
      const response = await fetch(`${backendUrl}/api/comments?dealId=${dealId}`);
      
      if (response.ok) {
        const comments = await response.json();
        
        // Transform backend comments to frontend review format with replies
        const dealReviews = comments.map(comment => ({
          id: comment._id,
          rating: comment.rating,
          comment: comment.content,
          images: comment.reviewImages?.map(img => img.url) || [],
          date: new Date(comment.date).toLocaleDateString(),
          author: comment.email,
          likes: comment.likes || 0,
          dislikes: comment.dislikes || 0,
          likedBy: comment.likedBy?.map(user => user._id || user) || [],
          dislikedBy: comment.dislikedBy?.map(user => user._id || user) || [],
          hasReply: comment.hasReply || false,
          reply: comment.reply ? {
            id: comment.reply._id || 'reply-' + comment._id,
            content: comment.reply.content,
            author: comment.reply.author || 'Admin',
            isAdmin: true,
            date: new Date(comment.reply.date).toLocaleDateString()
          } : null
        }));
        
        setReviews(dealReviews);
      }
    } catch (error) {
      // Silent error handling
    } finally {
      setLoadingReviews(false);
    }
  };

  const handleQuantityChange = (e) => {
    let value = Number(e.target.value);
    if (isNaN(value) || value < 1) {
      value = 1;
    }
    // Set maximum quantity to 10
    value = Math.min(value, 10);
    setQuantity(value);
  };

  // Handle multiple image uploads - store files for backend upload
  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      // Store both file objects and URLs for preview
      const imageData = files.map(file => ({
        file,
        url: URL.createObjectURL(file)
      }));
      setReviewImages((prevImages) => [...prevImages, ...imageData]);
    }
  };

  // Remove review image
  const removeReviewImage = (index) => {
    setReviewImages(prev => prev.filter((_, i) => i !== index));
  };

  // Handle review submission to backend
  const handleSubmitReview = async () => {
    if (!user || !user._id) {
      toast.error('Please login to submit a review');
      return;
    }

    if (rating === 0 || comment.trim() === '') {
      toast.error('Please provide a rating and comment');
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('targetType', 'deal');
      formData.append('dealId', dealId);
      formData.append('userId', user._id);
      formData.append('content', comment);
      formData.append('rating', rating);

      // Append images if any
      reviewImages.forEach((imageData, index) => {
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
        
        // Transform backend response to frontend format
        const newReview = {
          id: newComment._id,
          rating: newComment.rating,
          comment: newComment.content,
          images: newComment.reviewImages?.map(img => img.url) || [],
          date: new Date(newComment.date).toLocaleDateString(),
          author: comment.email,
          likes: newComment.likes || 0,
          dislikes: newComment.dislikes || 0,
          likedBy: newComment.likedBy?.map(user => user._id || user) || [],
          dislikedBy: newComment.dislikedBy?.map(user => user._id || user) || [],
          hasReply: newComment.hasReply || false,
          reply: newComment.reply ? {
            id: newComment.reply._id || 'reply-' + newComment._id,
            content: newComment.reply.content,
            author: comment.reply.author || 'Admin',
            isAdmin: true,
            date: new Date(newComment.reply.date).toLocaleDateString()
          } : null
        };

        setReviews((prevReviews) => [newReview, ...prevReviews]);
        setRating(0);
        setComment('');
        setReviewImages([]);
        
        toast.success('Review submitted successfully!');
        
        // Refresh reviews to ensure we have the latest data
        fetchDealReviews(dealId);
      } else {
        const error = await response.json();
        toast.error('Failed to submit review');
      }
    } catch (error) {
      toast.error('Error submitting review');
    } finally {
      setUploading(false);
    }
  };

  // Check if current user has liked/disliked a review
  const getUserInteractionStatus = (review) => {
    if (!user || !user._id) return { hasLiked: false, hasDisliked: false };
    
    const hasLiked = review.likedBy?.includes(user._id) || false;
    const hasDisliked = review.dislikedBy?.includes(user._id) || false;
    
    return { hasLiked, hasDisliked };
  };

  // YouTube-like like functionality
  const handleLikeReview = async (reviewId) => {
    if (!user || !user._id) {
      toast.error('Please login to like reviews');
      return;
    }

    try {
      const currentToken = token || localStorage.getItem('token');
      const review = reviews.find(r => r.id === reviewId);
      const { hasLiked, hasDisliked } = getUserInteractionStatus(review);

      let response;
      
      // If already liked, remove the like (toggle off)
      if (hasLiked) {
        response = await fetch(`${backendUrl}/api/comments/${reviewId}/remove-like`, {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${currentToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ userId: user._id })
        });
      } 
      // If disliked, switch to like (remove dislike and add like)
      else if (hasDisliked) {
        response = await fetch(`${backendUrl}/api/comments/${reviewId}/like`, {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${currentToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ userId: user._id })
        });
      }
      // If neither, add like
      else {
        response = await fetch(`${backendUrl}/api/comments/${reviewId}/like`, {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${currentToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ userId: user._id })
        });
      }

      if (response.ok) {
        const result = await response.json();
        
        // Update the review with new counts and user arrays
        setReviews(prevReviews => 
          prevReviews.map(review => {
            if (review.id === reviewId) {
              const updatedReview = { ...review };
              
              if (hasLiked) {
                // Removing like
                updatedReview.likes = Math.max(0, (review.likes || 0) - 1);
                updatedReview.likedBy = (review.likedBy || []).filter(id => id !== user._id);
              } else if (hasDisliked) {
                // Switching from dislike to like
                updatedReview.likes = (review.likes || 0) + 1;
                updatedReview.dislikes = Math.max(0, (review.dislikes || 0) - 1);
                updatedReview.likedBy = [...(review.likedBy || []), user._id];
                updatedReview.dislikedBy = (review.dislikedBy || []).filter(id => id !== user._id);
              } else {
                // Adding like
                updatedReview.likes = (review.likes || 0) + 1;
                updatedReview.likedBy = [...(review.likedBy || []), user._id];
              }
              
              return updatedReview;
            }
            return review;
          })
        );
      } else {
        toast.error('Failed to update like');
      }
    } catch (error) {
      toast.error('Error updating like');
    }
  };

  // YouTube-like dislike functionality
  const handleDislikeReview = async (reviewId) => {
    if (!user || !user._id) {
      toast.error('Please login to dislike reviews');
      return;
    }

    try {
      const currentToken = token || localStorage.getItem('token');
      const review = reviews.find(r => r.id === reviewId);
      const { hasLiked, hasDisliked } = getUserInteractionStatus(review);

      let response;
      
      // If already disliked, remove the dislike (toggle off)
      if (hasDisliked) {
        response = await fetch(`${backendUrl}/api/comments/${reviewId}/remove-dislike`, {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${currentToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ userId: user._id })
        });
      } 
      // If liked, switch to dislike (remove like and add dislike)
      else if (hasLiked) {
        response = await fetch(`${backendUrl}/api/comments/${reviewId}/dislike`, {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${currentToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ userId: user._id })
        });
      }
      // If neither, add dislike
      else {
        response = await fetch(`${backendUrl}/api/comments/${reviewId}/dislike`, {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${currentToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ userId: user._id })
        });
      }

      if (response.ok) {
        const result = await response.json();
        
        // Update the review with new counts and user arrays
        setReviews(prevReviews => 
          prevReviews.map(review => {
            if (review.id === reviewId) {
              const updatedReview = { ...review };
              
              if (hasDisliked) {
                // Removing dislike
                updatedReview.dislikes = Math.max(0, (review.dislikes || 0) - 1);
                updatedReview.dislikedBy = (review.dislikedBy || []).filter(id => id !== user._id);
              } else if (hasLiked) {
                // Switching from like to dislike
                updatedReview.likes = Math.max(0, (review.likes || 0) - 1);
                updatedReview.dislikes = (review.dislikes || 0) + 1;
                updatedReview.dislikedBy = [...(review.dislikedBy || []), user._id];
                updatedReview.likedBy = (review.likedBy || []).filter(id => id !== user._id);
              } else {
                // Adding dislike
                updatedReview.dislikes = (review.dislikes || 0) + 1;
                updatedReview.dislikedBy = [...(review.dislikedBy || []), user._id];
              }
              
              return updatedReview;
            }
            return review;
          })
        );
      } else {
        toast.error('Failed to update dislike');
      }
    } catch (error) {
      toast.error('Error updating dislike');
    }
  };

  // Handle image click to show in modal
  const handleImageClick = (imageUrl) => {
    setSelectedImage(imageUrl);
  };

  // Close the modal
  const closeModal = () => {
    setSelectedImage(null);
  };

  // Toggle to show all reviews or only 10 reviews
  const toggleShowAllReviews = () => {
    setShowAllReviews((prev) => !prev);
  };

  // Filter reviews by rating
  const filterReviewsByRating = (rating) => {
    if (filterRating === rating) {
      setFilterRating(null);
    } else {
      setFilterRating(rating);
    }
  };

  // Calculate average rating
  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : 0;

  // Get rating breakdown
  const ratingBreakdown = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((review) => review.rating === star).length,
  }));

  // Get the reviews to display (filtered by rating or all)
  const filteredReviews = filterRating
    ? reviews.filter((review) => review.rating === filterRating)
    : reviews;

  // Get the reviews to display (10 initially or all)
  const displayedReviews = showAllReviews ? filteredReviews : filteredReviews.slice(0, 10);

  // Render rating stars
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

  // UPDATED: Use addDealToCart function
  const handleAddToCart = () => {
    // Use the specific deal function
    if (addDealToCart) {
      addDealToCart(dealId, quantity);
      setQuantity(1);
    } else {
      toast.error('Unable to add deal to cart');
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

  // FIXED: Improved deal type badge function to handle different data structures
  const getDealTypeBadge = (dealType) => {
    // Handle different data structures from backend
    let dealTypeSlug = '';
    let dealTypeName = '';
    
    if (!dealType) {
      return { label: 'DEAL', color: 'bg-gray-500 text-white' };
    }
    
    if (typeof dealType === 'string') {
      dealTypeSlug = dealType.toLowerCase();
      dealTypeName = dealType;
    } else if (typeof dealType === 'object' && dealType !== null) {
      // Handle populated object structure from backend
      if (dealType.slug) {
        dealTypeSlug = dealType.slug.toLowerCase();
        dealTypeName = dealType.name || dealType.slug;
      } else if (dealType.name) {
        dealTypeSlug = dealType.name.toLowerCase().replace(/\s+/g, '_');
        dealTypeName = dealType.name;
      } else if (dealType._id) {
        // If it's just an ObjectId reference without population
        return { label: 'DEAL', color: 'bg-gray-500 text-white' };
      }
    }

    const typeMap = {
      'flash_sale': { label: 'FLASH SALE', color: 'bg-red-500 text-white' },
      'flash': { label: 'FLASH SALE', color: 'bg-red-500 text-white' },
      'seasonal': { label: 'SEASONAL', color: 'bg-green-500 text-white' },
      'clearance': { label: 'CLEARANCE', color: 'bg-orange-500 text-white' },
      'bundle': { label: 'BUNDLE', color: 'bg-purple-500 text-white' },
      'featured': { label: 'FEATURED', color: 'bg-blue-500 text-white' },
      'buyonegetone': { label: 'BOGO', color: 'bg-pink-500 text-white' },
      'bogo': { label: 'BOGO', color: 'bg-pink-500 text-white' },
      'daily_deal': { label: 'DAILY DEAL', color: 'bg-indigo-500 text-white' },
      'daily': { label: 'DAILY DEAL', color: 'bg-indigo-500 text-white' },
      'weekly_special': { label: 'WEEKLY SPECIAL', color: 'bg-teal-500 text-white' },
      'weekly': { label: 'WEEKLY SPECIAL', color: 'bg-teal-500 text-white' },
      'special': { label: 'SPECIAL OFFER', color: 'bg-teal-500 text-white' }
    };
    
    const badge = typeMap[dealTypeSlug] || { 
      label: dealTypeName ? dealTypeName.toUpperCase() : 'DEAL', 
      color: 'bg-gray-500 text-white' 
    };
    
    return badge;
  };

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      reviewImages.forEach(img => {
        if (img.url.startsWith('blob:')) {
          URL.revokeObjectURL(img.url);
        }
      });
    };
  }, [reviewImages]);

  // Enhanced Countdown Timer Component
  const CompactCountdownTimer = ({ endDate }) => {
    const [timeLeft, setTimeLeft] = useState({});
    const [expired, setExpired] = useState(false);

    useEffect(() => {
      const calculateTimeLeft = () => {
        const difference = new Date(endDate) - new Date();
        
        if (difference <= 0) {
          setExpired(true);
          return {};
        }
        
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((difference / 1000 / 60) % 60);
        const seconds = Math.floor((difference / 1000) % 60);

        setExpired(false);
        return { days, hours, minutes, seconds };
      };

      setTimeLeft(calculateTimeLeft());
      
      const timer = setInterval(() => {
        setTimeLeft(calculateTimeLeft());
      }, 1000);

      return () => clearInterval(timer);
    }, [endDate]);

    if (expired) {
      return (
        <div className="mt-2 p-2">
          <div className="flex items-center gap-2 text-red-600 font-medium">
            <FaClock className="text-red-500" />
            <span>Deal Expired</span>
          </div>
        </div>
      );
    }

    const showDays = timeLeft.days > 1; 
    const showSeconds = true; 

    return (
      <div className="mt-2">
        <div className="flex items-center gap-2 mb-2 justify-center">
          <FaFire className="text-red-500" size={16} />
          <span className="text-red-600 font-bold text-sm">Flash Sale Ends In:</span>
        </div>
        
        <FlipCountdown
          days={timeLeft.days}
          hours={timeLeft.hours}
          minutes={timeLeft.minutes}
          seconds={timeLeft.seconds}
          showDays={showDays}
          showSeconds={showSeconds}
        />

        <div className="mt-2 text-xs text-red-500 text-center">
          {showDays ? 'Hurry! Limited time offer' : 'Final hours! Don\'t miss out'}
        </div>
      </div>
    );
  };

  // Flip Countdown Components
  const FlipUnit = ({ value }) => (
    <div className="relative w-6 h-8 sm:w-8 sm:h-10 perspective-200">
      <AnimatePresence mode="popLayout">
        <motion.div
          key={value}
          initial={{ rotateX: 90, opacity: 0 }}
          animate={{ rotateX: 0, opacity: 1 }}
          exit={{ rotateX: -90, opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="absolute inset-0 bg-[#587a3b] text-white rounded-md flex items-center justify-center text-sm sm:text-base font-bold shadow-md"
        >
          {value}
        </motion.div>
      </AnimatePresence>
    </div>
  );

  const FlipCountdown = ({ days, hours, minutes, seconds, showDays, showSeconds }) => {
    const format = (num) => num.toString().padStart(2, "0").split("");

    const d = format(days || 0);
    const h = format(hours || 0);
    const m = format(minutes || 0);
    const s = format(seconds || 0);

    return (
      <div className="flex items-center justify-center gap-1 text-black px-2 py-1">
        {/* Days - only show if showDays is true */}
        {showDays && (
          <>
            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-1">
                <FlipUnit value={d[0]} />
                <FlipUnit value={d[1]} />
              </div>
              <span className="text-xs text-black">days</span>
            </div>
            <span className="font-bold text-base pb-4">:</span>
          </>
        )}

        {/* Hours */}
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-1">
            <FlipUnit value={h[0]} />
            <FlipUnit value={h[1]} />
          </div>
          <span className="text-xs text-black">hours</span>
        </div>
        <span className="font-bold text-base pb-4">:</span>

        {/* Minutes */}
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-1">
            <FlipUnit value={m[0]} />
            <FlipUnit value={m[1]} />
          </div>
          <span className="text-xs text-black">mins</span>
        </div>

        {/* Seconds - only show when showSeconds is true */}
        {showSeconds && (
          <>
            <span className="font-bold text-base pb-4">:</span>
            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-1">
                <FlipUnit value={s[0]} />
                <FlipUnit value={s[1]} />
              </div>
              <span className="text-xs text-black">sec</span>
            </div>
          </>
        )}
      </div>
    );
  };

  // Check if deal is a flash sale
  const isFlashSale = () => {
    if (!dealData?.dealType) return false;
    
    const dealType = dealData.dealType;
    if (typeof dealType === 'string') {
      return dealType.toLowerCase().includes('flash');
    } else if (typeof dealType === 'object') {
      return dealType.slug?.includes('flash') || dealType.name?.toLowerCase().includes('flash');
    }
    return false;
  };

  if (loading) {
    return (
      <div className="w-full bg-white border-t border-gray-100">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#587a3b]"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full bg-white border-t border-gray-100">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex justify-center items-center h-64">
          <div className="text-red-500 font-medium">Error: {error}</div>
        </div>
      </div>
    );
  }

  if (!dealData) {
    return (
      <div className="w-full bg-white border-t border-gray-100">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex justify-center items-center h-64">
          <div className="text-gray-500">Deal not found</div>
        </div>
      </div>
    );
  }

  const dealType = getDealTypeBadge(dealData.dealType);
  const flashSale = isFlashSale();

  return (
    <div className="w-full bg-white border-t border-gray-100">
      <SEO
        title={`${dealData.dealName || 'Special Bundle Offer'} | Natura Bliss Deals`}
        description={`Save big on ${dealData.dealName || 'this bundle deal'} in Pakistan. 100% pure organic beauty bundle with nationwide Cash on Delivery.`}
        canonical={`https://naturabliss.pk/deal/${dealId}`}
        ogType="product"
        ogImage={dealData.dealImages?.[0]}
        schema={{
          "@context": "https://schema.org",
          "@type": "Product",
          "name": dealData.dealName,
          "image": dealData.dealImages || [],
          "description": dealData.description,
          "brand": {
            "@type": "Brand",
            "name": "Natura Bliss"
          },
          "offers": {
            "@type": "Offer",
            "url": `https://naturabliss.pk/deal/${dealId}`,
            "priceCurrency": "PKR",
            "price": (dealData.discountPrice && dealData.discountPrice > 0) ? dealData.discountPrice : dealData.dealPrice,
            "availability": "https://schema.org/InStock",
            "itemCondition": "https://schema.org/NewCondition"
          }
        }}
      />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
        {dealData && (
          <Breadcrumbs
            items={[
              { label: 'Collection', path: '/collection' },
              { label: dealData.dealName || 'Bundle Deal' }
            ]}
          />
        )}

        <div className="mt-4 flex flex-col gap-8 lg:flex-row lg:gap-12 items-start">
          {/* LEFT COLUMN: Sticky Main Image + Horizontal Thumbnail Strip */}
          <div className="w-full lg:w-1/2 lg:sticky lg:top-28">
            <div className="relative rounded-2xl bg-[#F5F8F2] border border-[#E8EFE2] flex items-center justify-center overflow-hidden">
              <div className={`absolute left-3.5 top-3.5 z-10 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${dealType.color}`}>
                {dealType.label}
              </div>
              <img
                src={image || '/images/fallback-image.jpg'}
                alt={dealData.dealName || 'Main Deal'}
                className="h-auto w-full max-h-[460px] object-contain"
                onError={(e) => {
                  e.target.src = '/images/fallback-image.jpg';
                }}
              />
            </div>

            {dealData.dealImages && dealData.dealImages.length > 1 && (
              <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
                {dealData.dealImages.map((item, index) => {
                  const isActiveThumb = image === item;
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
                        src={item}
                        alt={`Deal Thumbnail ${index + 1}`}
                        className="w-full h-full object-contain"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Deal Info & Buy Box */}
          <div className="w-full lg:w-1/2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="prata-regular text-2xl sm:text-3xl lg:text-4xl text-[#17220E] leading-tight">
                {dealData.dealName}
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F8F2] border border-[#D2DEC5] px-3 py-1 text-xs font-medium text-[#3b5327]">
                Cash on Delivery
              </span>
            </div>

            {/* Enhanced Countdown Timer for Flash Sales */}
            {flashSale && dealData.dealEndDate && (
              <div className="mt-4 rounded-2xl bg-[#F5F8F2] border border-[#E8EFE2] p-3">
                <CompactCountdownTimer endDate={new Date(dealData.dealEndDate)} />
              </div>
            )}

            <div className="mt-3 flex items-center gap-2">
              <div className="flex items-center gap-0.5">{renderRating(averageRating)}</div>
              <span className="text-sm font-semibold text-[#17220E]">{averageRating.toFixed(1)}</span>
              <span className="text-sm text-gray-500">({reviews.length} reviews)</span>
            </div>

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <p className="text-2xl sm:text-3xl font-bold text-[#17220E]">
                {currency} {dealData.dealFinalPrice?.toFixed(0) || '0'}
              </p>

              {dealData.dealTotal && dealData.dealTotal > dealData.dealFinalPrice && (
                <>
                  <p className="text-base text-gray-400 line-through">
                    {currency} {dealData.dealTotal.toFixed(0)}
                  </p>
                  <span className="rounded-full bg-[#F5F8F2] border border-[#D2DEC5] px-2.5 py-0.5 text-xs font-semibold text-[#3b5327]">
                    Save {currency} {(dealData.dealTotal - dealData.dealFinalPrice).toFixed(0)}
                  </span>
                </>
              )}
            </div>

            <p className="mt-4 text-sm sm:text-base text-gray-600 leading-relaxed">
              {dealData.dealDescription}
            </p>

            {/* Deal Products List */}
            {dealData.dealProducts && dealData.dealProducts.length > 0 && (
              <div className="mt-6 rounded-2xl bg-[#F5F8F2] p-4 sm:p-5 border border-[#E8EFE2]">
                <div className="mb-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#3b5327]">Bundle Contents</h3>
                  <p className="text-xs text-gray-600 mt-0.5">{dealData.dealProducts.length} pure organic products included</p>
                </div>

                <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                  {dealData.dealProducts.map((product, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-white rounded-xl border border-[#E8EFE2]"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-2 h-2 bg-[#587a3b] rounded-full flex-shrink-0"></div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-[#17220E] truncate">{product.name}</p>
                          <p className="text-xs text-gray-500 mt-0.5">Qty: {product.quantity}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 flex-shrink-0">
                        <div className="text-right">
                          <p className="text-[11px] text-gray-400">Unit</p>
                          <p className="text-xs font-medium text-gray-700">Rs. {product.price}</p>
                        </div>
                        <div className="w-px h-6 bg-[#E8EFE2]"></div>
                        <div className="text-right">
                          <p className="text-[11px] text-gray-400">Total</p>
                          <p className="text-xs font-bold text-[#3b5327]">Rs. {product.price * product.quantity}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Deal Period */}
            {dealData.dealEndDate && (
              <div className="mt-4 text-xs sm:text-sm text-gray-600">
                <span>Offer ends: </span>
                <span className="font-semibold text-[#3b5327]">{new Date(dealData.dealEndDate).toLocaleDateString()}</span>
              </div>
            )}

            {/* Quantity & Add to Cart */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-[#D2DEC5] bg-[#F5F8F2] h-12 px-2">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, Number(q) - 1))}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#17220E] hover:bg-white transition-colors font-bold cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <input
                  className="w-10 bg-transparent text-center text-sm font-semibold text-[#17220E] focus:outline-none"
                  type="number"
                  value={quantity}
                  min={1}
                  max={10}
                  onChange={handleQuantityChange}
                />
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, Number(q) + 1))}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#17220E] hover:bg-white transition-colors font-bold cursor-pointer"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                className="flex-1 min-w-[200px] h-12 rounded-xl bg-[#587a3b] hover:bg-[#486530] text-white text-sm font-semibold uppercase tracking-wider shadow-sm transition-colors cursor-pointer"
              >
                ADD TO CART
              </button>
            </div>

            <ul className="mt-6 pt-5 border-t border-gray-100 flex flex-col gap-2 text-xs sm:text-sm text-gray-600">
              <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-[#587a3b]"></span>Don&apos;t miss out — nature&apos;s best bundle for a limited time.</li>
              <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-[#587a3b]"></span>Handmade with organic herbs and oils, free from harsh chemicals.</li>
              <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-[#587a3b]"></span>Available now with Cash on Delivery across Pakistan.</li>
            </ul>
          </div>
        </div>

        {/* Horizontal Tabs for Description and Reviews */}
        <div className="mt-14">
          <div className="flex gap-2 border-b border-[#E8EFE2] overflow-x-auto">
            <button
              className={`px-5 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                activeTab === 'description'
                  ? 'border-[#587a3b] text-[#17220E]'
                  : 'border-transparent text-gray-500 hover:text-[#17220E]'
              }`}
              onClick={() => setActiveTab('description')}
            >
              Description
            </button>
            <button
              className={`px-5 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                activeTab === 'reviews'
                  ? 'border-[#587a3b] text-[#17220E]'
                  : 'border-transparent text-gray-500 hover:text-[#17220E]'
              }`}
              onClick={() => setActiveTab('reviews')}
            >
              Reviews ({reviews.length})
            </button>
          </div>

          {activeTab === 'description' && (
            <div className="mt-6 rounded-2xl bg-[#F5F8F2] border border-[#E8EFE2] p-6 sm:p-8 space-y-6">
              <div>
                <h3 className="prata-regular text-xl text-[#17220E] mb-2">Bundle Overview</h3>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">{dealData.dealDescription}</p>
              </div>

              {dealData.dealProducts && dealData.dealProducts.length > 0 && (
                <div>
                  <h3 className="prata-regular text-xl text-[#17220E] mb-3">What&apos;s Included</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {dealData.dealProducts.map((product, index) => (
                      <div key={index} className="flex items-center justify-between p-3.5 bg-white rounded-xl border border-[#E8EFE2]">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 bg-[#587a3b] rounded-full"></div>
                          <span className="font-medium text-sm text-[#17220E]">{product.name}</span>
                        </div>
                        <span className="bg-[#F5F8F2] border border-[#E8EFE2] text-[#3b5327] px-2.5 py-0.5 rounded-full text-xs font-semibold">
                          ×{product.quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="mt-6 rounded-2xl bg-[#F5F8F2] border border-[#E8EFE2] p-5 sm:p-8">
              {/* Rating Overview */}
              <div className="flex flex-col lg:flex-row items-center gap-6 pb-8 border-b border-[#E8EFE2]">
                <div className="flex flex-1 flex-col items-center">
                  <div className="flex items-baseline gap-2">
                    <span className="prata-regular text-4xl font-bold text-[#17220E]">{averageRating.toFixed(1)}</span>
                    <span className="text-sm text-gray-500">out of 5</span>
                  </div>
                  <div className="mt-2 flex gap-1 text-base">{renderRating(averageRating)}</div>
                  <p className="mt-1.5 text-xs text-gray-500">Based on {reviews.length} reviews</p>
                </div>

                <div className="flex-1 w-full space-y-2">
                  {ratingBreakdown.map(({ star, count }) => (
                    <div
                      key={star}
                      className={`flex cursor-pointer items-center gap-3 p-1.5 rounded-lg transition-colors ${
                        filterRating === star ? 'bg-white border border-[#D2DEC5]' : 'hover:bg-white/60'
                      }`}
                      onClick={() => filterReviewsByRating(star)}
                    >
                      <div className="flex gap-0.5 text-xs w-24">{renderRating(star)}</div>
                      <div className="h-2 flex-1 rounded-full bg-white border border-[#E8EFE2] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#587a3b]"
                          style={{ width: `${reviews.length > 0 ? (count / reviews.length) * 100 : 0}%` }}
                        ></div>
                      </div>
                      <span className="text-xs text-gray-600 w-8 text-right">({count})</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Leave a Review */}
              <div className="mt-8 bg-white rounded-2xl border border-[#E8EFE2] p-5 sm:p-6">
                <h3 className="prata-regular text-lg text-[#17220E]">Leave a Review</h3>
                {!user || !user._id ? (
                  <p className="mt-3 text-sm text-gray-500">Please login to leave a review.</p>
                ) : (
                  <>
                    <div className="mt-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Your Rating</p>
                      <div className="flex gap-1.5 text-lg">{renderClickableStars(rating, setRating)}</div>
                    </div>
                    <textarea
                      className="mt-4 w-full rounded-xl border border-[#E8EFE2] bg-[#F5F8F2]/50 p-3 text-sm focus:outline-none focus:border-[#587a3b]"
                      rows="4"
                      placeholder="Write your review..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    ></textarea>
                    <div className="mt-4">
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageUpload}
                        className="text-sm w-full sm:w-auto"
                      />
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {reviewImages.map((imageData, index) => (
                        <div key={index} className="relative">
                          <img
                            src={imageData.url}
                            alt={`Review Image ${index + 1}`}
                            className="size-16 sm:size-20 rounded-xl object-cover border border-[#E8EFE2]"
                          />
                          <button
                            onClick={() => removeReviewImage(index)}
                            className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full size-5 text-xs flex items-center justify-center cursor-pointer"
                          >
                            <FaTimes size={8} />
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      className={`mt-4 px-6 py-2.5 rounded-xl bg-[#587a3b] hover:bg-[#486530] text-white text-sm font-semibold transition-colors cursor-pointer w-full sm:w-auto ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                      onClick={handleSubmitReview}
                      disabled={uploading}
                    >
                      {uploading ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </>
                )}
              </div>

              {/* Display Existing Reviews */}
              <div className="mt-8 space-y-4">
                <h3 className="prata-regular text-lg text-[#17220E]">Customer Reviews</h3>
                {loadingReviews ? (
                  <p className="text-sm text-gray-500">Loading reviews...</p>
                ) : reviews.length === 0 ? (
                  <p className="text-sm text-gray-500">No reviews yet. Be the first to review!</p>
                ) : (
                  <>
                    {displayedReviews.map((review) => {
                      const { hasLiked, hasDisliked } = getUserInteractionStatus(review);

                      return (
                        <div key={review.id} className="bg-white rounded-2xl border border-[#E8EFE2] p-4 sm:p-5">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <div className="flex gap-0.5 text-sm">{renderRating(review.rating)}</div>
                              <span className="font-semibold text-sm text-[#17220E]">{maskEmail(review.author)}</span>
                            </div>
                            <p className="text-xs text-gray-400">{review.date}</p>
                          </div>
                          <p className="mt-2.5 text-sm text-gray-700 leading-relaxed">{review.comment}</p>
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
                            <div className="mt-4 sm:ml-4 border-l-2 border-[#587a3b] pl-4">
                              <div className="bg-[#F5F8F2] rounded-xl p-3 border border-[#E8EFE2]">
                                <div className="flex items-center gap-2 mb-1">
                                  <FaUserShield className="text-[#3b5327]" size={14} />
                                  <span className="font-semibold text-xs text-[#17220E]">{review.reply.author}</span>
                                  <span className="text-xs text-gray-400">{review.reply.date}</span>
                                </div>
                                <p className="text-xs sm:text-sm text-gray-700">{review.reply.content}</p>
                              </div>
                            </div>
                          )}

                          <div className="mt-3 flex items-center gap-4 text-xs text-gray-500">
                            <span>Helpful?</span>
                            <button
                              onClick={() => handleLikeReview(review.id)}
                              className={`flex items-center gap-1 transition-colors cursor-pointer ${
                                hasLiked ? 'text-[#587a3b] font-semibold' : 'hover:text-[#587a3b]'
                              }`}
                            >
                              <FaThumbsUp size={12} />
                              <span>{review.likes}</span>
                            </button>
                            <button
                              onClick={() => handleDislikeReview(review.id)}
                              className={`flex items-center gap-1 transition-colors cursor-pointer ${
                                hasDisliked ? 'text-red-600 font-semibold' : 'hover:text-red-600'
                              }`}
                            >
                              <FaThumbsDown size={12} />
                              <span>{review.dislikes}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    {filteredReviews.length > 10 && (
                      <button
                        className="mt-4 px-6 py-2.5 rounded-xl border border-[#587a3b] text-[#3b5327] text-sm font-semibold hover:bg-[#587a3b] hover:text-white transition-colors cursor-pointer"
                        onClick={toggleShowAllReviews}
                      >
                        {showAllReviews ? 'Show Less' : `Show All (${filteredReviews.length})`}
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal for Enlarged Image */}
        {selectedImage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" onClick={closeModal}>
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <img
                src={selectedImage}
                alt="Enlarged Review"
                className="max-h-[85vh] max-w-[90vw] object-contain rounded-xl"
              />
              <button
                className="absolute right-2 top-2 rounded-full bg-white p-2 text-[#17220E] hover:bg-gray-100 transition-colors flex items-center justify-center shadow cursor-pointer"
                onClick={closeModal}
              >
                <FaTimes size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Show Related Products if category exists */}
        {dealData.category && <RelatedProduct category={dealData.category} />}

        {/* Show Related Deals at the end */}
        <RelatedDeals
          category={dealData.category}
          currentDealId={dealId}
        />
      </div>
    </div>
  );
};

export default Deal;