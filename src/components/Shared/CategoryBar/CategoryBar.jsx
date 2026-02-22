import React, { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaBars, FaChevronRight, FaTimes, FaLayerGroup } from "react-icons/fa";
import { HiOutlineViewGrid } from "react-icons/hi"; // Modern Icon
import "./CategoryBar.css";

export default function CategoryBar() {
  const [cats, setCats] = useState([]);
  const [activeCat, setActiveCat] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Fetching data from your PHP backend
    fetch("http://localhost/project2/backend/Admin/manage_categories/get_categories.php")
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setCats(d.categories);
      })
      .catch(err => console.error("Error fetching categories:", err));
  }, []);

  // Body scroll lock logic
  useEffect(() => {
    if (sidebarOpen || activeCat) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
  }, [sidebarOpen, activeCat]);

  // Slicing categories for the main bar
  const mainCats = cats.slice(0, 7);
  const moreCats = cats.slice(7);

  const handleSubClick = (slug) => {
    setActiveCat(null);
    setSidebarOpen(false);
    navigate(`/?category=${slug}`); // Product show koranor jonno query param
  };

  return (
    <nav className="modern-cat-nav">
      <div className="container-fluid">
        <div className="cat-wrapper">
          
          {/* ALL CATEGORIES BUTTON */}
          <button className="all-trigger" onClick={() => setSidebarOpen(true)}>
            <FaBars className="icon-pulse" />
            <span>ALL</span>
          </button>

          {/* MAIN GRID */}
          <div className="main-cat-grid">
            {mainCats.map((cat) => (
              <div
                key={cat.id}
                className={`grid-item ${activeCat?.id === cat.id ? "active" : ""}`}
                onClick={() => setActiveCat(cat)}
              >
                <span className="cat-name">{cat.category_name}</span>
                <FaChevronRight className="drop-arrow" />
              </div>
            ))}

            {moreCats.length > 0 && (
              <div 
                className="grid-item more-item" 
                onClick={() => setActiveCat({ more: true, category_name: "More Categories" })}
              >
                <span>More</span>
                <HiOutlineViewGrid />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SUB-CATEGORY MODAL / OVERLAY */}
      {activeCat && (
        <div className="glass-overlay" onClick={() => setActiveCat(null)}>
          <div className="sub-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{activeCat.category_name}</h3>
              <button className="close-circle" onClick={() => setActiveCat(null)}>
                <FaTimes />
              </button>
            </div>
            
            <div className="modal-body">
              <p className="hint-text">Select a sub-category to view products</p>
              <div className="sub-grid">
                {(activeCat.more ? moreCats : activeCat.subcategories || []).map((sub, idx) => (
                  <div 
                    key={idx} 
                    className="sub-card"
                    onClick={() => handleSubClick(sub.slug)}
                  >
                    <div className="card-dot"></div>
                    {sub.subcategory_name || sub.category_name}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FULL SIDEBAR */}
      <div className={`mega-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <div className="brand-box">
            <FaLayerGroup /> <span>Categories</span>
          </div>
          <FaTimes className="close-side" onClick={() => setSidebarOpen(false)} />
        </div>
        
        <div className="sidebar-content">
          {cats.map((cat) => (
            <details key={cat.id} className="side-details">
              <summary>
                {cat.category_name}
                <FaChevronRight className="sum-arrow" />
              </summary>
              <div className="side-subs">
                {cat.subcategories?.map((sub) => (
                  <Link 
                    key={sub.id} 
                    to={`/?category=${sub.slug}`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    {sub.subcategory_name}
                  </Link>
                ))}
              </div>
            </details>
          ))}
        </div>
      </div>

      {sidebarOpen && <div className="dark-backdrop" onClick={() => setSidebarOpen(false)} />}
    </nav>
  );
}