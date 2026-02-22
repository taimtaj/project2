// C:\React Project\project2\src\components\Admin\Product\ProductList\ProductList.jsx
import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { FaEdit, FaEye } from 'react-icons/fa'; 
import ProductDelete from "../ProductDelete/ProductDelete"; 
import './ProductList.css'; 

// ব্যাকএন্ড API বেস URL (API কলের জন্য)
const BASE_URL = "http://localhost/project2/backend";
// প্রোডাক্ট ফেচ করার API 
const API_PRODUCT_FETCH = `${BASE_URL}/Product/ProductFetch.php`; 

// ইমেজের জন্য আলাদা বেস URL
const IMAGE_BASE_URL = "http://localhost/project2";


/**
 * @param {string} currentView - 'dashboard' অথবা 'product-list'
 * @param {number} selectedCategory - ক্যাটাগরি ID দিয়ে ফিল্টার করার জন্য (ঐচ্ছিক)
 * @param {function} onProductCountChange - মোট প্রোডাক্ট সংখ্যা ড্যাশবোর্ডে আপডেট করার জন্য (প্যারেন্টে useCallback আবশ্যক)
 */
export default function ProductList({ currentView, selectedCategory, onProductCountChange }) {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [totalProductsCount, setTotalProductsCount] = useState(0); 
    const navigate = useNavigate();

    // ড্যাশবোর্ডের জন্য লিমিট ৫, অন্যথায় সব (১০০০)
    const limit = currentView === 'dashboard' ? 5 : 1000;
    
    // 💡 ডেটা ফেচিং ফাংশন (useCallback ব্যবহার করা হয়েছে পারফরম্যান্স ও লুপ এড়ানোর জন্য)
    const fetchProducts = useCallback(async () => {
        setLoading(true);
        setError(null);

        // API URL তৈরি করা
        let url = `${API_PRODUCT_FETCH}?limit=${limit}`;
        
        // ক্যাটেগরি ফিল্টার যোগ করা
        if (selectedCategory) {
            url += `&category_id=${selectedCategory}`;
        }

        try {
            // axios.get ব্যবহার করা হয়েছে JSON রেসপন্স প্রত্যাশা করে
            const res = await axios.get(url);
            
            if (res.data.success) {
                const fetchedProducts = res.data.data || [];
                
                // 💡 regular_price এবং discount_price স্ট্রিং থেকে parseFloat করে সংখ্যায় রূপান্তর করা
                const productsWithParsedPrice = fetchedProducts.map(p => ({
                    ...p,
                    regular_price: parseFloat(p.regular_price),
                    discount_price: p.discount_price ? parseFloat(p.discount_price) : null,
                    // PHP-তে image path যদি সম্পূর্ণ URL না দেয়, তবে এই ফিক্সটি কাজ করবে
                    image_path: p.main_image.startsWith(IMAGE_BASE_URL) ? p.main_image : `${IMAGE_BASE_URL}/${p.main_image}`
                }));

                setProducts(productsWithParsedPrice);
                
                // মোট প্রোডাক্ট সংখ্যা
                const count = res.data.count || fetchedProducts.length;
                
                setTotalProductsCount(count); 
                
                // onProductCountChange ফাংশনটি প্যারেন্টে আপডেট করা
                if (onProductCountChange) {
                    onProductCountChange(count); 
                }
            } else {
                // PHP যদি JSON ফরম্যাটে error পাঠায়
                setError(res.data.message || "Failed to fetch products.");
                setProducts([]);
                setTotalProductsCount(0);
                if (onProductCountChange) {
                    onProductCountChange(0);
                }
            }
        } catch (err) {
            console.error("Error fetching products:", err);
            // JSON পার্সিং ত্রুটি সহ অন্যান্য নেটওয়ার্ক ত্রুটি এখানে ধরা হবে
            setError("Error: Failed to fetch products. Check API status (404/CORS) or console."); 
            setProducts([]);
            setTotalProductsCount(0);
            if (onProductCountChange) {
                onProductCountChange(0);
            }
        } finally {
            setLoading(false);
        }
    }, [limit, selectedCategory, onProductCountChange]); // <-- সঠিক নির্ভরতা

    // 🎯 useEffect: অসীম লুপ এড়ানোর জন্য শুধুমাত্র মেমোয়াইজড ফাংশনের ওপর নির্ভরতা
    useEffect(() => {
        fetchProducts(); 
    }, [fetchProducts]); 

    // 🔹 Edit Button Handler
    const handleEditClick = (productId) => {
        navigate(`/admin/edit-product/${productId}`);
    };

    // 💡 ডিলিট সফল হলে লিস্ট থেকে প্রোডাক্ট সরানোর জন্য ফাংশন
    const handleProductDeleteSuccess = (deletedProductId) => {
        setProducts(prevProducts => prevProducts.filter(p => p.id !== deletedProductId));
        
        // 🎯 ফিক্স: setTotalProductsCount এর মাধ্যমে নতুন মান পাওয়ার পর onProductCountChange কল করা
        setTotalProductsCount(prevCount => {
            const newCount = prevCount - 1;
            // প্যারেন্টকে নতুন কাউন্ট সম্পর্কে জানানো
            if (onProductCountChange) {
                onProductCountChange(newCount); 
            }
            return newCount;
        });
    };
    
    // ------------------------------------
    // 💡 Render Logic
    // ------------------------------------
    
    if (loading) {
        return <div className="product-list-loading">Loading Products...</div>;
    }

    if (error) {
        return (
            <div className="product-list-error">
                <p>{error}</p>
                <button onClick={fetchProducts}>Retry Fetch</button>
            </div>
        );
    }
    
    if (products.length === 0) {
        return (
            <div className="product-list-empty">
                <p>No products found.{selectedCategory ? ` for Category ID ${selectedCategory}.` : ''}</p>
                {currentView === 'product-list' && <button onClick={fetchProducts}>Refresh List</button>}
            </div>
        );
    }

    return (
        <div className={`product-list-container ${currentView}`}>
            {currentView === 'dashboard' && <h3 className="recent-products-header">Recent Products</h3>}
            <table className="product-list-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>IMAGE</th>
                        <th>PRODUCT NAME</th>
                        <th>CATEGORY</th>
                        <th>CODE</th>
                        <th>PRICE (Regular)</th>
                        <th>STOCK</th>
                        <th>ACTIONS</th>
                    </tr>
                </thead>
                <tbody>
                    {products.map((product) => (
                        <tr key={product.id}>
                            <td>{product.id}</td>
                            <td className="product-image-cell">
                                <img 
                                    // image_path ব্যবহার করা হয়েছে
                                    src={product.image_path || 'placeholder.jpg'}
                                    alt={product.product_name} 
                                    className="product-thumb" 
                                />
                            </td>
                            <td>{product.product_name}</td>
                            <td>{product.category_name || 'N/A'}</td>
                            <td>{product.product_code}</td>
                            <td>৳{product.regular_price.toFixed(2) || 'N/A'}</td> 
                            <td>{product.stock}</td>
                            <td className="actions-cell">
                                {/* Edit Button */}
                                <button 
                                    className="action-btn edit-btn" 
                                    title="Edit"
                                    onClick={() => handleEditClick(product.id)}
                                >
                                    <FaEdit />
                                </button>
                                {/* View/Details Button (Slug ব্যবহার করা হয়েছে) */}
                                <Link to={`/product/${product.slug || product.id}`} target="_blank"> 
                                    <button className="action-btn view-btn" title="View Product">
                                        <FaEye />
                                    </button>
                                </Link>
                                {/* ProductDelete কম্পোনেন্ট ব্যবহার করা */}
                                <ProductDelete 
                                    productId={product.id} 
                                    productName={product.product_name}
                                    onDeleteSuccess={handleProductDeleteSuccess}
                                />
                                
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* View All Link (Dashboard Only) */}
            {currentView === 'dashboard' && products.length > 0 && (
                <div className="view-all-link-container">
                    <Link to="/admin/product-list" className="view-all-link">View All Products ({totalProductsCount})</Link>
                </div>
            )}
        </div>
    );
}