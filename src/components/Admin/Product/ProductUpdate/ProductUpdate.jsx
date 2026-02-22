import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { FaTrash, FaTimes } from "react-icons/fa";
// CSS ফাইলটি নিশ্চিত করুন
import "./ProductUpdate.css"; 

const API_BASE_URL = "http://localhost/project2/backend";
const PRODUCT_API = `${API_BASE_URL}/Product/ProductUpdate.php`;
const CATEGORIES_API = `${API_BASE_URL}/Admin/manage_categories/get_categories.php`; 
const IMAGE_ROOT_URL = "http://localhost/project2/"; // আপেক্ষিক পাথ দেখানোর জন্য
const AVAILABLE_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const MAX_OTHER_IMAGES = 4;

export default function ProductUpdate() { 
    const navigate = useNavigate();
    const { productId } = useParams(); // URL থেকে প্রোডাক্ট ID নেওয়া

    // 💡 Categories States
    const [allCategories, setAllCategories] = useState([]);
    const [subcategories, setSubcategories] = useState([]);

    const [formData, setFormData] = useState({
        // PHP তে 'name' হিসেবে যাবে
        product_name: "", 
        category_id: "",
        subcategory_id: "",
        product_code: "",
        // PHP তে 'price' হিসেবে যাবে
        regular_price: "", 
        discount_price: "",
        discount_percentage: 0,
        stock: "",
        // PHP তে 'description' হিসেবে যাবে
        short_description: "",
        full_description: "", 
        tags: "",
        size_options: [],
        delivery_charge: 0, 
        // 🛑 আপডেটের জন্য নতুন স্টেট
        main_image_path: "", // ডাটাবেস থেকে আসা পাথ
        existing_other_images: [], // ডাটাবেস থেকে আসা অন্যান্য ইমেজের পাথ
    });

    // 💡 ফাইল আপলোডের জন্য স্টেট
    const [newMainImageFile, setNewMainImageFile] = useState(null);
    const [newOtherImageFiles, setNewOtherImageFiles] = useState([]);

    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    
    // 🔹 ক্যাটাগরি ও ডেটা ফেচিং লজিক
    const fetchCategoriesAndData = useCallback(async () => {
        try {
            // ১. ক্যাটাগরি ডেটা ফেচ করা
            const catRes = await axios.get(CATEGORIES_API);
            let categoriesData = [];
            if (catRes.data.success && catRes.data.categories) {
                categoriesData = catRes.data.categories;
                setAllCategories(categoriesData);
            } else {
                setError("Failed to fetch categories.");
            }

            // ২. প্রোডাক্ট ডেটা ফেচ করা
            if (productId) {
                const prodRes = await axios.get(`${PRODUCT_API}?id=${productId}`);
                
                if (prodRes.data.success && prodRes.data.product) {
                    const prod = prodRes.data.product;
                    
                    // ডিসকাউন্ট পার্সেন্টেজ ক্যালকুলেট
                    const regular = parseFloat(prod.regular_price) || 0;
                    const discount = parseFloat(prod.discount_price) || 0;
                    let percentage = 0;
                    if (regular > 0 && discount < regular) percentage = Math.round(((regular - discount) / regular) * 100);

                    // ডেটা সেট করা
                    setFormData({
                        product_name: prod.product_name || "",
                        category_id: prod.category_id ? prod.category_id.toString() : "",
                        subcategory_id: prod.subcategory_id ? prod.subcategory_id.toString() : "",
                        product_code: prod.product_code || "",
                        regular_price: prod.regular_price.toString(),
                        discount_price: prod.discount_price ? prod.discount_price.toString() : "",
                        discount_percentage: percentage,
                        stock: prod.stock.toString(),
                        short_description: prod.short_description || "",
                        full_description: prod.full_description || "",
                        tags: prod.tags || "",
                        size_options: prod.size_options || [],
                        delivery_charge: prod.delivery_charge ? prod.delivery_charge.toString() : "0",
                        // 🛑 আপডেটেড কী: PHP থেকে আসা পাথ
                        main_image_path: prod.main_image_path || "", 
                        existing_other_images: prod.other_images || [], 
                    });
                    
                } else {
                    setError(prodRes.data.error || "Product data fetch failed.");
                }
            }
        } catch (err) {
            console.error("Fetch error:", err);
            setError(`Fetch error: ${err.message || "Could not connect to the API."}`);
        } finally {
            setLoading(false);
        }
    }, [productId]);

    useEffect(() => { fetchCategoriesAndData(); }, [fetchCategoriesAndData]);

    // 🔹 ক্যাটাগরি পরিবর্তন হলে সাবক্যাটাগরি আপডেট
    useEffect(() => {
        if (formData.category_id && allCategories.length > 0) {
            const selectedCat = allCategories.find(c => c.id.toString() === formData.category_id);
            const newSubcategories = selectedCat?.subcategories || [];
            setSubcategories(newSubcategories);
            
            // যদি বর্তমান subcategory_id নতুন লিস্টে না থাকে, তবে প্রথমটি সেট করা হবে।
            const currentSubId = formData.subcategory_id;
            const isSubIdValid = newSubcategories.some(sub => sub.id.toString() === currentSubId);
            
            if (!isSubIdValid) {
                setFormData(prev => ({ 
                    ...prev, 
                    subcategory_id: newSubcategories.length > 0 ? newSubcategories[0].id.toString() : "" 
                }));
            }
        }
    }, [formData.category_id, allCategories, formData.subcategory_id]);
    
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
    
    // 🔹 নতুন মেইন ইমেজ ফাইল হ্যান্ডলিং
    const handleMainImageChange = (e) => {
        setNewMainImageFile(e.target.files[0] || null);
    };

    // 🔹 নতুন অন্যান্য ইমেজ ফাইল হ্যান্ডলিং
    const handleOtherImagesChange = (e) => {
        const newFiles = Array.from(e.target.files);
        
        setNewOtherImageFiles(prevFiles => {
            const currentCount = prevFiles.length + formData.existing_other_images.length;
            const availableSlots = MAX_OTHER_IMAGES - currentCount;
            
            if (availableSlots <= 0) {
                alert(`You can only upload ${MAX_OTHER_IMAGES} total additional images.`);
                return prevFiles;
            }
            
            // শুধুমাত্র উপলব্ধ স্লটগুলি পূরণ করার জন্য ফাইল নেওয়া
            const filesToUpload = newFiles.slice(0, availableSlots);
            
            return [...prevFiles, ...filesToUpload];
        });
        
        // DOM ইনপুট ফিল্ডটি পরিষ্কার করে দেওয়া
        e.target.value = null; 
    };
    
    // 💡 অন্যান্য ছবি থেকে কোনো একটি ছবি বাতিল করার ফাংশন
    const removeExistingOtherImage = (index) => {
        setFormData(prev => ({ 
            ...prev, 
            existing_other_images: prev.existing_other_images.filter((_, i) => i !== index)
        }));
    };
    
    // 💡 নতুন অন্যান্য ছবি থেকে কোনো একটি ছবি বাতিল করার ফাংশন
    const removeNewOtherImage = (index) => {
        setNewOtherImageFiles(prevFiles => prevFiles.filter((_, i) => i !== index));
    };

    // 🔹 সাইজ চেকবক্স হ্যান্ডলিং
    const handleSizeChange = (e) => {
        const { value, checked } = e.target;
        setFormData(prev => {
            const newSizes = checked
                ? [...prev.size_options, value]
                : prev.size_options.filter(s => s !== value);
            // সাইজগুলোকে আবার সাজিয়ে নেওয়া
            const sortedSizes = AVAILABLE_SIZES.filter(s => newSizes.includes(s));
            return { ...prev, size_options: sortedSizes };
        });
    };

    // 🔹 ফর্ম সাবমিট (UPDATE)
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(""); setError("");
        
        if (!formData.category_id || !formData.product_name || !formData.stock || !formData.regular_price || !formData.short_description) {
            setError("Product Name, Category, Stock, Regular Price, and Short Description are required.");
            return;
        }
        
        // যদি মেইন ইমেজ না থাকে এবং নতুন ইমেজও সিলেক্ট না করা হয়
        if (!formData.main_image_path && !newMainImageFile) {
            setError("Main image is required. Please upload one.");
            return;
        }

        setLoading(true);

        const data = new FormData();
        data.append('product_id', productId);
        
        // ফর্ম ডেটা যুক্ত করা (PHP ফিল্ড নাম অনুযায়ী ম্যাপ করা)
        data.append("name", formData.product_name);
        data.append("category_id", formData.category_id);
        data.append("subcategory_id", formData.subcategory_id);
        data.append("product_code", formData.product_code);
        data.append("price", formData.regular_price);
        data.append("discount_price", formData.discount_price);
        data.append("stock", formData.stock);
        data.append("short_description", formData.short_description);
        data.append("description", formData.full_description); // PHP তে full_description -> description
        data.append("tags", formData.tags);
        data.append("delivery_charge", formData.delivery_charge);
        
        // size_options JSON stringify করে পাঠানো
        data.append("size_options", JSON.stringify(formData.size_options));

        // 🛑 বিদ্যমান অন্যান্য ইমেজের পাথ JSON করে পাঠানো
        data.append("existing_other_images", JSON.stringify(formData.existing_other_images));

        // 🛑 নতুন মেইন ইমেজ ফাইল
        if (newMainImageFile) {
            data.append("main_image_file", newMainImageFile);
        }

        // 🛑 নতুন অন্যান্য ইমেজ ফাইল (যদি থাকে)
        if (newOtherImageFiles.length > 0) {
            newOtherImageFiles.forEach((file) => {
                // PHP তে অ্যারে হিসেবে ধরার জন্য এটি ব্যবহার করা হয়
                data.append("new_other_images[]", file); 
            });
        }
        
        try {
            const response = await axios.post(PRODUCT_API, data, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.data.success) {
                setMessage(response.data.message || "Product updated successfully!");
                setError("");
                // সফল আপডেটের পরে মেইন ইমেজ পাথ এবং নতুন ফাইল স্টেট আপডেট করা
                setFormData(prev => ({ 
                    ...prev, 
                    main_image_path: response.data.main_image_path || prev.main_image_path,
                }));
                setNewMainImageFile(null);
                setNewOtherImageFiles([]);
                
                // সফলতার পর এডমিন ড্যাশবোর্ডে ফিরে যাওয়া
                setTimeout(() => navigate('/admin/products'), 2000); 

            } else {
                setError(response.data.error || "Failed to update product.");
                setMessage("");
            }
        } catch (err) {
            console.error("Update error:", err.response || err);
            setError(`Error updating product: ${err.message}. Check Network tab.`);
        } finally {
            setLoading(false);
        }
    };
    
    if (loading && !formData.product_name) {
        return <div className="loading-state">Loading product data...</div>;
    }

    if (error && !loading) {
        return <div className="error-state">Error: {error}</div>;
    }

    // 💡 রেন্ডারিং লজিক (ProductUpdate Form)
    return (
        <div className="admin-form-container">
            <h2>Edit Product: {formData.product_name || `ID ${productId}`}</h2>
            <p className="form-info-message">Note: Image paths are stored relative to the project root.</p>

            {message && <div className="success-message">{message}</div>}
            {error && <div className="error-message">{error}</div>}
            
            <form onSubmit={handleSubmit} className="product-form" encType="multipart/form-data">
                
                {/* --- Product Details Section --- */}
                <div className="form-section">
                    <h3>Product Details</h3>
                    <div className="form-group">
                        <label>Product Name <span className="required">*</span></label>
                        <input type="text" name="product_name" value={formData.product_name} onChange={handleChange} required />
                    </div>
                    
                    <div className="form-group">
                        <label>Category <span className="required">*</span></label>
                        <select name="category_id" value={formData.category_id} onChange={handleChange} required>
                            <option value="">Select Category</option>
                            {allCategories.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.category_name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Subcategory</label>
                        <select name="subcategory_id" value={formData.subcategory_id} onChange={handleChange}>
                            <option value="">No Subcategory</option>
                            {subcategories.map(sub => (
                                <option key={sub.id} value={sub.id}>{sub.subcategory_name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Product Code (SKU)</label>
                        <input type="text" name="product_code" value={formData.product_code} onChange={handleChange} />
                    </div>
                </div>

                {/* --- Price & Stock Section --- */}
                <div className="form-section">
                    <h3>Pricing & Stock</h3>
                    <div className="form-group">
                        <label>Regular Price <span className="required">*</span></label>
                        <input type="number" name="regular_price" value={formData.regular_price} onChange={handleChange} step="0.01" min="0.01" required />
                    </div>
                    
                    <div className="form-group">
                        <label>Discount Price</label>
                        <input type="number" name="discount_price" value={formData.discount_price} onChange={handleChange} step="0.01" min="0" max={formData.regular_price || 0} />
                        {formData.discount_price && <small className="discount-info">Discount: {formData.discount_percentage}%</small>}
                    </div>

                    <div className="form-group">
                        <label>Stock Quantity <span className="required">*</span></label>
                        <input type="number" name="stock" value={formData.stock} onChange={handleChange} min="0" required />
                    </div>
                    
                    <div className="form-group">
                        <label>Delivery Charge</label>
                        <input type="number" name="delivery_charge" value={formData.delivery_charge} onChange={handleChange} step="0.01" min="0" />
                    </div>
                </div>

                {/* --- Description & Tags Section --- */}
                <div className="form-section">
                    <h3>Description & Other</h3>
                    <div className="form-group">
                        <label>Short Description <span className="required">*</span></label>
                        <textarea name="short_description" value={formData.short_description} onChange={handleChange} required rows="3"></textarea>
                    </div>

                    <div className="form-group">
                        <label>Full Description</label>
                        <textarea name="full_description" value={formData.full_description} onChange={handleChange} rows="6"></textarea>
                    </div>

                    <div className="form-group">
                        <label>Tags (Comma separated)</label>
                        <input type="text" name="tags" value={formData.tags} onChange={handleChange} />
                    </div>
                </div>
                
                {/* --- Size Options Section --- */}
                <div className="form-section">
                    <h3>Size Options</h3>
                    <div className="size-options-container">
                        {AVAILABLE_SIZES.map(size => (
                            <label key={size} className="size-checkbox-label">
                                <input
                                    type="checkbox"
                                    value={size}
                                    checked={formData.size_options.includes(size)}
                                    onChange={handleSizeChange}
                                />
                                {size}
                            </label>
                        ))}
                    </div>
                </div>
                
                {/* --- Image Section --- */}
                <div className="form-section">
                    <h3>Images (Current & Replace)</h3>
                    
                    {/* Main Image Update */}
                    <div className="form-group image-upload-group">
                        <label>Main Image (New File)</label>
                        <input type="file" name="main_image_file" onChange={handleMainImageChange} accept="image/*" />
                        <small>{newMainImageFile ? `New File: ${newMainImageFile.name}` : `Current Path: ${formData.main_image_path}`}</small>
                        <div className="current-image-preview">
                            {(formData.main_image_path && !newMainImageFile) && (
                                <img src={`${IMAGE_ROOT_URL}${formData.main_image_path}`} alt="Current Main" />
                            )}
                            {newMainImageFile && (
                                <img src={URL.createObjectURL(newMainImageFile)} alt="New Main Preview" />
                            )}
                        </div>
                    </div>

                    {/* Other Images Update (Existing) */}
                    <div className="form-group image-upload-group">
                        <label>Existing Other Images (Remove)</label>
                        <div className="other-images-preview">
                            {formData.existing_other_images.map((path, index) => (
                                <div key={index} className="image-preview-item">
                                    <img src={`${IMAGE_ROOT_URL}${path}`} alt={`Other ${index}`} />
                                    <button type="button" className="remove-image-btn" onClick={() => removeExistingOtherImage(index)}>
                                        <FaTimes />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                    
                    {/* Other Images Update (New) */}
                    <div className="form-group image-upload-group">
                        <label>Add New Other Images (Max {MAX_OTHER_IMAGES - formData.existing_other_images.length} more)</label>
                        <input 
                            type="file" 
                            name="new_other_images[]" 
                            onChange={handleOtherImagesChange} 
                            accept="image/*" 
                            multiple
                            disabled={formData.existing_other_images.length + newOtherImageFiles.length >= MAX_OTHER_IMAGES}
                        />
                        <div className="other-images-preview">
                            {newOtherImageFiles.map((file, index) => (
                                <div key={`new-${index}`} className="image-preview-item new-file-preview">
                                    <img src={URL.createObjectURL(file)} alt={`New Other ${index}`} />
                                    <button type="button" className="remove-image-btn" onClick={() => removeNewOtherImage(index)}>
                                        <FaTimes />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* --- Submit Button --- */}
                <button type="submit" className="submit-btn" disabled={loading}>
                    {loading ? "Updating Product..." : "Update Product"}
                </button>
            </form>
        </div>
    );
}