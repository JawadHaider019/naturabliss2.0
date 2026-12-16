import { Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { useAuth } from './context/AuthContext';

import Navbar from './components/Navbar.jsx';
import Login from './components/Login.jsx';
import Footer from './components/Footer.jsx';

import Add from './pages/Add.jsx';
import List from './pages/List.jsx';
import Orders from './pages/Orders.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Setting from './pages/Setting.jsx';
import ContentManagement from './components/ContentManagement/ContentManagement.jsx';
import CategoriesTab from './components/ContentManagement/Tabs/CategoriesTab.jsx';
import BlogsTab from './components/ContentManagement/Tabs/BlogsTab.jsx';
import { BannerManager } from './components/ContentManagement/Tabs/BannerTab.jsx';
import TestimonialsTab from './components/ContentManagement/Tabs/TestimonialsTab.jsx';
import CommentsTab from './components/ContentManagement/Tabs/CommentsTab.jsx';
import TeamsTab from './components/ContentManagement/Tabs/TeamsTab.jsx';
import OtherTab from './components/ContentManagement/Tabs/OtherTab.jsx';
import CouponManagement from './components/CouponManagement.jsx';
import Favicon from './components/Favicon.jsx';

export const backendUrl = import.meta.env.VITE_BACKEND_URL;
export const currency = 'Rs. ';

const App = () => {
  const { token, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F9F5]">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-11 w-11 border-b-2 border-[#587a3b] mb-4"></div>
          <p className="text-sm font-medium text-[#3b5327]">Loading Natura Bliss Admin...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F7F9F5] min-h-screen text-[#17220E]">
      <Favicon />
      <ToastContainer position="top-right" autoClose={3000} />

      {!token ? (
        <Login />
      ) : (
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <div className="lg:pl-64 flex-1 flex flex-col">
            <main className="flex-1 p-4 sm:p-6 lg:p-8 w-full">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/content-management" element={<ContentManagement />} />
                <Route path="/categories" element={<div className="bg-white rounded-2xl border border-[#E8EFE2] p-4 sm:p-6 shadow-xs"><CategoriesTab /></div>} />
                <Route path="/blogs" element={<div className="bg-white rounded-2xl border border-[#E8EFE2] p-4 sm:p-6 shadow-xs"><BlogsTab /></div>} />
                <Route path="/banners" element={<div className="bg-white rounded-2xl border border-[#E8EFE2] p-4 sm:p-6 shadow-xs"><BannerManager /></div>} />
                <Route path="/testimonials" element={<div className="bg-white rounded-2xl border border-[#E8EFE2] p-4 sm:p-6 shadow-xs"><TestimonialsTab /></div>} />
                <Route path="/comments" element={<div className="bg-white rounded-2xl border border-[#E8EFE2] p-4 sm:p-6 shadow-xs"><CommentsTab /></div>} />
                <Route path="/teams" element={<div className="bg-white rounded-2xl border border-[#E8EFE2] p-4 sm:p-6 shadow-xs"><TeamsTab /></div>} />
                <Route path="/other" element={<div className="bg-white rounded-2xl border border-[#E8EFE2] p-4 sm:p-6 shadow-xs"><OtherTab /></div>} />
                <Route path="/add" element={<Add />} />
                <Route path="/list" element={<List />} />
                <Route path="/orders" element={<Orders />} />
                <Route path="/coupons" element={<CouponManagement />} />
                <Route path="/settings" element={<Setting />} />
                <Route path="*" element={<Dashboard />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
