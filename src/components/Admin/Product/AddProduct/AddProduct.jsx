import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./AddProduct.css"; // নিশ্চিত করুন এই CSS ফাইলটি আছে

const API_BASE_URL = "http://localhost/project2/backend";
const PRODUCT_ADD_API = `${API_BASE_URL}/Product/ProductAdd.php`;
const CATEGORIES_API = `${API_BASE_URL}/Admin/manage_categories/get_categories.php`; 

const AVAILABLE_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
// ✅ সর্বোচ্চ আপলোডযোগ্য অন্যান্য ছবির সংখ্যা
const MAX_OTHER_IMAGES = 4;

export default function AddProduct() { 
    const navigate = useNavigate();

    // 💡 Categories States
    const [allCategories, setAllCategories] = useState([]);
    const [categories, setCategories] = useState([]);
    const [subcategories, setSubcategories] = useState([]);

    const [formData, setFormData] = useState({
        product_name: "", // PHP তে 'name' হিসেবে যাবে
        category_id: "",
        subcategory_id: "",
        product_code: "",
        regular_price: "", // PHP তে 'price' হিসেবে যাবে
        discount_price: "",
        discount_percentage: 0,
        stock: "",
        short_description: "",
        full_description: "", // PHP তে 'description' হিসেবে যাবে
        tags: "",
        size_options: ["S", "M", "L", "XL"], // ডিফল্ট সাইজ
        delivery_charge: 0, // নতুন যুক্ত করা হয়েছে
    });

    const [mainImage, setMainImage] = useState(null);
    // 💡 অন্যান্য ছবিগুলো সংরক্ষণ করার স্টেট
    const [otherImages, setOtherImages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    
    // 🔹 ক্যাটাগরি লোডিং লজিক
    const fetchCategories = useCallback(async () => {
        try {
            const res = await axios.get(CATEGORIES_API);
            if (res.data.success && res.data.categories) {
                setAllCategories(res.data.categories);
                const parentCats = res.data.categories.map(c => ({ id: c.id, category_name: c.category_name }));
                setCategories(parentCats);

                // যদি প্রথমবার লোড হয়, একটি ডিফল্ট ক্যাটাগরি সেট করা
                if (parentCats.length > 0 && !formData.category_id) {
                    const initialCatId = parentCats[0].id.toString();
                    setFormData(prev => ({ ...prev, category_id: initialCatId }));
                    const initialSubs = res.data.categories.find(c => c.id.toString() === initialCatId)?.subcategories || [];
                    setSubcategories(initialSubs);
                    setFormData(prev => ({ ...prev, subcategory_id: initialSubs.length > 0 ? initialSubs[0].id.toString() : "" }));
                }
            } else {
                setError("Failed to fetch categories. (Check get_categories.php)");
            }
        } catch (err) {
            console.error(err);
            setError("Server error fetching categories.");
        }
    }, [formData.category_id]);

    useEffect(() => { fetchCategories(); }, [fetchCategories]);

    // 🔹 ক্যাটাগরি পরিবর্তন হলে সাবক্যাটাগরি আপডেট
    useEffect(() => {
        if (formData.category_id && allCategories.length > 0) {
            const selectedCat = allCategories.find(c => c.id.toString() === formData.category_id);
            const newSubcategories = selectedCat?.subcategories || [];
            setSubcategories(newSubcategories);
            setFormData(prev => ({ ...prev, subcategory_id: newSubcategories.length > 0 ? newSubcategories[0].id.toString() : "" }));
        }
    }, [formData.category_id, allCategories]);

    // 🔹 ফর্ম ফিল্ড পরিবর্তন এবং ডিসকাউন্ট ক্যালকুলেশন
    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === "regular_price" || name === "discount_price") {
            const regular = parseFloat(name === "regular_price" ? value : formData.regular_price) || 0;
            const discount = parseFloat(name === "discount_price" ? value : formData.discount_price) || 0;
            let percentage = 0;
            if (regular > 0 && discount < regular) percentage = Math.round(((regular - discount) / regular) * 100);
            setFormData(prev => ({ ...prev, [name]: value, discount_percentage: percentage }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    // 🔹 ফাইল হ্যান্ডলিং
    const handleFileChange = (e, type) => {
        if (type === "mainImage") {
            setMainImage(e.target.files[0]);
        }
        else if (type === "otherImages") {
            const newFiles = Array.from(e.target.files);
            
            setOtherImages(prevFiles => {
                // নতুন ফাইলগুলিকে পুরোনো ফাইলের সাথে যুক্ত করা হচ্ছে
                const updatedFiles = [...prevFiles, ...newFiles];
                // সর্বোচ্চ ৪টি ফাইল রাখা
                return updatedFiles.slice(0, MAX_OTHER_IMAGES);
            });

            // DOM ইনপুট ফিল্ডটি পরিষ্কার করে দেওয়া, যাতে একই ফিল্ডে আবার সিলেক্ট করা যায়
            e.target.value = null; 
        }
    };
    
    // 💡 অন্যান্য ছবি থেকে কোনো একটি ছবি বাতিল করার ফাংশন
    const removeOtherImage = (index) => {
        setOtherImages(prevFiles => prevFiles.filter((_, i) => i !== index));
    };

    // 🔹 সাইজ চেকবক্স হ্যান্ডলিং
    const handleSizeChange = (e) => {
        const { value, checked } = e.target;
        setFormData(prev => {
            const newSizes = checked 
                ? [...prev.size_options, value] 
                : prev.size_options.filter(s => s !== value);
            return { ...prev, size_options: newSizes };
        });
    };

    // 🔹 ফর্ম সাবমিট
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true); setMessage(""); setError("");

        if (!mainImage || !formData.category_id || !formData.product_name || !formData.stock || !formData.regular_price || !formData.short_description) {
            setError("Product Name, Category, Main Image, Stock, Regular Price, and Short Description are required.");
            setLoading(false); return;
        }

        const data = new FormData();
        // ফর্ম ডেটা যুক্ত করা (PHP ফিল্ড নাম অনুযায়ী ম্যাপ করা)
        for (const key in formData) {
            // size_options JSON stringify করে পাঠানো
            if (key === "size_options") data.append(key, JSON.stringify(formData[key]));
            // PHP ব্যাকএন্ডের নামের সাথে মিলিয়ে ডেটা পাঠানো
            else if (key === "full_description") data.append("description", formData[key]); 
            else if (key === "product_name") data.append("name", formData[key]); 
            else if (key === "regular_price") data.append("price", formData[key]);
            else data.append(key, formData[key]);
        }
        
        // ✅ ইমেজ যুক্ত করা
        data.append("main_image", mainImage);
        // অন্য ছবিগুলো অ্যারে হিসেবে যুক্ত করা
        otherImages.forEach((img) => {
             // PHP তে 'other_images[]' হিসেবে ফাইলগুলি পাঠানো হচ্ছে
             data.append("other_images[]", img); 
        });

        try {
            // 'Content-Type': 'multipart/form-data' সেট করার প্রয়োজন নেই, axios নিজেই FormData এর জন্য এটি করে নেয়
            const res = await axios.post(PRODUCT_ADD_API, data);
            
            if (res.data.success) {
                setMessage(res.data.message || "Product added successfully!");
                // ফর্ম রিসেট
                setFormData(prev => ({
                    ...prev,
                    product_name: "", product_code: "", regular_price: "", discount_price: "", discount_percentage: 0, 
                    stock: "", short_description: "", full_description: "", tags: "", delivery_charge: 0,
                    size_options: ["S", "M", "L", "XL"],
                }));
                setMainImage(null);
                setOtherImages([]);
                // ফাইল ইনপুট রিসেট (DOM ব্যবহার করে, শুধুমাত্র Main Image এর জন্য)
                document.getElementById('main_image').value = '';
                // other_images input টি handleFileChange-এ reset করা হচ্ছে
            } else {
                setError(res.data.message || "Failed to add product.");
            }
        } catch (err) {
            console.error("Add Product Error:", err);
            setError("Server error while adding product. Check network connection and PHP logs.");
        } finally { setLoading(false); }
    };

    // 🔹 Main Component Render
    return (
        <div className="product-admin-container">
            <div className="admin-dashboard-header">
                <button onClick={() => navigate("/admin/dashboard")} className="back-btn">&larr; Back to Dashboard</button>
                <h2>Add New Product 📦</h2>
            </div>

            <form onSubmit={handleSubmit} className="product-form">
                {message && <div className="success-message">{message}</div>}
                {error && <div className="error-message">{error}</div>}

                <fieldset>
                    <legend>Basic Info</legend>
                    <input type="text" name="product_name" value={formData.product_name} onChange={handleChange} placeholder="Product Name *" required />
                    
                    <select name="category_id" value={formData.category_id} onChange={handleChange} required>
                        <option value="">Select Category *</option>
                        {categories.map(c => <option key={c.id} value={c.id}>{c.category_name}</option>)}
                    </select>
                    
                    <select name="subcategory_id" value={formData.subcategory_id} onChange={handleChange}>
                        <option value="">None (Optional)</option>
                        {subcategories.map(s => <option key={s.id} value={s.id}>{s.subcategory_name}</option>)}
                    </select>
                    
                    <input type="text" name="product_code" value={formData.product_code} onChange={handleChange} placeholder="Product Code" />
                </fieldset>

                <fieldset>
                    <legend>Price & Stock</legend>
                    <input type="number" name="regular_price" value={formData.regular_price} onChange={handleChange} placeholder="Regular Price (৳) *" required />
                    <input type="number" name="discount_price" value={formData.discount_price} onChange={handleChange} placeholder="Discount Price (৳)" />
                    <input type="text" value={`Discount: ${formData.discount_percentage}%`} readOnly />
                    <input type="number" name="stock" value={formData.stock} onChange={handleChange} placeholder="Stock Quantity *" required />
                    <input type="number" name="delivery_charge" value={formData.delivery_charge} onChange={handleChange} placeholder="Delivery Charge (৳)" />
                </fieldset>

                <fieldset>
                    <legend>Description & Tags</legend>
                    <textarea name="short_description" value={formData.short_description} onChange={handleChange} placeholder="Short Description *" required />
                    <textarea name="full_description" value={formData.full_description} onChange={handleChange} placeholder="Full Description" rows="5" />
                    <input type="text" name="tags" value={formData.tags} onChange={handleChange} placeholder="Tags (comma separated)" />
                </fieldset>

                <fieldset>
                    <legend>Size Options</legend>
                    <div className="size-options-wrapper">
                        {AVAILABLE_SIZES.map(size => (
                            <label key={size}>
                                <input type="checkbox" value={size} checked={formData.size_options.includes(size)} onChange={handleSizeChange} />
                                {size}
                            </label>
                        ))}
                    </div>
                </fieldset>

                <fieldset>
                    <legend>Images (সর্বোচ্চ 5টি: ১টি মেইন + ৪টি অন্যান্য)</legend>
                    <label>Main Image * ({mainImage ? mainImage.name : "No file selected"})</label>
                    <input type="file" id="main_image" accept="image/*" onChange={e => handleFileChange(e, "mainImage")} required />
                    
                    <label>Other Images (Optional, Selected: {otherImages.length}/{MAX_OTHER_IMAGES})</label>
                    {/* multiple অ্যাট্রিবিউট যোগ করা আছে এবং তা অক্ষত রাখা হয়েছে */}
                    <input 
                        type="file" 
                        id="other_images" 
                        accept="image/*" 
                        multiple 
                        onChange={e => handleFileChange(e, "otherImages")} 
                        // যদি সর্বোচ্চ সংখ্যা সিলেক্ট হয়ে যায়, তবে ইনপুট ডিসেবল
                        disabled={otherImages.length >= MAX_OTHER_IMAGES}
                    />

                    {/* নির্বাচিত ফাইলগুলির নাম এবং বাতিলের অপশন দেখানো */}
                    <div className="selected-other-images">
                        {otherImages.map((img, index) => (
                            <div key={index} className="image-tag">
                                {img.name} 
                                <button type="button" onClick={() => removeOtherImage(index)} className="remove-img-btn">
                                    &times;
                                </button>
                            </div>
                        ))}
                    </div>
                </fieldset>

                <button type="submit" disabled={loading} className="add-btn">{loading ? "Adding..." : "Add Product"}</button>
            </form>
        </div>
    );
}