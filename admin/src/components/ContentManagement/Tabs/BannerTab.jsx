// Banner.jsx - Updated for linked desktop/mobile banners
import React, { useState, useEffect, useRef } from "react";
import axios from 'axios';
import PromoProductPicker from './PromoProductPicker';

// API service configuration
const API_BASE_URL = `${import.meta.env.VITE_BACKEND_URL}`;

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Toast Component
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    warning: 'bg-yellow-500',
    info: 'bg-blue-500'
  }[type];

  return (
    <div className={`fixed top-4 right-4 ${bgColor} text-white px-4 py-3 shadow-lg z-50 flex items-center gap-3 max-w-md`}>
      <span className="flex-1">{message}</span>
      <button onClick={onClose} className="text-white hover:text-gray-200">
        ✕
      </button>
    </div>
  );
};

// Delete Confirmation Modal
const DeleteConfirmationModal = ({ isOpen, onClose, onConfirm, banner }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-xl">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-red-100 p-3">
              <span className="text-red-600 text-xl">⚠️</span>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Delete Banner</h3>
              <p className="text-gray-600">This will delete both desktop and mobile images.</p>
            </div>
          </div>
          
          {banner && (
            <div className="bg-gray-50 p-4 mb-4 grid grid-cols-2 gap-3">
              <div>
                <p className="text-sm font-medium mb-1">Desktop:</p>
                <img 
                  src={banner.desktopImageUrl} 
                  alt="Desktop preview" 
                  className="h-20 w-full object-contain border"
                />
              </div>
              <div>
                <p className="text-sm font-medium mb-1">Mobile:</p>
                <img 
                  src={banner.mobileImageUrl} 
                  alt="Mobile preview" 
                  className="h-20 w-full object-contain border"
                />
              </div>
            </div>
          )}

          <p className="text-gray-700 mb-6">
            Are you sure you want to delete this banner?
          </p>

          <div className="flex gap-3 justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="px-4 py-2 bg-red-600 text-white hover:bg-red-700 transition-colors"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Banner Manager Component
export const BannerManager = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [toast, setToast] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, banner: null, index: null });

  // Hero and category banners are separate lists with separate ordering: a hero banner's position
  // in the top carousel has nothing to do with a category banner's position down the page.
  const [activeTab, setActiveTab] = useState('hero');

  const placementOf = (b) => (b?.placement === 'promo' ? 'promo' : 'hero');

  // Each entry keeps the banner's index in the full `banners` array (BannerCard mutates by that
  // index) alongside its position within its own tab (what the user sees and what `order` stores).
  const groupOf = (placement) =>
    banners
      .map((banner, index) => ({ banner, index }))
      .filter(({ banner }) => placementOf(banner) === placement);

  const visibleGroup = groupOf(activeTab);
  const heroCount = groupOf('hero').length;
  const promoCount = groupOf('promo').length;
  const previewUrlsRef = useRef([]);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
  };

  // Load banners from backend
  const loadBanners = async () => {
    try {
      setLoading(true);
      
      const response = await api.get('/api/banners');
      
      if (response.data.success) {
        const sortedBanners = response.data.data.sort((a, b) => a.order - b.order);
        const bannersWithPreviews = sortedBanners.map(banner => ({
          ...banner,
          desktopPreview: banner.desktopImageUrl,
          mobilePreview: banner.mobileImageUrl,
          desktopFile: null,
          mobileFile: null,
          isEditing: false
        }));
        setBanners(bannersWithPreviews);
        showToast('Banners loaded successfully', 'success');
      }
    } catch (error) {
      showToast('Failed to load banners', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Save individual banner
  const handleSaveBanner = async (bannerData) => {
    try {
      const formData = new FormData();
      
      // Append all fields to formData
      formData.append('title', bannerData.title || '');
      formData.append('linkUrl', bannerData.linkUrl || '');
      formData.append('openInNewTab', bannerData.openInNewTab || false);
      formData.append('isActive', bannerData.isActive !== false);
      formData.append('order', bannerData.order || 0);

      // Placement and promo fields. A hero banner sends empty promo values so switching a banner
      // from promo back to hero actually clears them.
      const placement = bannerData.placement === 'promo' ? 'promo' : 'hero';
      formData.append('placement', placement);
      formData.append('badge', placement === 'promo' ? (bannerData.badge || '') : '');
      formData.append('subtitle', placement === 'promo' ? (bannerData.subtitle || '') : '');
      formData.append('headingPrimary', placement === 'promo' ? (bannerData.headingPrimary || '') : '');
      formData.append('headingSecondary', placement === 'promo' ? (bannerData.headingSecondary || '') : '');
      formData.append('ctaText', placement === 'promo' ? (bannerData.ctaText || '') : '');
      // Sent as JSON so an empty selection is unambiguous; the backend caps it at 4.
      const productIds = placement === 'promo'
        ? (bannerData.products || []).map(p => (typeof p === 'string' ? p : p?._id)).filter(Boolean)
        : [];
      formData.append('products', JSON.stringify(productIds));

      // Append image files if they exist
      if (bannerData.desktopFile) {
        formData.append('desktopImage', bannerData.desktopFile);
      }
      if (bannerData.mobileFile) {
        formData.append('mobileImage', bannerData.mobileFile);
      }

      let response;
      if (bannerData._id) {
        response = await api.put(`/api/banners/${bannerData._id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        response = await api.post('/api/banners', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }
      
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to save banner');
    }
  };

  // Delete banner
  const handleDeleteBanner = async (bannerId, index) => {
    try {
      if (bannerId) {
        await api.delete(`/api/banners/${bannerId}`);
      }
      
      const updatedBanners = banners.filter((_, i) => i !== index);
      setBanners(updatedBanners);
      showToast('Banner deleted successfully', 'success');
    } catch (error) {
      throw new Error('Failed to delete banner');
    }
  };

  // Add new banner
  const handleAddBanner = (placement = activeTab) => {
    // Order is counted within the placement, so a new banner goes to the end of its own list.
    const siblings = banners.filter(b => placementOf(b) === placement);
    const newOrder = siblings.length;

    const newBanner = {
      title: '',
      linkUrl: '',
      openInNewTab: false,
      desktopFile: null,
      mobileFile: null,
      desktopPreview: '',
      mobilePreview: '',
      isActive: true,
      order: newOrder,
      placement,
      badge: '',
      subtitle: '',
      headingPrimary: '',
      headingSecondary: '',
      ctaText: 'Shop Collection',
      products: [],
      isEditing: true
    };

    setBanners([...banners, newBanner]);
    setActiveTab(placement);   // so a banner added from the other tab is visible straight away
    showToast(
      `New ${placement === 'promo' ? 'category banner' : 'hero banner'} added - upload both desktop and mobile images`,
      'info'
    );
  };

  // Save all banners
  const handleSaveAll = async () => {
    try {
      setSaving(true);
      
      // Save each banner
      for (let i = 0; i < banners.length; i++) {
        const banner = banners[i];
        await handleSaveBanner(banner);
      }
      
      // Reload banners
      await loadBanners();
      showToast('All banners saved successfully', 'success');
      
    } catch (error) {
      showToast('Failed to save banners', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Delete modal handlers
  const openDeleteModal = (index) => {
    setDeleteModal({
      isOpen: true,
      banner: banners[index],
      index: index
    });
  };

  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, banner: null, index: null });
  };

  const confirmDeleteBanner = async () => {
    const { index } = deleteModal;
    
    try {
      await handleDeleteBanner(deleteModal.banner._id, index);
      closeDeleteModal();
    } catch (error) {
      showToast('Error deleting banner', 'error');
      closeDeleteModal();
    }
  };

  // Toggle edit mode
  const toggleEditMode = (index) => {
    const updated = [...banners];
    updated[index].isEditing = !updated[index].isEditing;
    setBanners(updated);
  };

  /**
   * Reorder within one placement only. Moving a category banner must not disturb hero banner
   * positions, so the swap happens between neighbours in the same group and `order` is then
   * renumbered from 0 within each group independently.
   */
  const moveBannerBy = (index, delta) => {
    const placement = placementOf(banners[index]);
    const group = banners
      .map((banner, i) => ({ banner, i }))
      .filter(({ banner }) => placementOf(banner) === placement);

    const pos = group.findIndex((g) => g.i === index);
    const target = pos + delta;
    if (pos === -1 || target < 0 || target >= group.length) return;

    const updated = [...banners];
    const a = group[pos].i;
    const b = group[target].i;
    [updated[a], updated[b]] = [updated[b], updated[a]];

    // Renumber each placement from 0, so the two lists keep independent ordering.
    for (const p of ['hero', 'promo']) {
      updated.filter((x) => placementOf(x) === p).forEach((x, i) => { x.order = i; });
    }

    setBanners(updated);
    showToast('Banner order updated', 'info');
  };

  const moveBannerUp = (index) => moveBannerBy(index, -1);
  const moveBannerDown = (index) => moveBannerBy(index, 1);

  // Load banners on component mount
  useEffect(() => {
    loadBanners();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg text-gray-600">
          Loading banners...
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={closeDeleteModal}
        onConfirm={confirmDeleteBanner}
        banner={deleteModal.banner}
      />

      {/* Header */}
      <div className="mb-5">
        <h2 className="prata-regular text-2xl text-[#17220E]">Banner Management</h2>
        <p className="text-gray-500 mt-1 text-xs sm:text-sm">
          {activeTab === 'hero'
            ? 'Sliding banners at the very top of the homepage. Image and link only.'
            : 'Sections further down the homepage: big image, heading, button and up to 4 products.'}
          <span className="text-xs text-gray-400 ml-2">
            (Each banner needs both a desktop &amp; a mobile image)
          </span>
        </p>
      </div>

      {/* Tabs: hero and category banners are managed as separate lists */}
      <div className="flex gap-1 mb-6 border-b border-[#E8EFE2]">
        {[
          { id: 'hero', label: 'Hero Slider', count: heroCount },
          { id: 'promo', label: 'Category Banners', count: promoCount },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer border-b-2 -mb-px ${
              activeTab === tab.id
                ? 'border-[#587a3b] text-[#3b5327]'
                : 'border-transparent text-gray-500 hover:text-[#3b5327]'
            }`}
          >
            {tab.label}
            <span
              className={`ml-2 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                activeTab === tab.id ? 'bg-[#587a3b] text-white' : 'bg-[#E8EFE2] text-[#3b5327]'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3 mb-6">
        <button
          onClick={() => handleAddBanner(activeTab)}
          className="bg-[#587a3b] text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold hover:bg-[#486530] transition-colors flex items-center gap-2 cursor-pointer"
        >
          {activeTab === 'hero' ? '+ Add Hero Banner' : '+ Add Category Banner'}
        </button>
        <button
          onClick={handleSaveAll}
          disabled={saving}
          className="bg-[#17220E] text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold hover:bg-[#2a3c1a] disabled:opacity-50 transition-colors flex items-center gap-2 cursor-pointer"
        >
          {saving ? 'Saving...' : 'Save All Banners'}
        </button>
      </div>

      {/* Banner List */}
      <div className="space-y-6">
        {visibleGroup.length === 0 ? (
          <div className="text-center py-12 rounded-2xl border-2 border-dashed border-[#E8EFE2] bg-[#F5F8F2]/50">
            <p className="text-gray-600 text-lg">
              No {activeTab === 'hero' ? 'hero banners' : 'category banners'} yet
            </p>
            <p className="text-gray-400 text-sm mt-1">
              {activeTab === 'hero'
                ? 'Hero banners slide at the top of the homepage.'
                : 'Category banners show a big image, a heading and up to 4 products.'}
            </p>
            <button
              onClick={() => handleAddBanner(activeTab)}
              className="mt-4 bg-[#587a3b] text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#486530] transition-colors cursor-pointer"
            >
              {activeTab === 'hero' ? 'Create a Hero Banner' : 'Create a Category Banner'}
            </button>
          </div>
        ) : (
          // groupIndex is the position within this tab; index is the slot in the full array.
          visibleGroup.map(({ banner, index }, groupIndex) => (
            <BannerCard
              key={banner._id || `banner-${index}`}
              banner={banner}
              index={index}
              groupIndex={groupIndex}
              groupCount={visibleGroup.length}
              banners={banners}
              setBanners={setBanners}
              previewUrlsRef={previewUrlsRef}
              setSelectedImage={setSelectedImage}
              onRemove={() => openDeleteModal(index)}
              onSave={handleSaveBanner}
              onReload={loadBanners}
              onToggleEdit={() => toggleEditMode(index)}
              onMoveUp={() => moveBannerUp(index)}
              onMoveDown={() => moveBannerDown(index)}
              showToast={showToast}
            />
          ))
        )}
      </div>

      {/* Image Modal */}
      {selectedImage && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="relative max-w-full max-h-full">
            <img
              src={selectedImage}
              alt="Preview"
              className="max-w-full max-h-full object-contain"
            />
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 bg-white text-gray-800 p-2 hover:bg-gray-200 transition-colors"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Banner Card Component
const BannerCard = ({
  banner,
  index,        // slot in the full banners array
  groupIndex,   // position within its own tab (hero or category)
  groupCount,
  banners,
  setBanners, 
  previewUrlsRef, 
  setSelectedImage, 
  onRemove,
  onSave,
  onReload,
  onToggleEdit,
  onMoveUp,
  onMoveDown,
  showToast
}) => {
  const [isActive, setIsActive] = useState(banner.isActive !== false);
  const [saving, setSaving] = useState(false);
  const [linkUrl, setLinkUrl] = useState(banner.linkUrl || '');
  const [openInNewTab, setOpenInNewTab] = useState(banner.openInNewTab || false);
  const [title, setTitle] = useState(banner.title || '');

  // Placement + promo fields. Banners saved before placement existed come back without it and
  // are treated as hero, which is what they already were.
  const [placement, setPlacement] = useState(banner.placement === 'promo' ? 'promo' : 'hero');
  const [badge, setBadge] = useState(banner.badge || '');
  const [subtitle, setSubtitle] = useState(banner.subtitle || '');
  const [headingPrimary, setHeadingPrimary] = useState(banner.headingPrimary || '');
  const [headingSecondary, setHeadingSecondary] = useState(banner.headingSecondary || '');
  const [ctaText, setCtaText] = useState(banner.ctaText || 'Shop Collection');
  // The API returns populated product objects; the picker and the save payload work with ids.
  const [productIds, setProductIds] = useState(
    (banner.products || []).map(p => (typeof p === 'string' ? p : p?._id)).filter(Boolean).map(String)
  );
  const isPromo = placement === 'promo';

  const handleImageChange = (type, file) => {
    if (!file) return;

    const updated = [...banners];

    // Remove old preview if exists
    const old = updated[index]?.[`${type}Preview`];
    if (old && old.startsWith('blob:')) {
      URL.revokeObjectURL(old);
      previewUrlsRef.current = previewUrlsRef.current.filter(u => u !== old);
    }

    // Create new preview
    const preview = URL.createObjectURL(file);
    previewUrlsRef.current.push(preview);

    updated[index] = {
      ...updated[index],
      [`${type}File`]: file,
      [`${type}Preview`]: preview,
    };

    setBanners(updated);
  };

  const removeImage = (type) => {
    const updated = [...banners];
    const old = updated[index]?.[`${type}Preview`];
    if (old && old.startsWith('blob:')) {
      URL.revokeObjectURL(old);
      previewUrlsRef.current = previewUrlsRef.current.filter(u => u !== old);
    }

    updated[index] = {
      ...updated[index],
      [`${type}File`]: null,
      [`${type}Preview`]: "",
    };

    setBanners(updated);
  };

  const handleActiveToggle = (checked) => {
    setIsActive(checked);
    const updated = [...banners];
    updated[index].isActive = checked;
    setBanners(updated);
  };

  const handleSaveSingle = async () => {
    try {
      setSaving(true);
      
      const bannerData = {
        ...banners[index],
        title: title,
        linkUrl: linkUrl,
        openInNewTab: openInNewTab,
        isActive: isActive,
        order: groupIndex,
        placement,
        badge,
        subtitle,
        headingPrimary,
        headingSecondary,
        ctaText,
        products: productIds
      };
      
      const result = await onSave(bannerData);
      
      if (result && result.data) {
        // Update local state
        const updated = [...banners];
        updated[index] = {
          ...result.data,
          desktopPreview: result.data.desktopImageUrl,
          mobilePreview: result.data.mobileImageUrl,
          desktopFile: null,
          mobileFile: null,
          isEditing: false
        };
        setBanners(updated);
        
        showToast('Banner saved successfully', 'success');
        
        // Reload all banners
        if (onReload) {
          setTimeout(onReload, 1000);
        }
      }
    } catch (error) {
      showToast('Error saving banner: ' + error.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const hasBothImages = () => {
    const hasDesktop = banner.desktopPreview || banner.desktopImageUrl;
    const hasMobile = banner.mobilePreview || banner.mobileImageUrl;
    return hasDesktop && hasMobile;
  };

  return (
    <div className="rounded-2xl border border-[#E8EFE2] bg-white shadow-xs overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-[#E8EFE2] bg-[#F5F8F2]/50">
        <div className="flex items-center gap-3">
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              isPromo ? 'bg-[#587a3b] text-white' : 'bg-[#E8EFE2] text-[#3b5327]'
            }`}
          >
            {isPromo ? `Promo · ${productIds.length}/4 products` : 'Hero'}
          </span>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-500">Order: {groupIndex + 1}</span>
            <div className="flex flex-col gap-1">
              <button
                onClick={onMoveUp}
                disabled={groupIndex === 0}
                className="bg-gray-200 text-gray-700 p-1 hover:bg-gray-300 disabled:opacity-30 text-xs"
              >
                ↑
              </button>
              <button
                onClick={onMoveDown}
                disabled={groupIndex === groupCount - 1}
                className="bg-gray-200 text-gray-700 p-1 hover:bg-gray-300 disabled:opacity-30 text-xs"
              >
                ↓
              </button>
            </div>
          </div>
          
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => handleActiveToggle(e.target.checked)}
              className="border-gray-300"
            />
            <span className="text-sm text-gray-600">Active</span>
          </label>
          
          <span className={`px-2 py-1 text-xs ${isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
            {isActive ? 'Active' : 'Inactive'}
          </span>

          {!hasBothImages() && banner.isEditing && (
            <span className="px-2 py-1 text-xs bg-red-100 text-red-800">
              Need both images
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={banner.isEditing ? handleSaveSingle : onToggleEdit}
            disabled={saving || (banner.isEditing && !hasBothImages() && !banner._id)}
            className={`flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${banner.isEditing ? 'bg-[#587a3b] text-white hover:bg-[#486530] disabled:opacity-50' : 'bg-white border border-[#E8EFE2] text-[#3b5327] hover:border-[#587a3b]'}`}
          >
            {saving ? 'Saving...' : banner.isEditing ? 'Save' : 'Edit'}
          </button>
          <button
            onClick={onRemove}
            className="bg-red-600 text-white px-3.5 py-2 rounded-xl text-xs font-semibold hover:bg-red-700 transition-colors cursor-pointer"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {banner.isEditing ? (
          /* Edit Mode */
          <div className="space-y-6">
            {/* Placement */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Placement
              </label>
              <select
                className="w-full p-2.5 rounded-xl border border-[#E8EFE2] focus:outline-none focus:border-[#587a3b] text-sm bg-white"
                value={placement}
                onChange={(e) => setPlacement(e.target.value)}
              >
                <option value="hero">Hero — top carousel (image and link only)</option>
                <option value="promo">Promo — section lower down, with text and up to 4 products</option>
              </select>
              <p className="mt-1 text-xs text-gray-500">
                {isPromo
                  ? 'Shows below the product sections on the homepage, with a heading, description, button and the products you choose below.'
                  : 'Shows in the sliding banner at the top of the homepage.'}
              </p>
            </div>

            {/* Title (Optional) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {isPromo ? 'Headline *' : 'Banner Title (Optional)'}
              </label>
              <input
                type="text"
                placeholder={isPromo ? 'e.g., Glow Naturally, Every Day.' : 'e.g., Summer Sale'}
                className="w-full p-2.5 rounded-xl border border-[#E8EFE2] focus:outline-none focus:border-[#587a3b] text-sm"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              {isPromo && (
                <p className="mt-1 text-xs text-gray-500">
                  The large heading shown on top of the banner image.
                </p>
              )}
            </div>

            {/* Promo-only copy and product picker */}
            {isPromo && (
              <div className="space-y-4 p-4 rounded-2xl border border-[#E8EFE2] bg-[#F5F8F2]/40">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#587a3b]">
                  Promo section content
                </p>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Badge (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Skincare Ritual"
                    maxLength={60}
                    className="w-full p-2.5 rounded-xl border border-[#E8EFE2] focus:outline-none focus:border-[#587a3b] text-sm"
                    value={badge}
                    onChange={(e) => setBadge(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="One or two lines describing the promotion."
                    maxLength={300}
                    className="w-full p-2.5 rounded-xl border border-[#E8EFE2] focus:outline-none focus:border-[#587a3b] text-sm"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Products Heading 1
                    </label>
                    <input
                      type="text"
                      placeholder="SKINCARE"
                      maxLength={40}
                      className="w-full p-2.5 rounded-xl border border-[#E8EFE2] focus:outline-none focus:border-[#587a3b] text-sm"
                      value={headingPrimary}
                      onChange={(e) => setHeadingPrimary(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Products Heading 2
                    </label>
                    <input
                      type="text"
                      placeholder="ESSENTIALS"
                      maxLength={40}
                      className="w-full p-2.5 rounded-xl border border-[#E8EFE2] focus:outline-none focus:border-[#587a3b] text-sm"
                      value={headingSecondary}
                      onChange={(e) => setHeadingSecondary(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Button Text
                    </label>
                    <input
                      type="text"
                      placeholder="Shop Skincare"
                      maxLength={40}
                      className="w-full p-2.5 rounded-xl border border-[#E8EFE2] focus:outline-none focus:border-[#587a3b] text-sm"
                      value={ctaText}
                      onChange={(e) => setCtaText(e.target.value)}
                    />
                  </div>
                </div>

                <PromoProductPicker value={productIds} onChange={setProductIds} />
              </div>
            )}

            {/* Image Upload Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Desktop Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Desktop Image * <span className="text-xs text-gray-500">(1920x600px recommended)</span>
                </label>
                <div className="space-y-3">
                  <div className="flex-1">
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 cursor-pointer hover:border-blue-400 bg-gray-50">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <span className="text-3xl text-gray-400 mb-2">🖥️</span>
                        <p className="text-sm text-gray-500">Desktop Image</p>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageChange('desktop', file);
                        }}
                      />
                    </label>
                  </div>

                  {(banner.desktopPreview || banner.desktopImageUrl) && (
                    <div className="relative">
                      <img
                        src={banner.desktopPreview || banner.desktopImageUrl}
                        alt="Desktop preview"
                        className="h-32 w-full object-contain border cursor-pointer"
                        onClick={() => setSelectedImage(banner.desktopPreview || banner.desktopImageUrl)}
                      />
                      <button
                        onClick={() => removeImage('desktop')}
                        className="absolute -top-2 -right-2 bg-red-600 text-white p-1 text-xs hover:bg-red-700"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Mobile Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mobile Image * <span className="text-xs text-gray-500">(600x800px recommended)</span>
                </label>
                <div className="space-y-3">
                  <div className="flex-1">
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 cursor-pointer hover:border-blue-400 bg-gray-50">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <span className="text-3xl text-gray-400 mb-2">📱</span>
                        <p className="text-sm text-gray-500">Mobile Image</p>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageChange('mobile', file);
                        }}
                      />
                    </label>
                  </div>

                  {(banner.mobilePreview || banner.mobileImageUrl) && (
                    <div className="relative">
                      <img
                        src={banner.mobilePreview || banner.mobileImageUrl}
                        alt="Mobile preview"
                        className="h-32 w-full object-contain border cursor-pointer"
                        onClick={() => setSelectedImage(banner.mobilePreview || banner.mobileImageUrl)}
                      />
                      <button
                        onClick={() => removeImage('mobile')}
                        className="absolute -top-2 -right-2 bg-red-600 text-white p-1 text-xs hover:bg-red-700"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Link Settings */}
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Link URL (Optional)
                </label>
                <input
                  type="text"
                  placeholder="/shop or https://example.com"
                  className="w-full p-2 border border-gray-300"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                />
              </div>
              
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={openInNewTab}
                  onChange={(e) => setOpenInNewTab(e.target.checked)}
                  className="border-gray-300"
                />
                <span className="text-sm text-gray-600">Open link in new tab</span>
              </label>
            </div>
          </div>
        ) : (
          /* View Mode */
          <div className="space-y-4">
            {/* Title */}
            {title && (
              <div>
                <span className="font-medium">Title:</span>
                <span className="ml-2">{title}</span>
              </div>
            )}

            {/* Banner Preview */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-2">Desktop Version:</p>
                <div className="border border-gray-300">
                  {banner.desktopImageUrl ? (
                    <img
                      src={banner.desktopImageUrl}
                      alt="Desktop banner"
                      className="w-full h-48 object-contain cursor-pointer"
                      onClick={() => setSelectedImage(banner.desktopImageUrl)}
                    />
                  ) : (
                    <div className="w-full h-48 bg-gray-100 flex items-center justify-center">
                      <span className="text-gray-400">No desktop image</span>
                    </div>
                  )}
                </div>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-600 mb-2">Mobile Version:</p>
                <div className="border border-gray-300">
                  {banner.mobileImageUrl ? (
                    <img
                      src={banner.mobileImageUrl}
                      alt="Mobile banner"
                      className="w-full h-48 object-contain cursor-pointer"
                      onClick={() => setSelectedImage(banner.mobileImageUrl)}
                    />
                  ) : (
                    <div className="w-full h-48 bg-gray-100 flex items-center justify-center">
                      <span className="text-gray-400">No mobile image</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Banner Details */}
            <div className="space-y-2 text-sm">
              {linkUrl && (
                <div>
                  <span className="font-medium">Link:</span>
                  <a 
                    href={linkUrl} 
                    target={openInNewTab ? "_blank" : "_self"}
                    rel="noopener noreferrer"
                    className="ml-2 text-blue-600 hover:underline"
                  >
                    {linkUrl}
                    {openInNewTab && ' (new tab)'}
                  </a>
                </div>
              )}
              
              <div>
                <span className="font-medium">Status:</span>
                <span className={`ml-2 px-2 py-1 text-xs ${isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                  {isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Frontend Banner Display Component
export const BannerDisplay = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const loadBanners = async () => {
      try {
        setLoading(true);
        const response = await api.get('/api/banners/active');
        if (response.data.success) {
          const sortedBanners = response.data.data.sort((a, b) => a.order - b.order);
          setBanners(sortedBanners);
        }
      } catch (error) {
        console.error('Error loading banners:', error);
      } finally {
        setLoading(false);
      }
    };

    loadBanners();
  }, []);

  // Auto-rotate banners if multiple
  useEffect(() => {
    if (banners.length > 1) {
      const timer = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % banners.length);
      }, 5000);
      return () => clearInterval(timer);
    }
  }, [banners.length]);

  if (loading) {
    return (
      <div className="w-full bg-gray-200 animate-pulse" style={{ height: '400px' }}></div>
    );
  }

  if (banners.length === 0) {
    return null; // Don't show anything if no banners
  }

  const currentBanner = banners[currentIndex];

  // Check if on mobile or desktop
  const isMobile = window.innerWidth < 768;
  const imageUrl = isMobile ? currentBanner.mobileImageUrl : currentBanner.desktopImageUrl;

  return (
    <div className="relative w-full overflow-hidden">
      {/* Banner Image */}
      {currentBanner.linkUrl ? (
        <a 
          href={currentBanner.linkUrl}
          target={currentBanner.openInNewTab ? "_blank" : "_self"}
          rel="noopener noreferrer"
          className="block"
        >
          <img
            src={imageUrl}
            alt="Banner"
            className="w-full h-auto object-cover"
            style={{ maxHeight: '600px' }}
          />
        </a>
      ) : (
        <img
          src={imageUrl}
          alt="Banner"
          className="w-full h-auto object-cover"
          style={{ maxHeight: '600px' }}
        />
      )}

      {/* Navigation Dots for multiple banners */}
      {banners.length > 1 && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentIndex ? 'bg-white scale-110' : 'bg-white bg-opacity-50'
              }`}
              aria-label={`Go to banner ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default BannerCard;