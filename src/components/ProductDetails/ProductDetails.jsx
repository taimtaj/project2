import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  FaSpinner,
  FaStar,
  FaShoppingCart,
  FaBolt,
  FaTimes,
  FaArrowLeft,
  FaShareAlt,
} from "react-icons/fa";
import ProductCard from "../Shared/ProductCard/ProductCard";
import "./ProductDetails.css";

const BASE = "http://localhost/project2/";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [mainImage, setMainImage] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [loading, setLoading] = useState(true);
  const [zoom, setZoom] = useState(false);

  const imgPath = useCallback(
    (p) => (!p ? "/placeholder.png" : p.startsWith("http") ? p : `${BASE}uploads/${p}`),
    []
  );

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`${BASE}backend/Product/ProductGet.php?id=${id}`);
        const data = await res.json();
        if (data?.product_name) {
          setProduct(data);
          setMainImage(imgPath(data.images?.[0]));
          setSelectedSize(data.size_options?.[0] || "");
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    })();
  }, [id, imgPath]);

  useEffect(() => {
    document.body.style.overflow = zoom ? "hidden" : "auto";
  }, [zoom]);

  const addToCart = (silent = false) => {
    if (!product || product.stock <= 0) return false;

    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const price =
      product.discount_price > 0 && product.discount_price < product.regular_price
        ? product.discount_price
        : product.regular_price;

    const exist = cart.find(
      (i) => i.id === product.id && i.selectedSize === selectedSize
    );

    if (exist) exist.quantity += 1;
    else {
      cart.push({
        id: product.id,
        product_name: product.product_name,
        current_price: parseFloat(price),
        main_image: product.images?.[0],
        selectedSize,
        quantity: 1,
      });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("cart-updated"));
    if (!silent) navigator.vibrate?.(30);
    return true;
  };

  if (loading)
    return (
      <div className="loader-screen">
        <FaSpinner className="spinner" />
      </div>
    );

  return (
    <div className="modern-pd-wrapper">
      {/* Mobile Header */}
      <div className="mobile-nav-header glass">
        <button onClick={() => navigate(-1)}>
          <FaArrowLeft />
        </button>
        <span>Product</span>
        <button>
          <FaShareAlt />
        </button>
      </div>

      <div className="pd-layout-container">
        {/* IMAGE */}
        <div className="pd-visual-box">
          <div className="main-stage" onClick={() => setZoom(true)}>
            <img src={mainImage} alt={product.product_name} />
            {product.discount_price > 0 && (
              <span className="premium-tag">SALE</span>
            )}
          </div>

          <div className="thumb-strip">
            {product.images?.map((img, i) => {
              const full = imgPath(img);
              return (
                <div
                  key={i}
                  className={`thumb-card ${mainImage === full ? "active" : ""}`}
                  onClick={() => setMainImage(full)}
                >
                  <img src={full} alt="thumb" />
                </div>
              );
            })}
          </div>
        </div>

        {/* INFO */}
        <div className="pd-detail-box">
          <h1 className="ultra-title">{product.product_name}</h1>

          <div className="pd-pricing shimmer">
            <span className="new-price">
              ৳{product.discount_price || product.regular_price}
            </span>
            {product.discount_price > 0 && (
              <span className="old-price">৳{product.regular_price}</span>
            )}
          </div>

          <div className="quick-stats">
            <div className="stat">
              <FaStar /> 4.9
            </div>
            <div className={`stat ${product.stock > 0 ? "stock-in" : "stock-out"}`}>
              {product.stock > 0 ? "In Stock" : "Out of Stock"}
            </div>
          </div>

          <p className="modern-short-desc">{product.short_description}</p>

          {product.size_options?.length > 0 && (
            <div className="size-section">
              <label>Size</label>
              <div className="size-grid">
                {product.size_options.map((s) => (
                  <button
                    key={s}
                    className={selectedSize === s ? "selected" : ""}
                    onClick={() => setSelectedSize(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="action-grid desktop-only">
            <button className="btn-secondary" onClick={() => addToCart()}>
              <FaShoppingCart /> Add to Cart
            </button>
            <button
              className="btn-primary"
              onClick={() => addToCart(true) && navigate("/checkout")}
            >
              <FaBolt /> Buy Now
            </button>
          </div>
        </div>
      </div>

      {/* DESCRIPTION */}
      <div className="full-details-area">
        <h3 className="section-label">Details</h3>
        <div className="description-content">{product.full_description}</div>
      </div>

      {/* RELATED */}
      <div className="related-products-area">
        <h3 className="section-label center">You May Also Like</h3>
        <ProductCard />
      </div>

      {/* MOBILE CTA */}
      <div className="mobile-footer-actions">
        <button className="m-btn-cart" onClick={() => addToCart()}>
          Add to Cart
        </button>
        <button
          className="m-btn-buy"
          onClick={() => addToCart(true) && navigate("/checkout")}
        >
          Buy Now
        </button>
      </div>

      {/* ZOOM */}
      {zoom && (
        <div className="fullscreen-zoom" onClick={() => setZoom(false)}>
          <FaTimes className="close-zoom" />
          <img src={mainImage} alt="zoom" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}
