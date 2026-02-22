// C:\React Project\project2\src\components\Admin\Orders\OrderList.jsx
import React, { useEffect, useState } from "react";
import "./OrderList.css";

export default function OrderList({ onOrderCountChange }) { // Callback passed from AdminDashboard
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);

  // ✅ Fetch Orders and update pending count
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost/project2/backend/Orders/GetOrders.php");
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setOrders(data);

      // Update notification badge for pending orders
      if (onOrderCountChange) {
        const pendingCount = data.filter(o => o.order_status === "Pending").length;
        onOrderCountChange(pendingCount);
      }
    } catch (err) {
      console.error("Fetch Orders Error:", err);
      alert("Failed to fetch orders: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // ✅ Update order status with real-time badge update
  const updateOrderStatus = async (id, status) => {
    setOrders(prev => {
      const updatedOrders = prev.map(o => o.id === id ? { ...o, order_status: status } : o);

      if (onOrderCountChange) {
        const pendingCount = updatedOrders.filter(o => o.order_status === "Pending").length;
        onOrderCountChange(pendingCount);
      }

      return updatedOrders;
    });

    try {
      const res = await fetch("http://localhost/project2/backend/Orders/update_order_status.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const data = await res.json();
      if (!data.success) fetchOrders(); // fallback
    } catch (err) {
      console.error(err);
      fetchOrders(); // fallback on network error
    }
  };

  // ✅ Update payment status
  const updatePaymentStatus = async (id, payment_status) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, payment_status } : o));

    try {
      const res = await fetch("http://localhost/project2/backend/Orders/update_payment_status.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, payment_status }),
      });
      const data = await res.json();
      if (!data.success) fetchOrders();
    } catch (err) {
      console.error(err);
      fetchOrders();
    }
  };

  // ✅ Delete order with badge update
  const deleteOrder = async (id) => {
    if (!window.confirm("Are you sure to delete this order? This action cannot be undone.")) return;

    try {
      const res = await fetch("http://localhost/project2/backend/Cart/delete_order.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();

      if (data.success) {
        setOrders(prev => {
          const updatedOrders = prev.filter(o => o.id !== id);
          if (onOrderCountChange) {
            const pendingCount = updatedOrders.filter(o => o.order_status === "Pending").length;
            onOrderCountChange(pendingCount);
          }
          return updatedOrders;
        });
      } else alert("Delete failed: " + (data.message || "unknown"));
    } catch (err) {
      console.error(err);
      alert("Delete network error.");
    }
  };

  const toggleExpand = (id) => setExpandedOrder(prev => (prev === id ? null : id));

  const sortedOrders = [...orders].sort((a, b) => a.id - b.id);

  return (
    <div className="order-list-root">
      <h2>📦 Orders</h2>

      {loading ? (
        <p className="loading">Loading orders…</p>
      ) : sortedOrders.length === 0 ? (
        <p className="no-orders">No orders found.</p>
      ) : (
        <table className="orders-summary-table">
          <thead>
            <tr>
              <th>Order #</th>
              <th>Customer</th>
              <th>Items Total</th>
              <th>Delivery</th>
              <th>Service</th>
              <th>Total</th>
              <th>Order Status</th>
              <th>Payment Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedOrders.map(o => (
              <React.Fragment key={o.id}>
                <tr
                  className={`order-row ${o.order_status === 'Cancelled' ? 'row-cancelled' : ''}`}
                  onClick={() => toggleExpand(o.id)}
                >
                  <td>#{o.id}</td>
                  <td>{o.customer_name}</td>
                  <td>৳{parseFloat(o.items_total || o.total_amount || 0).toFixed(2)}</td>
                  <td>৳{parseFloat(o.delivery_charge || 0).toFixed(2)}</td>
                  <td>৳{parseFloat(o.service_charge || 0).toFixed(2)}</td>
                  <td>৳{parseFloat(o.total_price || 0).toFixed(2)}</td>
                  <td>
                    <select
                      value={o.order_status}
                      onClick={e => e.stopPropagation()}
                      onChange={e => updateOrderStatus(o.id, e.target.value)}
                    >
                      <option>Pending</option>
                      <option>Processing</option>
                      <option>Shipped</option>
                      <option>Delivered</option>
                      <option>Cancelled</option>
                    </select>
                  </td>
                  <td>
                    <select
                      value={o.payment_status}
                      onClick={e => e.stopPropagation()}
                      onChange={e => updatePaymentStatus(o.id, e.target.value)}
                    >
                      <option>Pending</option>
                      <option>Completed</option>
                      <option>Failed</option>
                      <option>Refunded</option>
                    </select>
                  </td>
                  <td>
                    <button onClick={e => { e.stopPropagation(); deleteOrder(o.id); }}>Delete</button>
                  </td>
                </tr>

                {expandedOrder === o.id && (
                  <tr className="details-row">
                    <td colSpan="9">
                      <div className="details-box">
                        <div className="info">
                          <b>Email:</b> {o.customer_email || "N/A"} &nbsp; | &nbsp;
                          <b>Phone:</b> {o.phone || "N/A"} <br />
                          <b>Address:</b> {o.address || ""}, {o.city || ""}, {o.postal_code || ""} <br />
                          <b>Note:</b> {o.note || "N/A"}
                        </div>

                        <table className="inner-table">
                          <thead>
                            <tr>
                              <th>Product</th>
                              <th>Qty</th>
                              <th>Price</th>
                              <th>Line Total</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(o.items || []).map((item, idx) => (
                              <tr key={idx}>
                                <td>{item.product_name}</td>
                                <td>{item.quantity}</td>
                                <td>৳{parseFloat(item.price).toFixed(2)}</td>
                                <td>৳{(parseFloat(item.price) * parseInt(item.quantity || 1)).toFixed(2)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
