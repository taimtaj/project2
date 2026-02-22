import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";

// 🔹 User Components
import Header from "./components/Header/Header";
import WishlistCount from "./components/Header/Wishlist/WishlistCount";


import Offers from './components/Othercomponents/Offers/Offers';
import Contact from './components/Othercomponents/Contact/Contact';
import About from './components/Othercomponents/About/About';

import Footer from "./components/Footer/Footer";
import Home from "./components/Home/Home";
import ProductCard from "./components/Shared/ProductCard/ProductCard";
import ProductDetails from "./components/ProductDetails/ProductDetails";
import AddToCart from "./components/Addtocart/AddToCart";
import Cheakout from "./components/Checkout/Cheakout.jsx";

// 🔹 Admin Components
import AdminLoginPage from "./components/Forms/AdminLoginPage/AdminLoginPage";
import Register from "./components/Forms/AdminLoginPage/Register";
import Logout from "./components/Forms/AdminLoginPage/Logout";

import AdminDashboard from "./components/Admin/Dashboard/AdminDashboard";

// 💡 AdminDashboard নিজেই এই ভিউগুলিকে হ্যান্ডেল করছে, তাই শুধুমাত্র AdminDashboard-এ পাঠানো হচ্ছে।
// ❌ ডাইরেক্ট ইম্পোর্ট: AddProduct, EditProduct, DeleteProduct (কারণ এগুলো AdminDashboard-এর renderContent-এ লোড হচ্ছে)
// ⚠️ যদি আপনি চান যে AddProduct, EditProduct ফুল পেজ হিসেবে Header/Sidebar ছাড়া লোড হোক, তবে AdminDashboard-এর মধ্যে না রেখে এভাবে রাখতে হবে। 

// --- আমরা AdminDashboard-এর renderContent লজিক মেনে এডিট প্রোডাক্ট এবং অন্য প্রোডাক্ট ভিউগুলির রাউট AdminDashboard এর অধীনে রাখব --- 


// 🔒 Protected Route লজিক
const ProtectedRoute = ({ element }) => {
    // এখানে isAdmin চেক করা হচ্ছে localStorage থেকে
    const isAuthenticated = localStorage.getItem("isAdmin") === "true";
    return isAuthenticated ? element : <Navigate to="/admin-login" />;
};


// 💡 নতুন কম্পোনেন্ট: MainAppContent 
function MainAppContent() {
    const location = useLocation(); 
    
    // AdminDashboard এর Header এবং Footer যাতে রেন্ডার না হয়, তার লজিক
    const isAdminRoute = location.pathname.startsWith('/admin') || 
                         location.pathname.startsWith('/admin-dashboard') ||
                         location.pathname.startsWith('/admin-orders');
                         
    // Admin Auth পেজগুলোতেও Header/Footer দেখাবে না
    const isAuthPage = location.pathname.includes('/admin-login') || 
                       location.pathname.includes('/admin-register') || 
                       location.pathname.includes('/admin-logout');

    const shouldRenderLayout = !isAdminRoute && !isAuthPage;

    return (
        <>
            {/* User Layout Header */}
            {shouldRenderLayout && <Header />} 
            
            <Routes>
                {/* --- 🔹 User Pages --- */}
                <Route path="/" element={<Home />} />
                <Route path="/wishlist" element={<WishlistCount />} />
                <Route path="/products" element={<ProductCard />} /> 
                <Route path="/product/:id" element={<ProductDetails />} />
                <Route path="/AddToCart" element={<AddToCart />} /> 
                <Route path="/checkout" element={<Cheakout />} /> 

{/* ✅ এই ৩টি লাইন আপনি বাদ দিয়েছিলেন, এগুলো আবার যোগ করা হলো */}
                <Route path="/offers" element={<Offers />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/about" element={<About />} />
                


                {/* --- 🔹 Admin Auth --- */}
                <Route path="/admin-login" element={<AdminLoginPage />} />
                <Route path="/admin-register" element={<Register />} />
                <Route path="/admin-logout" element={<Logout />} />
                
                {/* --- 🔹 Protected Admin Routes (সব ভিউ AdminDashboard এর মাধ্যমে) --- */}
                
                {/* 1. ড্যাশবোর্ড ও অন্যান্য প্রধান ভিউ */}
                <Route path="/admin-dashboard" element={<ProtectedRoute element={<AdminDashboard />} />} />
                <Route path="/admin" element={<ProtectedRoute element={<AdminDashboard />} />} />
                <Route path="/admin-orders" element={<ProtectedRoute element={<AdminDashboard />} />} />
                <Route path="/admin/manage-categories" element={<ProtectedRoute element={<AdminDashboard />} />} />
                <Route path="/admin-users" element={<ProtectedRoute element={<AdminDashboard />} />} />
                <Route path="/admin-settings" element={<ProtectedRoute element={<AdminDashboard />} />} />
                <Route path="/admin-reports" element={<ProtectedRoute element={<AdminDashboard />} />} />
                
                {/* 2. Products Sub-Views (সবই AdminDashboard এর মাধ্যমে লোড হবে) */}
                <Route path="/admin/product-list" element={<ProtectedRoute element={<AdminDashboard />} />} />
                <Route path="/admin/add-product" element={<ProtectedRoute element={<AdminDashboard />} />} />
                
                {/* 💡 Edit Product: ডায়নামিক ID সহ বা ছাড়া - দুটিই AdminDashboard-কে ট্রিগার করবে */}
                <Route path="/admin/edit-product" element={<ProtectedRoute element={<AdminDashboard />} />} />
                <Route path="/admin/edit-product/:productId" element={<ProtectedRoute element={<AdminDashboard />} />} />
                
                {/* ❌ Delete Product-কে আলাদা রাউটের প্রয়োজন নেই, কারণ এটি ProductList-এর একটি বাটন */}
                
                
                {/* --- 🔹 Fallback Route --- */}
                <Route path="*" element={<h2 style={{ textAlign: "center", marginTop: "50px" }}>404 - Page Not Found</h2>} />
                
            </Routes>
            
            {/* User Layout Footer */}
            {shouldRenderLayout && <Footer />}
        </>
    );
}
// ------------------------------------


// 💡 App কম্পোনেন্ট শুধুমাত্র Router প্রদান করবে
export default function App() {
    return (
        <Router> 
            <MainAppContent />
        </Router>
    );
}