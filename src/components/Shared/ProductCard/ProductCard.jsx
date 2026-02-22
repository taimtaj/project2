// C:\React Project\project2\src\components\Shared\ProductCard\ProductCard.jsx

import React, { useEffect, useState, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FaShoppingCart, FaWarehouse, FaHeart } from "react-icons/fa";
import "./ProductCard.css";

const truncateText = (text, maxLength) => {
  if (!text) return "";
  return text.length <= maxLength ? text : text.substring(0, maxLength) + "...";
};

const formatPrice = (price) => `৳${parseFloat(price).toLocaleString()}`;

export default function ProductCard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wishlistToast, setWishlistToast] = useState("");
  const [searchParams] = useSearchParams();
  const categorySlug = searchParams.get("category");

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    let apiUrl = "http://localhost/project2/backend/Product/ProductShow.php";
    if (categorySlug) apiUrl = `${apiUrl}?category=${categorySlug}`;

    try {
      const res = await fetch(apiUrl);
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setTimeout(() => setLoading(false), 500);
    }
  }, [categorySlug]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleAddToCart = (product, e) => {
    e.preventDefault();
    e.stopPropagation();

    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    const size = product.size_options?.[0] || "N/A";
    const existing = cart.find(
      (item) => item.id === product.id && item.selectedSize === size
    );

    if (!existing) {
      cart.push({ ...product, quantity: 1, selectedSize: size });
    } else {
      existing.quantity += 1;
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("cart-updated"));
  };

  // ❤️ Wishlist
  const handleWishlist = (product, e) => {
    e.preventDefault();
    e.stopPropagation();

    let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
    const exists = wishlist.find((item) => item.id === product.id);

    if (exists) {
      wishlist = wishlist.filter((item) => item.id !== product.id);
      setWishlistToast("Removed from wishlist 💔");
    } else {
      wishlist.push(product);
      setWishlistToast("Added to wishlist ❤️");
    }

    localStorage.setItem("wishlist", JSON.stringify(wishlist));
    window.dispatchEvent(new Event("wishlist-updated"));

    setTimeout(() => setWishlistToast(""), 1800);
  };

  const isWishlisted = (id) => {
    const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
    return wishlist.some((item) => item.id === id);
  };

  if (loading) return <div className="loading-placeholder">Loading Products...</div>;

  return (
    <>
      <div className="product-responsive-grid">
        {products.map((p) => {
          const regularPrice = parseFloat(p.regular_price) || 0;
          const discountPrice = parseFloat(p.discount_price) || 0;
          const hasDiscount = discountPrice > 0 && discountPrice < regularPrice;
          const finalPrice = hasDiscount ? discountPrice : regularPrice;
          const discountPercent = hasDiscount
            ? Math.round(((regularPrice - discountPrice) / regularPrice) * 100)
            : 0;
          const stockCount = parseInt(p.stock) || 0;

          return (
            <div className="premium-card" key={p.id}>
              {discountPercent > 0 && (
                <div className="discount-strip">{discountPercent}% OFF</div>
              )}

              <div
                className={`wishlist-btn ${isWishlisted(p.id) ? "active" : ""}`}
                onClick={(e) => handleWishlist(p, e)}
              >
                <FaHeart />
              </div>

              <div className="image-container">
                <Link to={`/product/${p.id}`}>
                  <img
                    src={p.main_image || "/placeholder.png"}
                    alt={p.product_name}
                    className="main-img"
                  />
                </Link>
              </div>

              <div className="info-container">
                <div className="stock-tag">
                  <FaWarehouse /> {stockCount} IN STOCK
                </div>

                <Link to={`/product/${p.id}`} className="name-link">
                  <h4 className="p-name">
                    {truncateText(p.product_name, 25)}
                  </h4>
                </Link>

                <div className="footer-row">
                  <div className="price-box">
                    <span className="current-p">{formatPrice(finalPrice)}</span>
                    {hasDiscount && (
                      <span className="old-p">
                        {formatPrice(regularPrice)}
                      </span>
                    )}
                  </div>

                  <button
                    className="cart-mini-btn"
                    onClick={(e) => handleAddToCart(p, e)}
                    disabled={stockCount <= 0}
                  >
                    <FaShoppingCart />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {wishlistToast && (
        <div className="wishlist-toast">{wishlistToast}</div>
      )}
    </>
  );
}
