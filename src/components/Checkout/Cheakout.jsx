// C:\React Project\project2\src\components\Checkout\Cheakout.jsx

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Cheakout.css";

// ✅ ইমেজের জন্য ইউটিলিটি ফাংশন (কোনো পরিবর্তন নেই)
const PROJECT_BASE_URL = 'http://localhost/project2/'; 

const getFullImagePath = (imagePath) => {
    if (!imagePath || imagePath === "undefined") return "/placeholder.png"; 
    if (imagePath.startsWith("http")) {
        return imagePath.replace(/\\/g, "/"); 
    }
    let cleanedPath = imagePath.replace(/\\/g, '/');
    cleanedPath = cleanedPath.replace('backend/uploads/', 'uploads/');
    cleanedPath = cleanedPath.replace('backend/', '');
    if (!cleanedPath.toLowerCase().includes('uploads/')) {
        cleanedPath = `uploads/${cleanedPath}`;
    }
    return `${PROJECT_BASE_URL}${cleanedPath}`; 
};
// -------------------------------------------

export default function Checkout() {
    const navigate = useNavigate();
    const [cartItems, setCartItems] = useState([]);
    const [formData, setFormData] = useState({
        name: "", email: "", phone: "", address: "", city: "", postal_code: "",
        payment_method: "COD", note: ""
    });
    const [deliveryLocation, setDeliveryLocation] = useState("dhaka");
    const [addServiceCharge, setAddServiceCharge] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // কার্ট ডেটা লোড করা
        setCartItems(JSON.parse(localStorage.getItem("cart")) || []);
    }, []);

    // ডেটা ফ্লোট/নাম্বার নিশ্চিত করা হয়েছে
    const subtotal = cartItems.reduce(
        (acc, item) => acc + (parseFloat(item.discount_price || item.regular_price) || 0) * (parseInt(item.quantity) || 0), 0); 
    const deliveryCharge = deliveryLocation === "dhaka" ? 60.00 : 120.00;
    const serviceCharge = addServiceCharge ? 50.00 : 0.00;
    const total = subtotal + deliveryCharge + serviceCharge;

    const handleChange = (e) =>
        setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name || !formData.phone || !formData.address) {
            alert("⚠️ Please fill required fields!");
            return;
        }

        if (cartItems.length === 0) {
            alert("🛒 Your cart is empty!");
            return;
        }

        const orderData = {
            customer: {
                ...formData,
                delivery_location: deliveryLocation,
                // ✅ রিয়্যাক্ট থেকে সার্ভিসে পাঠানোর জন্য subtotal এবং serviceCharge পাঠানো হচ্ছে
                subtotal_amount: subtotal, // This is 'total_amount' in DB logic
                service_charge: serviceCharge,
            },
            cart: cartItems
        };

        setLoading(true);

        try {
            // 🛑 ফিক্সড: সঠিক API Endpoint ব্যবহার করা হয়েছে 🛑
            const res = await fetch("http://localhost/project2/backend/Cart/checkout.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(orderData)
            });

            if (!res.ok) {
                // সার্ভার স্ট্যাটাস কোড (যেমন 500) সহ এরর থ্রো করবে
                const errorText = await res.text();
                throw new Error(`Server Error: ${res.status} - ${errorText}`);
            }

            const data = await res.json();

            if (data.success) {
                alert("✅ Order placed successfully! Order ID: " + data.order_id);
                localStorage.removeItem("cart");
                // কার্ট আইকন আপডেট করার জন্য ইভেন্ট ডিসপ্যাচ করা
                window.dispatchEvent(new Event("order-placed")); 
                navigate("/thank-you");
            } else {
                alert("❌ Order failed: " + (data.error || "Unknown error"));
            }
        } catch (err) {
            console.error("Order Error:", err);
            alert("⚠️ Network Error! Please check your server connection and PHP logs. Details: " + err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="checkout-page">
            <h2>🛒 Checkout</h2>
            <div className="checkout-container">
                <form onSubmit={handleSubmit} className="checkout-form">
                    {/* ... Form Fields (No change needed) ... */}
                    <input name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} required />
                    <input name="email" placeholder="Email (Optional)" value={formData.email} onChange={handleChange} />
                    <input name="phone" placeholder="Phone" value={formData.phone} onChange={handleChange} required />
                    <input name="address" placeholder="Address" value={formData.address} onChange={handleChange} required />
                    <input name="city" placeholder="City" value={formData.city} onChange={handleChange} />
                    <input name="postal_code" placeholder="Postal Code" value={formData.postal_code} onChange={handleChange} />

                    <div className="delivery-options">
                        <label>
                            <input type="radio" value="dhaka" checked={deliveryLocation === "dhaka"} onChange={(e) => setDeliveryLocation(e.target.value)} />
                            Inside Dhaka (৳60)
                        </label>
                        <label>
                            <input type="radio" value="outside" checked={deliveryLocation === "outside"} onChange={(e) => setDeliveryLocation(e.target.value)} />
                            Outside Dhaka (৳120)
                        </label>
                    </div>

                    <label className="service-charge">
                        <input type="checkbox" checked={addServiceCharge} onChange={(e) => setAddServiceCharge(e.target.checked)} />
                        Add optional service charge (৳50)
                    </label>

                    <select name="payment_method" value={formData.payment_method} onChange={handleChange}>
                        <option value="COD">Cash on Delivery</option>
                        <option value="Online">Online Payment</option>
                    </select>

                    <textarea name="note" placeholder="Order Note (Optional)" value={formData.note} onChange={handleChange} />
                    <button type="submit" disabled={loading}>
                        {loading ? "Placing Order..." : "Place Order"}
                    </button>
                </form>

                <div className="order-summary">
                    {/* ... Order Summary Content (No change needed) ... */}
                    <h3>🧾 Order Summary</h3>
                    {cartItems.map((item, idx) => (
                        <div key={idx} className="order-item">
                            <img 
                                src={getFullImagePath(item.main_image)} 
                                alt={item.product_name} 
                                className="order-item-image"
                                onError={(e) => (e.target.src = "/placeholder.png")}
                            />
                            <div className="item-details-text">
                                <span>
                                    {item.product_name} 
                                    {item.selectedSize && <small> ({item.selectedSize})</small>}
                                </span>
                                <span className="item-quantity"> × {item.quantity} </span>
                            </div>
                            <span className="item-total">
                                ৳{((parseFloat(item.discount_price || item.regular_price) || 0) * (parseInt(item.quantity) || 0)).toFixed(2)}
                            </span>
                        </div>
                    ))}
                    <hr />
                    <p>Subtotal (Total Amount): ৳{subtotal.toFixed(2)}</p>
                    <p>Delivery Charge: ৳{deliveryCharge.toFixed(2)}</p>
                    <p>Service Charge: ৳{serviceCharge.toFixed(2)}</p>
                    <h4>Total Price: ৳{total.toFixed(2)}</h4>
                </div>
            </div>
        </div>
    );
}