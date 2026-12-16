import { useState, useEffect } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCog,
  faPlus,
  faList,
  faShoppingCart,
  faBars,
  faTimes,
  faLayerGroup,
  faStore,
  faTicketAlt,
  faChartLine,
  faSignOutAlt,
  faExternalLinkAlt,
  faLeaf,
  faFolder,
  faBookOpen,
  faImages,
  faComment,
  faReply,
  faUsers,
  faSlidersH,
} from "@fortawesome/free-solid-svg-icons";
import axios from "axios";
import { backendUrl } from "../App";
import { assets } from "../assets/assets";
import { useAuth } from "../context/AuthContext";

const navGroups = [
  {
    label: "Overview",
    items: [
      { to: "/", label: "Dashboard", icon: faChartLine, end: true },
    ],
  },
  {
    label: "Catalog & Sales",
    items: [
      { to: "/orders", label: "Orders", icon: faShoppingCart },
      { to: "/list", label: "Products & Deals", icon: faList },
      { to: "/add", label: "Add Product", icon: faPlus },
      { to: "/coupons", label: "Coupons", icon: faTicketAlt },
    ],
  },
  {
    label: "Storefront",
    items: [
      { to: "/categories", label: "Categories", icon: faFolder },
      { to: "/blogs", label: "Blogs", icon: faBookOpen },
      { to: "/banners", label: "Banners", icon: faImages },
      { to: "/testimonials", label: "Testimonials", icon: faComment },
      { to: "/comments", label: "Comments", icon: faReply },
      { to: "/teams", label: "Teams", icon: faUsers },
      { to: "/other", label: "Other", icon: faSlidersH },
    ],
  },
  {
    label: "System",
    items: [
      { to: "/settings", label: "Settings", icon: faCog },
    ],
  },
];

const routeTitles = {
  "/": "Dashboard Overview",
  "/orders": "Orders Management",
  "/list": "Products & Deals",
  "/add": "Add New Product",
  "/coupons": "Promo Codes & Coupons",
  "/categories": "Categories & Deal Types",
  "/blogs": "Blogs & Articles",
  "/banners": "Hero & Promo Banners",
  "/testimonials": "Testimonials",
  "/comments": "Customer Comments",
  "/teams": "Team Members",
  "/other": "Delivery & Other Settings",
  "/settings": "Store Settings",
};

const Navbar = () => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [adminLogo, setAdminLogo] = useState("");
  const [loading, setLoading] = useState(true);
  const { user, logout } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const fetchAdminLogo = async () => {
      try {
        const response = await axios.get(`${backendUrl}/api/business-details`);
        const logoUrl = response.data.data?.logos?.website?.url || response.data.data?.logos?.admin?.url;
        if (response.data.success && logoUrl) {
          setAdminLogo(logoUrl);
        } else {
          setAdminLogo("");
        }
      } catch {
        setAdminLogo("");
      } finally {
        setLoading(false);
      }
    };
    if (backendUrl) fetchAdminLogo();
    else setLoading(false);
  }, []);

  // Close drawer on route change
  useEffect(() => {
    setIsMobileOpen(false);
  }, [location.pathname]);

  const currentTitle = routeTitles[location.pathname] || "Admin Panel";

  const LogoDisplay = () => {
    if (loading) {
      return (
        <div className="w-28 h-9 animate-pulse bg-white/10 rounded-lg flex items-center justify-center">
          <FontAwesomeIcon icon={faStore} className="text-white/40 text-sm" />
        </div>
      );
    }
    const displaySrc = adminLogo || assets.logo;
    return (
      <img
        src={displaySrc}
        alt="Natura Bliss"
        className="h-11 w-auto max-w-[160px] object-contain brightness-0 invert"
        onError={(e) => {
          e.currentTarget.src = assets.logo;
        }}
      />
    );
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#17220E] text-white select-none">
      {/* Brand Header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 flex-shrink-0">
        <Link to="/" className="flex items-center gap-2.5 min-w-0">
          <LogoDisplay />
        </Link>
        <button
          type="button"
          onClick={() => setIsMobileOpen(false)}
          className="lg:hidden p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          aria-label="Close sidebar"
        >
          <FontAwesomeIcon icon={faTimes} />
        </button>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9BB783]/80">
              {group.label}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? "bg-[#587a3b] text-white shadow-sm"
                        : "text-white/75 hover:text-white hover:bg-white/10"
                    }`
                  }
                >
                  <FontAwesomeIcon icon={item.icon} className="w-4 text-center flex-shrink-0" />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Admin Profile + Logout */}
      <div className="p-3 border-t border-white/10 space-y-2 flex-shrink-0">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/5 border border-white/10">
          <div className="w-9 h-9 rounded-full bg-[#587a3b] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            <FontAwesomeIcon icon={faLeaf} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white truncate">
              {user?.name || "Natura Bliss Admin"}
            </p>
            <p className="text-[11px] text-white/60 truncate">
              {user?.email || "Store Administrator"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-red-200 hover:text-white hover:bg-red-500/20 border border-white/10 transition-colors cursor-pointer"
        >
          <FontAwesomeIcon icon={faSignOutAlt} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Fixed Desktop Left Sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 z-40 shadow-xl">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer Backdrop + Sidebar */}
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setIsMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Compact Top Utility Header (sits right of sidebar on desktop) */}
      <header className="lg:pl-64 sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E8EFE2]">
        <div className="h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#E8EFE2] bg-[#F5F8F2] text-[#17220E] hover:bg-[#E8EFE2] transition-colors cursor-pointer"
              aria-label="Open menu"
            >
              <FontAwesomeIcon icon={faBars} />
            </button>
            <div className="min-w-0">
              <h1 className="prata-regular text-lg sm:text-xl text-[#17220E] truncate">
                {currentTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 flex-shrink-0">
            <a
              href="https://naturabliss.pk"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E8EFE2] bg-[#F5F8F2] text-[#3b5327] hover:border-[#587a3b] text-xs font-semibold transition-colors"
            >
              <span>View Store</span>
              <FontAwesomeIcon icon={faExternalLinkAlt} className="text-[10px]" />
            </a>
            <Link
              to="/add"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#587a3b] hover:bg-[#486530] text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <FontAwesomeIcon icon={faPlus} className="text-[11px]" />
              <span className="hidden xs:inline sm:inline">New Product</span>
            </Link>
          </div>
        </div>
      </header>
    </>
  );
};

export default Navbar;
