import { useContext, useEffect, useState, useCallback } from "react";
import { ShopContext } from "../context/ShopContext";
import Title from '../components/Title';
import { assets } from "../assets/assets";
import CartTotal from "../components/CartTotal";
import { useNavigate } from "react-router-dom";
import SEO from "../components/SEO"; 
import { FaInfoCircle, FaTrash, FaMinus, FaPlus, FaChevronDown, FaChevronUp, FaExclamationTriangle } from "react-icons/fa";
import { toast } from 'react-toastify';

const Cart = () => {
  const { 
    products, 
    deals, 
    currency, 
    cartItems, 
    cartDeals,
    updateQuantity,
    updateDealQuantity
  } = useContext(ShopContext);

  const [productData, setProductData] = useState(null);
  const [productCartData, setProductCartData] = useState([]);
  const [dealCartData, setDealCartData] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [expandedDeals, setExpandedDeals] = useState({});
  const [hasOutOfStockItems, setHasOutOfStockItems] = useState(false);
  const [isCartEmpty, setIsCartEmpty] = useState(true);
  const navigate = useNavigate();

  // Facebook Pixel tracking functions
  const trackFacebookAddToCart = (itemData, quantity, itemType) => {
    if (window.fbq) {
      window.fbq('track', 'AddToCart', {
        content_ids: [itemData.id || itemData._id],
        content_name: itemData.name,
        content_type: itemType === 'deal' ? 'product_group' : 'product',
        value: itemData.unitPrice || itemData.price || itemData.dealFinalPrice || 0,
        currency: 'PKR',
        quantity: quantity
      });
      
      console.log('📊 Facebook Pixel: AddToCart tracked', {
        name: itemData.name,
        type: itemType,
        quantity: quantity,
        value: itemData.unitPrice || itemData.price
      });
    }
  };

  const trackFacebookRemoveFromCart = (itemData, itemType) => {
    if (window.fbq) {
      window.fbq('trackCustom', 'RemoveFromCart', {
        content_ids: [itemData.id || itemData._id],
        content_name: itemData.name,
        content_type: itemType === 'deal' ? 'product_group' : 'product',
        value: itemData.unitPrice || itemData.price || itemData.dealFinalPrice || 0,
        currency: 'PKR'
      });
    }
  };

  // TikTok Pixel tracking functions
const trackTikTokAddToCart = (itemData, quantity, itemType) => {
  if (window.ttq) {
    window.ttq.track('AddToCart', {
      content_id: itemData.id || itemData._id,
      content_name: itemData.name,
      content_type: itemType === 'deal' ? 'product_group' : 'product',
      price: itemData.unitPrice || itemData.price || itemData.dealFinalPrice || 0,
      currency: 'PKR',
      quantity
    });

    console.log('📊 TikTok Pixel: AddToCart tracked', {
      name: itemData.name,
      type: itemType,
      quantity,
      value: itemData.unitPrice || itemData.price
    });
  }
};

const trackTikTokRemoveFromCart = (itemData, itemType) => {
  if (window.ttq) {
    window.ttq.track('RemoveFromCart', {
      content_id: itemData.id || itemData._id,
      content_name: itemData.name,
      content_type: itemType === 'deal' ? 'product_group' : 'product',
      price: itemData.unitPrice || itemData.price || itemData.dealFinalPrice || 0,
      currency: 'PKR'
    });

    console.log('📊 TikTok Pixel: RemoveFromCart tracked', itemData.name);
  }
};

const trackTikTokInitiateCheckout = (totalItems) => {
  if (window.ttq) {
    window.ttq.track('InitiateCheckout', {
      content_type: 'product',
      num_items: totalItems,
      currency: 'PKR'
    });

    console.log('📊 TikTok Pixel: InitiateCheckout tracked');
  }
};

  // ✅ Define helper functions BEFORE useCallback hooks
  const getDealProductsFromDeal = useCallback((deal) => {
    if (deal.dealProducts && deal.dealProducts.length > 0) {
      return deal.dealProducts.map(product => {
        const productData = products.find(p => p._id === product._id) || product;
        return {
          ...productData,
          quantity: product.quantity || 1
        };
      });
    } else if (deal.products && deal.products.length > 0) {
      return deal.products.map(productId => {
        const product = products.find(p => p._id === productId);
        return {
          ...product,
          quantity: 1
        };
      });
    }
    return [];
  }, [products]);

  // ✅ Now define useCallback hooks that use the helper function
  const getProductStockInfo = useCallback((cartItemId, quantity) => {
    const [productId, variantName] = (cartItemId || '').split('__');
    const product = products.find(p => p._id === productId);
    if (!product) {
      return {
        inStock: false,
        available: 0,
        requested: quantity,
        isOutOfStock: true
      };
    }

    let availableStock = product.quantity || 0;
    if (variantName && product.variants) {
      const variant = product.variants.find(v => v.name === variantName);
      if (variant && variant.quantity !== undefined && variant.quantity !== null && variant.quantity !== '') {
        availableStock = Number(variant.quantity);
      }
    }
    const isOutOfStock = availableStock === 0;
    
    return {
      inStock: !isOutOfStock,
      available: availableStock,
      requested: quantity,
      isOutOfStock
    };
  }, [products]);

  const getDealStockInfo = useCallback((dealId, quantity) => {
    const deal = deals.find(d => d._id === dealId);
    if (!deal) {
      return {
        inStock: false,
        available: 0,
        requested: quantity,
        isOutOfStock: true
      };
    }

    // For deals, check if any product in the deal is out of stock
    const dealProducts = getDealProductsFromDeal(deal);
    const hasOutOfStockProduct = dealProducts.some(product => 
      product && (product.quantity === 0 || product.stock === 0)
    );

    const isOutOfStock = hasOutOfStockProduct;
    
    return {
      inStock: !isOutOfStock,
      available: 999, // Don't limit deal quantity in cart
      requested: quantity,
      isOutOfStock
    };
  }, [deals, getDealProductsFromDeal]);

  // Update cart data whenever cartItems or cartDeals change
  useEffect(() => {
    const cartItemCount = (cartItems ? Object.keys(cartItems).length : 0) + 
                         (cartDeals ? Object.keys(cartDeals).length : 0);
    
    setIsCartEmpty(cartItemCount === 0);

    // Only process cart data if cart is not empty
    if (cartItemCount === 0) {
      setProductCartData([]);
      setDealCartData([]);
      setHasOutOfStockItems(false);
      return;
    }

    // Process products
    const tempProductData = [];
    let outOfStockFound = false;

    for (const itemId in cartItems) {
      if (cartItems[itemId] > 0) {
        const [productId, variantName] = itemId.split('__');
        const product = products.find(p => p._id === productId);
        if (product) {
          const variant = variantName && product.variants ? product.variants.find(v => v.name === variantName) : null;
          const stockInfo = getProductStockInfo(itemId, cartItems[itemId]);
          
          if (stockInfo.isOutOfStock) {
            outOfStockFound = true;
          }

          tempProductData.push({
            id: itemId, 
            quantity: cartItems[itemId],
            type: 'product',
            data: product,
            variant: variant || null,
            variantName: variantName || null,
            stockInfo
          });
        }
      }
    }
    setProductCartData(tempProductData);

    // Process deals
    const tempDealData = [];
    for (const dealId in cartDeals) {
      if (cartDeals[dealId] > 0) {
        const deal = deals.find(d => d._id === dealId);
        if (deal) {
          const stockInfo = getDealStockInfo(dealId, cartDeals[dealId]);
          
          if (stockInfo.isOutOfStock) {
            outOfStockFound = true;
          }

          tempDealData.push({
            id: dealId, 
            quantity: cartDeals[dealId],
            type: 'deal',
            data: deal,
            stockInfo
          });
        }
      }
    }
    setDealCartData(tempDealData);
    setHasOutOfStockItems(outOfStockFound);
  }, [cartItems, cartDeals, products, deals, getProductStockInfo, getDealStockInfo]);

  // ✅ NO EARLY RETURN - conditionally render content instead
  if (isCartEmpty) {
    return (
      <div className="w-full bg-white border-t border-gray-100">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="mb-6 md:mb-8 text-3xl text-center">
            <Title text1={'YOUR'} text2={'CART'} />
          </div>
          <div className="text-center py-14 md:py-20 rounded-2xl border border-[#E8EFE2] bg-[#F5F8F2] max-w-2xl mx-auto px-6">
            <p className="text-[#17220E] text-lg mb-5">Your cart is empty</p>
            <button
              onClick={() => navigate('/collection')}
              className="bg-[#587a3b] text-white px-8 py-3.5 hover:bg-[#486530] transition-colors font-semibold text-sm uppercase tracking-wider rounded-xl cursor-pointer"
            >
              CONTINUE SHOPPING
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Rest of your component functions...
  const getItemDisplayData = (item) => {
    if (item.type === 'product') {
      const product = item.data;
      const variant = item.variant;
      
      let unitPrice, originalPrice, hasDiscount, name, image;
      if (variant) {
        hasDiscount = variant.discountprice !== undefined &&
          variant.discountprice !== null &&
          Number(variant.discountprice) > 0 &&
          Number(variant.discountprice) < Number(variant.price);
        unitPrice = hasDiscount ? Number(variant.discountprice) : Number(variant.price);
        originalPrice = Number(variant.price);
        name = `${product.name} (${variant.name})`;
        image = variant.image || product.image?.[0] || assets.placeholder_image;
      } else {
        hasDiscount = product.discountprice > 0 && product.discountprice < product.price;
        unitPrice = hasDiscount ? product.discountprice : product.price;
        originalPrice = product.price;
        name = product.name;
        image = product.image?.[0] || assets.placeholder_image;
      }

      const itemTotalPrice = unitPrice * item.quantity;
      const stockInfo = item.stockInfo || getProductStockInfo(item.id, item.quantity);
      const availableStock = stockInfo.available || 0;
      
      const isOutOfStock = availableStock === 0;
      const canAddMore = availableStock > 0 && item.quantity < availableStock;

      return {
        name,
        image,
        unitPrice,
        itemTotalPrice,
        type: 'product',
        variant: variant || null,
        description: product.description,
        fullData: product,
        originalPrice,
        hasDiscount,
        availableStock,
        isOutOfStock,
        canAddMore,
        stockMessage: getStockMessage(availableStock, item.quantity, isOutOfStock)
      };
    } else {
      const deal = item.data;
      const unitPrice = deal.dealFinalPrice || deal.dealTotal;
      const itemTotalPrice = unitPrice * item.quantity;
      
      const stockInfo = item.stockInfo || getDealStockInfo(item.id, item.quantity);
      const isOutOfStock = stockInfo.isOutOfStock;
      const canAddMore = !isOutOfStock;

      return {
        name: deal.dealName,
        image: deal.dealImages?.[0] || assets.placeholder_image,
        unitPrice,
        itemTotalPrice,
        type: 'deal',
        description: deal.dealDescription,
        fullData: deal,
        originalTotalPrice: deal.dealTotal,
        savings: deal.dealSavings,
        availableStock: 999,
        isOutOfStock,
        canAddMore,
        stockMessage: getStockMessage(999, item.quantity, isOutOfStock)
      };
    }
  };

  // Stock message logic
  const getStockMessage = (availableStock, currentQuantity, isOutOfStock) => {
    if (isOutOfStock) {
      return "Out of Stock";
    } else if (currentQuantity > availableStock) {
      return `Only ${availableStock} available`;
    } else if (availableStock < 5) {
      return `Only ${availableStock} item${availableStock !== 1 ? 's' : ''} left!`;
    } else if (availableStock < 10) {
      return `${availableStock} items left`;
    } else if (availableStock < 20) {
      return "Limited items left";
    } else {
      return "In Stock";
    }
  };

  // Stock status rendering
  const renderStockStatus = (availableStock, currentQuantity, isOutOfStock) => {
    if (isOutOfStock) {
      return (
        <div>
          <p className="text-red-500 font-medium">Out of Stock</p>
        </div>
      );
    } else if (currentQuantity > availableStock) {
      return (
        <div>
          <p className="text-red-500 font-medium">Only {availableStock} available</p>
          <p className="text-red-400 text-sm mt-1">Quantity adjusted to available stock</p>
        </div>
      );
    } else if (availableStock < 5) {
      return (
        <div>
          <p className="text-red-500 font-medium">Only {availableStock} item{availableStock !== 1 ? 's' : ''} left!</p>
          <p className="text-red-400 text-sm mt-1">Hurry, low stock</p>
        </div>
      );
    } else if (availableStock < 10) {
      return (
        <div>
          <p className="text-orange-500">{availableStock} items left</p>
          <p className="text-orange-400 text-sm mt-1">Limited stock available</p>
        </div>
      );
    } else if (availableStock < 20) {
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

  // Fixed quantity update functions with Facebook Pixel tracking
  const handleQuantityUpdate = (itemId, quantity, itemType) => {
    // Get item data before updating
    let itemData = null;
    let currentQuantity = 0;
    
    if (itemType === 'deal') {
      itemData = deals.find(d => d._id === itemId);
      currentQuantity = cartDeals[itemId] || 0;
    } else {
      const [productId] = itemId.split('__');
      itemData = products.find(p => p._id === productId);
      currentQuantity = cartItems[itemId] || 0;
    }
    
    // If quantity is increasing (adding to cart)
    if (quantity > currentQuantity && itemData) {
      const qtyAdded = quantity - currentQuantity;
      const itemToTrack = {
        id: itemData._id,
        name: itemData.name || itemData.dealName,
        unitPrice: itemData.discountprice > 0 ? itemData.discountprice : itemData.price,
        price: itemData.price || itemData.dealFinalPrice || 0,
        dealFinalPrice: itemData.dealFinalPrice
      };
      
      trackFacebookAddToCart(itemToTrack, qtyAdded, itemType);
    }
    
    // If quantity is decreasing to 0 (removing from cart)
    if (quantity === 0 && currentQuantity > 0 && itemData) {
      const itemToTrack = {
        id: itemData._id,
        name: itemData.name || itemData.dealName,
        unitPrice: itemData.discountprice > 0 ? itemData.discountprice : itemData.price,
        price: itemData.price || itemData.dealFinalPrice || 0,
        dealFinalPrice: itemData.dealFinalPrice
      };
      
      trackFacebookRemoveFromCart(itemToTrack, itemType);
    }
    
    // Update the quantity
    if (itemType === 'deal') {
      updateDealQuantity(itemId, quantity);
    } else {
      updateQuantity(itemId, quantity);
    }

    // Track AddToCart / RemoveFromCart (TikTok only here; Facebook fired above once)
    if (quantity > currentQuantity && itemData) {
      const qtyAdded = quantity - currentQuantity;
      const itemToTrack = {
        id: itemData._id,
        name: itemData.name || itemData.dealName,
        unitPrice: itemData.discountprice > 0 ? itemData.discountprice : itemData.price,
        price: itemData.price || itemData.dealFinalPrice || 0,
        dealFinalPrice: itemData.dealFinalPrice
      };

      trackTikTokAddToCart(itemToTrack, qtyAdded, itemType); // ✅ TikTok
    }

    if (quantity === 0 && currentQuantity > 0 && itemData) {
      const itemToTrack = {
        id: itemData._id,
        name: itemData.name || itemData.dealName,
        unitPrice: itemData.discountprice > 0 ? itemData.discountprice : itemData.price,
        price: itemData.price || itemData.dealFinalPrice || 0,
        dealFinalPrice: itemData.dealFinalPrice
      };

      trackTikTokRemoveFromCart(itemToTrack, itemType); // ✅ TikTok
    }

  };

  const handleRemoveItem = (itemId, itemType) => {
    handleQuantityUpdate(itemId, 0, itemType);
    toast.success('Item removed from cart');
  };

  const handleViewDetails = (item) => {
    setSelectedItem(item);
    setShowDetailsModal(true);
  };

  const handleCloseDetails = () => {
    setShowDetailsModal(false);
    setSelectedItem(null);
  };

  const toggleDealExpansion = (dealId) => {
    setExpandedDeals(prev => ({
      ...prev,
      [dealId]: !prev[dealId]
    }));
  };

  const handleProceedToCheckout = () => {
    if (hasOutOfStockItems) {
      toast.error("Please remove out-of-stock items before proceeding to checkout");
      return;
    }
    
    if (productCartData.length === 0 && dealCartData.length === 0) {
      toast.error("Your cart is empty");
      return;
    }
    
    
    
    navigate('/place-order');

    // Facebook Pixel
if (window.fbq) {
  const totalItems = [...productCartData, ...dealCartData].reduce((sum, item) => sum + item.quantity, 0);
  window.fbq('track', 'InitiateCheckout', {
    content_type: 'product',
    num_items: totalItems,
    currency: 'PKR'
  });
  
}

// TikTok Pixel
const totalItems = [...productCartData, ...dealCartData].reduce((sum, item) => sum + item.quantity, 0);
trackTikTokInitiateCheckout(totalItems);

  };

  // Fixed Quantity Controls component
  const QuantityControls = ({ item, itemType }) => {
    const itemData = getItemDisplayData(item);
    
    if (itemData.isOutOfStock) {
      return (
        <div className="flex flex-col gap-2">
          <div className="flex items-center border border-red-300 bg-red-50 text-red-700 px-3 py-2">
            <span className="text-sm font-medium">Out of Stock</span>
          </div>
        </div>
      );
    }

    const maxQuantity = Math.min(50, itemData.availableStock);
    
    const handleIncrement = () => {
      if (item.quantity < maxQuantity) {
        handleQuantityUpdate(item.id, item.quantity + 1, itemType);
      } else {
        toast.info(`Maximum quantity reached (${maxQuantity})`);
      }
    };

    const handleDecrement = () => {
      if (item.quantity > 1) {
        handleQuantityUpdate(item.id, item.quantity - 1, itemType);
      }
    };

    const handleDirectUpdate = (newQuantity) => {
      const parsedQuantity = parseInt(newQuantity) || 1;
      if (parsedQuantity >= 1 && parsedQuantity <= maxQuantity) {
        handleQuantityUpdate(item.id, parsedQuantity, itemType);
      } else if (parsedQuantity > maxQuantity) {
        toast.info(`Maximum quantity is ${maxQuantity}`);
        handleQuantityUpdate(item.id, maxQuantity, itemType);
      }
    };

    const isIncrementDisabled = item.quantity >= maxQuantity;
    const isDecrementDisabled = item.quantity <= 1;

    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center border border-gray-300 bg-white">
          <button
            onClick={handleDecrement}
            disabled={isDecrementDisabled}
            className={`px-3 py-1 ${
              isDecrementDisabled ? 'text-gray-300 cursor-not-allowed' : 'text-black hover:bg-gray-100'
            }`}
          >
            <FaMinus className="w-3 h-3" />
          </button>
          
          <input
            type="number"
            value={item.quantity}
            onChange={(e) => handleDirectUpdate(e.target.value)}
            min={1}
            max={maxQuantity}
            disabled={itemData.isOutOfStock}
            className={`w-16 rounded border-2 border-gray-300 px-2 py-1 text-center text-sm ${
              itemData.isOutOfStock ? 'bg-gray-100 cursor-not-allowed' : ''
            }`}
          />
          
          <button
            onClick={handleIncrement}
            disabled={isIncrementDisabled}
            className={`px-3 py-1 ${
              isIncrementDisabled ? 'text-gray-300 cursor-not-allowed' : 'text-black hover:bg-gray-100'
            }`}
          >
            <FaPlus className="w-3 h-3" />
          </button>
        </div>
        
        <div className="text-xs">
          {renderStockStatus(itemData.availableStock, item.quantity, itemData.isOutOfStock)}
        </div>
      </div>
    );
  };

  // Get deal products with proper data
  const getDealProducts = (deal) => {
    const dealProducts = getDealProductsFromDeal(deal);
    return dealProducts.map(product => {
      if (!product) return null;
      
      const availableStock = product.quantity || product.stock || 0;
      const isOutOfStock = availableStock === 0;
      
      return {
        ...product,
        quantity: product.quantity || 1,
        availableStock,
        stockMessage: getStockMessage(availableStock, product.quantity || 1, isOutOfStock),
        isOutOfStock
      };
    }).filter(Boolean);
  };

  // Render product details modal
  const renderProductDetails = (itemData) => {
    const product = itemData.fullData;
    
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <img
              src={itemData.image}
              alt={itemData.name}
              className="w-full h-48 md:h-64 object-cover"
            />
          </div>
          
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-lg mb-3 border-b pb-2">Product Details</h3>
              <p className="text-gray-700 leading-relaxed">{itemData.description || "No description available."}</p>
            </div>

            <div className="p-3 rounded border">
              {renderStockStatus(itemData.availableStock, selectedItem.quantity, itemData.isOutOfStock)}
            </div>

            <div className="space-y-3 bg-gray-50 p-4 border border-gray-200">
              <h4 className="font-semibold text-black">Pricing Summary</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Unit Price:</span>
                  <div className="text-right">
                    {itemData.hasDiscount ? (
                      <div className="flex items-center gap-2">
                        <span className="line-through text-gray-500 text-sm">
                          {currency}{itemData.originalPrice}
                        </span>
                        <span className="font-semibold text-black text-lg">
                          {currency}{itemData.unitPrice}
                        </span>
                      </div>
                    ) : (
                      <span className="font-semibold text-black text-lg">{currency}{itemData.unitPrice}</span>
                    )}
                  </div>
                </div>
                
                {itemData.hasDiscount && (
                  <div className="flex justify-between items-center text-green-600 bg-green-50 p-2">
                    <span className="font-medium">You Save:</span>
                    <span className="font-semibold">
                      {currency}{(itemData.originalPrice - itemData.unitPrice).toFixed(2)}
                    </span>
                  </div>
                )}
                
                <div className="flex justify-between items-center border-t border-gray-200 pt-2">
                  <span className="font-medium">Quantity:</span>
                  <span className="font-semibold">{selectedItem.quantity}</span>
                </div>
                
                <div className="flex justify-between items-center border-t border-gray-300 pt-2">
                  <span className="font-semibold text-lg">Total:</span>
                  <span className="font-bold text-black text-lg">
                    {currency}{itemData.itemTotalPrice.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Render deal details modal with products included
  const renderDealDetails = (itemData) => {
    const deal = itemData.fullData;
    
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <img
              src={itemData.image}
              alt={itemData.name}
              className="w-full h-48 md:h-64 object-cover"
            />
          </div>
          
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-lg mb-3 border-b pb-2">Deal Details</h3>
              <p className="text-gray-700 leading-relaxed">{itemData.description || "No description available."}</p>
            </div>

            <div className="p-3 rounded border">
              {renderStockStatus(itemData.availableStock, selectedItem.quantity, itemData.isOutOfStock)}
            </div>

            <div className="space-y-3 bg-gray-50 p-4 border border-gray-200">
              <h4 className="font-semibold text-black">Deal Pricing</h4>
              <div className="space-y-2">
                {deal.dealTotal && deal.dealTotal > deal.dealFinalPrice && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Original Total:</span>
                    <span className="line-through text-gray-500">
                      {currency}{deal.dealTotal.toFixed(2)}
                    </span>
                  </div>
                )}
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Deal Price:</span>
                  <span className="font-semibold text-black text-lg">
                    {currency}{itemData.unitPrice.toFixed(2)}
                  </span>
                </div>
                
                {deal.dealTotal && deal.dealTotal > deal.dealFinalPrice && (
                  <div className="flex justify-between items-center text-green-600 bg-green-50 p-2">
                    <span className="font-medium">You Save:</span>
                    <span className="font-semibold">
                      {currency}{(deal.dealTotal - deal.dealFinalPrice).toFixed(2)}
                    </span>
                  </div>
                )}
                
                <div className="flex justify-between items-center border-t border-gray-200 pt-2">
                  <span className="font-medium">Quantity:</span>
                  <span className="font-semibold">{selectedItem.quantity}</span>
                </div>
                
                <div className="flex justify-between items-center border-t border-gray-300 pt-2">
                  <span className="font-semibold text-lg">Total:</span>
                  <span className="font-bold text-black text-lg">
                    {currency}{itemData.itemTotalPrice.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {(deal.dealProducts || deal.products) && (
          <div className="border-t border-gray-300 pt-6">
            <h3 className="font-semibold text-lg mb-4">
              Includes {(deal.dealProducts || deal.products).length} Products
            </h3>
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {getDealProducts(deal).map((product, index) => {
                if (!product) return null;
                
                const hasDiscount = product.discountprice > 0;
                const sellingPrice = hasDiscount ? product.discountprice : product.price;
                const quantity = product.quantity || 1;
                const productTotal = sellingPrice * quantity;
                
                return (
                  <div key={index} className={`flex items-center justify-between p-3 border border-gray-200 ${
                    product.isOutOfStock ? 'bg-red-50' : 'bg-white'
                  }`}>
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="flex-1 min-w-0">
                        <p className={`font-medium text-sm truncate ${
                          product.isOutOfStock ? 'text-gray-500' : 'text-black'
                        }`}>
                          {product.name}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          {hasDiscount ? (
                            <>
                              <span className="line-through text-gray-500 text-xs">
                                {currency}{product.price}
                              </span>
                              <span className={`font-semibold text-sm ${
                                product.isOutOfStock ? 'text-gray-500' : 'text-black'
                              }`}>
                                {currency}{sellingPrice}
                              </span>
                            </>
                          ) : (
                            <span className={`font-semibold text-sm ${
                              product.isOutOfStock ? 'text-gray-500' : 'text-black'
                            }`}>
                              {currency}{sellingPrice}
                            </span>
                          )}
                        </div>

                      </div>
                    </div>
                    
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm text-gray-600">Qty: {quantity}</p>
                      <div className="mt-1">
                        <span className={`font-semibold text-sm ${
                          product.isOutOfStock ? 'text-gray-500' : 'text-black'
                        }`}>
                          {currency}{productTotal.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  // Render details modal
  const renderDetailsModal = () => {
    if (!selectedItem) return null;

    const itemData = getItemDisplayData(selectedItem);
    const isProduct = selectedItem.type === 'product';

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-gray-300">
          <div className="p-6">
            <div className="flex justify-between items-start mb-6 border-b border-gray-300 pb-4">
              <h2 className="text-2xl font-bold text-black">{itemData.name}</h2>
              <button 
                onClick={handleCloseDetails}
                className="text-gray-500 hover:text-[#587a3b] text-2xl font-bold transition-colors"
              >
                ×
              </button>
            </div>

            {isProduct ? renderProductDetails(itemData) : renderDealDetails(itemData)}
          </div>
        </div>
      </div>
    );
  };

  // Render deal products in main cart view
  const renderDealProducts = (deal) => {
    const dealProducts = getDealProducts(deal);
    if (dealProducts.length === 0) return null;

    return (
      <div className="mt-4 border border-gray-200 bg-gray-50">
        <div className="p-3 border-b border-gray-200">
          <h4 className="font-semibold text-sm text-black">Includes {dealProducts.length} products:</h4>
        </div>
        <div className="max-h-48 overflow-y-auto">
          {dealProducts.map((product, index) => {
            if (!product) return null;
            
            const hasDiscount = product.discountprice > 0;
            const sellingPrice = hasDiscount ? product.discountprice : product.price;
            const quantity = product.quantity || 1;
            const productTotal = sellingPrice * quantity;

            return (
              <div key={index} className={`flex items-center justify-between p-3 border-b border-gray-200 last:border-b-0 ${
                product.isOutOfStock ? 'bg-red-50' : ''
              }`}>
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <img
                    src={product.image?.[0] || assets.placeholder_image}
                    alt={product.name}
                    className="w-10 h-10 object-cover flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className={`font-medium text-xs truncate ${
                      product.isOutOfStock ? 'text-gray-500' : 'text-black'
                    }`}>
                      {product.name}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      {hasDiscount ? (
                        <>
                          <span className="line-through text-gray-500 text-xs">
                            {currency}{product.price}
                          </span>
                          <span className={`font-semibold text-xs ${
                            product.isOutOfStock ? 'text-gray-500' : 'text-black'
                          }`}>
                            {currency}{sellingPrice}
                          </span>
                        </>
                      ) : (
                        <span className={`font-semibold text-xs ${
                          product.isOutOfStock ? 'text-gray-500' : 'text-black'
                        }`}>
                          {currency}{sellingPrice}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-xs">
                      {renderStockStatus(product.availableStock, product.quantity, product.isOutOfStock)}
                    </div>
                  </div>
                </div>
                
                <div className="text-right flex-shrink-0">
                  <p className="text-xs text-gray-600">Qty: {quantity}</p>
                  <div className="mt-1">
                    <span className={`font-semibold text-xs ${
                      product.isOutOfStock ? 'text-gray-500' : 'text-black'
                    }`}>
                      {currency}{productTotal.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full bg-white border-t border-gray-100">
      <SEO title="Shopping Cart | Natura Bliss" noindex />
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <div className="mb-6 md:mb-8 text-3xl text-center">
        <Title text1={'YOUR'} text2={'CART'} />
      </div>

      {/* Products Section */}
      {productCartData.length > 0 && (
        <div className="mb-8">
          <h3 className="prata-regular text-lg sm:text-xl mb-4 border-b border-[#E8EFE2] pb-3 text-[#17220E]">
            Products ({productCartData.length})
          </h3>
          <div className="space-y-4">
            {productCartData.map((item, index) => {
              const itemData = getItemDisplayData(item);

              return (
                <div
                  key={`product-${item.id}-${index}`}
                  className={`bg-white rounded-2xl border ${
                    itemData.isOutOfStock ? 'border-red-300 bg-red-50/40' : 'border-[#E8EFE2]'
                  } p-4 sm:p-5`}
                >
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative w-20 h-20 rounded-xl bg-[#F5F8F2] border border-[#E8EFE2] overflow-hidden flex-shrink-0">
                      <img
                        className="w-full h-full object-contain cursor-pointer hover:opacity-90 transition-opacity"
                        src={itemData.image}
                        alt={itemData.name}
                        onClick={() => handleViewDetails(item)}
                      />
                      {itemData.isOutOfStock && (
                        <div className="absolute top-0 left-0 bg-red-600 text-white text-[10px] px-1.5 py-0.5 font-bold">
                          OUT OF STOCK
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p 
                            className={`font-semibold text-base cursor-pointer hover:text-[#587a3b] transition-colors line-clamp-2 mb-2 ${
                              itemData.isOutOfStock ? 'text-gray-500' : 'text-black'
                            }`}
                            onClick={() => handleViewDetails(item)}
                          >
                            {itemData.name}
                          </p>
                          
                          <div className="flex items-center gap-3 mb-3">
                            {itemData.hasDiscount ? (
                              <div className="flex items-center gap-2">
                                <span className="line-through text-gray-500 text-sm">
                                  {currency}{itemData.originalPrice}
                                </span>
                                <span className={`font-bold text-lg ${
                                  itemData.isOutOfStock ? 'text-gray-500' : 'text-black'
                                }`}>
                                  {currency}{itemData.unitPrice}
                                </span>
                              </div>
                            ) : (
                              <span className={`font-bold text-lg ${
                                itemData.isOutOfStock ? 'text-gray-500' : 'text-black'
                              }`}>
                                {currency}{itemData.unitPrice}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="text-right">
                          <p className={`font-bold text-lg mb-2 ${
                            itemData.isOutOfStock ? 'text-gray-500' : 'text-black'
                          }`}>
                            {currency}{itemData.itemTotalPrice.toFixed(2)}
                          </p>
                          <button
                            onClick={() => handleRemoveItem(item.id, 'product')}
                            className="text-gray-500 hover:text-[#587a3b] transition-colors flex items-center gap-1 text-sm"
                          >
                            <FaTrash className="w-3 h-3" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-3 pt-3 border-t border-gray-200">
                        <div className="flex items-center gap-3">
                          <button 
                            onClick={() => handleViewDetails(item)}
                            className="text-gray-800 hover:text-[#587a3b] transition-colors flex items-center gap-2 font-medium"
                          >
                            <FaInfoCircle className="w-4 h-4" />
                            <span className="text-sm">View Details</span>
                          </button>
                        </div>
                        
                        <div className="flex items-center gap-4">
                          <span className={`text-sm font-medium ${
                            itemData.isOutOfStock ? 'text-gray-500' : 'text-gray-600'
                          }`}>
                            Quantity:
                          </span>
                          <QuantityControls item={item} itemType="product" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Deals Section */}
      {dealCartData.length > 0 && (
        <div>
          <h3 className="prata-regular text-lg sm:text-xl mb-4 border-b border-[#E8EFE2] pb-3 text-[#17220E]">
            Deals ({dealCartData.length})
          </h3>
          <div className="space-y-4">
            {dealCartData.map((item, index) => {
              const itemData = getItemDisplayData(item);
              const deal = item.data;
              const isExpanded = expandedDeals[item.id];
              const dealProducts = getDealProducts(deal);

              return (
                <div
                  key={`deal-${item.id}-${index}`}
                  className={`bg-white rounded-2xl border overflow-hidden ${
                    itemData.isOutOfStock ? 'border-red-300 bg-red-50/40' : 'border-[#E8EFE2]'
                  }`}
                >
                  <div className="p-4 sm:p-5">
                    <div className="flex flex-col sm:flex-row gap-4">
                      <div className="relative w-20 h-20 rounded-xl bg-[#F5F8F2] border border-[#E8EFE2] overflow-hidden flex-shrink-0">
                        <img
                          className="w-full h-full object-contain cursor-pointer hover:opacity-90 transition-opacity"
                          src={itemData.image}
                          alt={itemData.name}
                          onClick={() => handleViewDetails(item)}
                        />
                        {itemData.isOutOfStock && (
                          <div className="absolute top-0 left-0 bg-red-600 text-white text-[10px] px-1.5 py-0.5 font-bold">
                            OUT OF STOCK
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              <p 
                                className={`font-semibold text-base cursor-pointer hover:text-[#587a3b] transition-colors line-clamp-2 ${
                                  itemData.isOutOfStock ? 'text-gray-500' : 'text-black'
                                }`}
                                onClick={() => handleViewDetails(item)}
                              >
                                {itemData.name}
                              </p>
                              <span className={`text-xs px-2 py-1 font-medium flex-shrink-0 rounded ${
                                itemData.isOutOfStock ? 'bg-gray-500 text-white' : 'bg-[#587a3b] text-white'
                              }`}>
                                DEAL
                              </span>
                            </div>
                            
                            {itemData.description && (
                              <p className={`text-sm line-clamp-2 mb-2 ${
                                itemData.isOutOfStock ? 'text-gray-500' : 'text-gray-600'
                              }`}>
                                {itemData.description}
                              </p>
                            )}
                            
                            <div className="flex items-center gap-3 mb-3">
                              {deal.dealTotal && deal.dealTotal > deal.dealFinalPrice ? (
                                <div className="flex items-center gap-2">
                                  <span className="line-through text-gray-500 text-sm">
                                    {currency}{deal.dealTotal.toFixed(2)}
                                  </span>
                                  <span className={`font-bold text-lg ${
                                    itemData.isOutOfStock ? 'text-gray-500' : 'text-black'
                                  }`}>
                                    {currency}{itemData.unitPrice.toFixed(2)}
                                  </span>
                                </div>
                              ) : (
                                <span className={`font-bold text-lg ${
                                  itemData.isOutOfStock ? 'text-gray-500' : 'text-black'
                                }`}>
                                  {currency}{itemData.unitPrice.toFixed(2)}
                                </span>
                              )}
                            </div>

                            <div className="mb-3">
                              {renderStockStatus(itemData.availableStock, item.quantity, itemData.isOutOfStock)}
                            </div>
                          </div>

                          <div className="text-right">
                            <p className={`font-bold text-lg mb-2 ${
                              itemData.isOutOfStock ? 'text-gray-500' : 'text-black'
                            }`}>
                              {currency}{itemData.itemTotalPrice.toFixed(2)}
                            </p>
                            <button
                              onClick={() => handleRemoveItem(item.id, 'deal')}
                              className="text-gray-500 hover:text-[#587a3b] transition-colors flex items-center gap-1 text-sm"
                            >
                              <FaTrash className="w-3 h-3" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-3 pt-3 border-t border-gray-200">
                          <div className="flex items-center gap-3">
                            <button 
                              onClick={() => handleViewDetails(item)}
                              className="text-gray-800 hover:text-[#587a3b] transition-colors flex items-center gap-2 font-medium"
                            >
                              <FaInfoCircle className="w-4 h-4" />
                              <span className="text-sm">View Deal Details</span>
                            </button>
                          </div>
                          
                          <div className="flex items-center gap-4">
                            <span className={`text-sm font-medium ${
                              itemData.isOutOfStock ? 'text-gray-500' : 'text-gray-600'
                            }`}>
                              Quantity:
                            </span>
                            <QuantityControls item={item} itemType="deal" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {dealProducts.length > 0 && (
                    <div className="border-t border-gray-200">
                      <button
                        onClick={() => toggleDealExpansion(item.id)}
                        className="w-full p-3 text-left bg-gray-50 hover:bg-gray-100 transition-colors flex items-center justify-between"
                      >
                        <span className="font-medium text-sm text-black">
                          View {dealProducts.length} included products
                        </span>
                        {isExpanded ? (
                          <FaChevronUp className="w-4 h-4 text-gray-600" />
                        ) : (
                          <FaChevronDown className="w-4 h-4 text-gray-600" />
                        )}
                      </button>
                      
                      {isExpanded && renderDealProducts(deal)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Cart Total and Checkout */}
      {(productCartData.length > 0 || dealCartData.length > 0) && (
        <div className="my-10 md:my-14">
          <div className="w-full md:w-[460px] ml-auto rounded-2xl border border-[#E8EFE2] bg-[#F5F8F2]/60 p-6">
            <CartTotal />
            <div className="w-full text-center md:text-end mt-6 pt-4 border-t border-[#E8EFE2]">
              <button
                onClick={handleProceedToCheckout}
                disabled={hasOutOfStockItems}
                className={`px-8 py-4 font-semibold transition-colors w-full md:w-auto text-sm uppercase tracking-wider rounded-xl shadow-sm ${
                  hasOutOfStockItems
                    ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                    : 'bg-[#587a3b] text-white hover:bg-[#486530] active:bg-[#3b5327] cursor-pointer'
                }`}
              >
               PROCEED TO CHECKOUT
              </button>
              {hasOutOfStockItems && (
                <p className="text-red-600 text-sm mt-2">
                  Please remove out-of-stock items before checkout
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Product/Deal Details Modal */}
      {showDetailsModal && renderDetailsModal()}
      </div>
    </div>
  );
};

export default Cart;