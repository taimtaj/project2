// C:\React Project\project2\src\components\Admin\Product\ProductDelete\ProductDelete.jsx (সংশোধিত)
import React, { useState } from 'react';
import axios from 'axios';
import { FaTrash } from 'react-icons/fa';
import './ProductDelete.css'; 

const BASE_URL = "http://localhost/project2/backend";
const API_PRODUCT_DELETE = `${BASE_URL}/Product/ProductDelete.php`;

const ProductDelete = ({ productId, productName, onDeleteSuccess }) => {
    const [isDeleting, setIsDeleting] = useState(false);
    const [error, setError] = useState(null);

    const handleDelete = async () => {
        if (!window.confirm(`আপনি কি নিশ্চিত যে আপনি প্রোডাক্ট ID ${productId}: "${productName}" ডিলিট করতে চান? এই প্রক্রিয়াটি ফিরিয়ে আনা যাবে না।`)) {
            return;
        }

        setIsDeleting(true);
        setError(null);

        // 🛑 ফিক্স: DELETE এর পরিবর্তে POST ব্যবহার করা এবং FormData পাঠানো
        const formData = new FormData();
        formData.append('product_id', productId);

        try {
            // axios.post ব্যবহার করা হয়েছে যাতে PHP ফাইলটি $_POST থেকে ডেটা নিতে পারে
            const response = await axios.post(API_PRODUCT_DELETE, formData); 

            if (response.data.success) {
                alert(`Product ID ${productId} successfully deleted!`);
                if (onDeleteSuccess) {
                    onDeleteSuccess(productId);
                }
            } else {
                setError(response.data.message || "Failed to delete product.");
                alert(`Deletion Failed: ${response.data.message || 'Unknown error'}`);
            }
        } catch (err) {
            console.error("Deletion error:", err);
            setError("Error: Could not connect to the server or API endpoint.");
            alert("Error: Could not complete deletion due to a network or server issue.");
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <button
            className="action-btn delete-btn"
            title="Delete"
            onClick={handleDelete}
            disabled={isDeleting}
            style={{ 
                opacity: isDeleting ? 0.6 : 1, 
                cursor: isDeleting ? 'not-allowed' : 'pointer' 
            }}
        >
            <FaTrash />
            {isDeleting && <span>...</span>} 
        </button>
    );
};

export default ProductDelete;