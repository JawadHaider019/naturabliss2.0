import React, { useState, useRef, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFolder,
  faComment,
  faBookOpen,
  faReply,
  faCog,
  faImages,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";

// Import tab components
import CategoriesTab from "./Tabs/CategoriesTab.jsx";
import TestimonialsTab from "./Tabs/TestimonialsTab.jsx";
import BlogsTab from "./Tabs/BlogsTab.jsx";
import CommentsTab from "./Tabs/CommentsTab.jsx";
import OtherTab from "./Tabs/OtherTab.jsx";
import { BannerManager } from "./Tabs/BannerTab.jsx";
import TeamsTab from "./Tabs/TeamsTab.jsx"; 

const ContentManagement = () => {
  const [activeTab, setActiveTab] = useState("categories");

  // All data states (initially empty)
  const [categories, setCategories] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [comments, setComments] = useState([]);
  const [teams, setTeams] = useState([]); // New state for teams

  const [deliverySettings, setDeliverySettings] = useState({
    mode: "fixed",
    fixedCharge: 0,
    apiUrl: "",
    freeDeliveryAbove: 0,
  });

  const [selectedImage, setSelectedImage] = useState(null);
  const previewUrlsRef = useRef([]);

  // Cleanup preview URLs
  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
      previewUrlsRef.current = [];
    };
  }, []);


  // Render tab content
  const renderTabContent = () => {
    switch (activeTab) {
      case "categories":
        return (
          <CategoriesTab categories={categories} setCategories={setCategories} />
        );
      case "blogs":
        return (
          <BlogsTab
            blogs={blogs}
            setBlogs={setBlogs}
            categories={categories}
          />
        );
      case "banner":
        return <BannerManager />;
      case "testimonials":
        return (
          <TestimonialsTab
            testimonials={testimonials}
            setTestimonials={setTestimonials}
          />
        );
      case "comments":
        return (
          <CommentsTab comments={comments} setComments={setComments} />
        );
      case "teams": // New case for teams
        return (
          <TeamsTab teams={teams} setTeams={setTeams} />
        );
      case "other":
        return (
          <OtherTab
            deliverySettings={deliverySettings}
            setDeliverySettings={setDeliverySettings}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-xs border border-[#E8EFE2]">
      <div className="mb-5">
        <h2 className="prata-regular text-2xl text-[#17220E]">
          Content Management
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          Manage categories, blog articles, hero banners, testimonials, and store sections
        </p>
      </div>

      {/* Tabs */}
      <div className="relative">
        <div className="flex overflow-x-auto border-b border-[#E8EFE2] mb-6 pb-3 gap-2">
          {
            [
              { id: "categories", name: "Categories", icon: faFolder },
              { id: "blogs", name: "Blogs", icon: faBookOpen },
              { id: "banner", name: "Banner", icon: faImages },
              { id: "testimonials", name: "Testimonials", icon: faComment },
              { id: "comments", name: "Comments", icon: faReply },
              { id: "teams", name: "Teams", icon: faUsers },
              { id: "other", name: "Other", icon: faCog },
            ].map((tab) => (
              <button
                key={tab.id}
                className={`flex-shrink-0 px-4 py-2 text-xs sm:text-sm font-semibold flex items-center whitespace-nowrap rounded-xl transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-[#587a3b] text-white shadow-xs"
                    : "bg-[#F5F8F2] text-[#3b5327] border border-[#E8EFE2] hover:border-[#587a3b]"
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <FontAwesomeIcon 
                  icon={tab.icon} 
                  className="mr-2 text-xs md:text-sm" 
                />
                <span className="hidden xs:inline">{tab.name}</span>
                <span className="xs:hidden">
                  {tab.name === 'Categories' ? 'Cat' :
                   tab.name === 'Testimonials' ? 'Test' :
                   tab.name === 'Comments' ? 'Com' : tab.name}
                </span>
              </button>
            ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="min-h-[400px]">
        {renderTabContent()}
      </div>
    </div>
  );
};

export default ContentManagement;