//@ts-nocheck
import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { getOrders } from '../services/api';
import OrderDetails from './OrderDetails';
import moment from 'moment';
import ProductHeader from './ProductHeader';
import Footer from './Footer';
import { Loader2 } from 'lucide-react'; // For spinner

interface Order {
  customerName: string;
  phoneNumber: string;
  address: string;
  orderId: string;
  orderDate: string;
  quantity: number;
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  paymentMode: string;
  deliveryCharges: number;
  discount: number;
  review: boolean;
  rating: number | null;
  codCharges: number | null;
  couponDiscount: number | null;
  deliveryMode: string;
  expectedDeliveryDate: string | null;
  trackingId: string | null;
  totalMrp: number;
  actualDeliveryCharges: number;
  plateformFee: number;
  displayImages: string[];
  bgColor: string;
  color: string;
  deliveryDate: string;
}

interface MyOrderProps {
  onBack: () => void;
}

const MyOrder: React.FC<MyOrderProps> = ({ onBack }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getOrders();
        setOrders(data);
      } catch (err: any) {
        console.error('Error fetching orders:', err);
        setError(err.message || 'Failed to load orders');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const handleOrderClick = (orderId: string) => {
    setSelectedOrderId(orderId);
  };

  const handleBackToOrders = () => {
    setSelectedOrderId(null);
  };

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Loader2 className="animate-spin" size={50} />
        <p style={{ marginTop: 10 }}>Loading your orders...</p>
      </div>
    );
  }

  if (error) {
    return (
      <>
        <ProductHeader />
        <main style={{ minHeight: '70vh', padding: '20px', textAlign: 'center' }}>
          <p style={{ color: 'red' }}>{error}</p>
          <button onClick={() => window.location.reload()}>Retry</button>
        </main>
        <Footer />
      </>
    );
  }

  if (selectedOrderId) {
    return <OrderDetails orderId={selectedOrderId} onBack={handleBackToOrders} />;
  }

  return (
    <>
      <ProductHeader />
      <div className="my-order-container">
        <div className="order-detail-sticky-header">
          <button className="order-detail-back-button" onClick={onBack}>
            <ArrowLeft size={20} />
          </button>
          <h1 className="order-detail-header-title">My Order</h1>
        </div>

        <main className="main-content">
          {orders.length === 0 ? (
            <div className="empty-state">
              <h3>No orders yet</h3>
              <p>When you place orders, they'll appear here</p>
            </div>
          ) : (
            <div className="items-list">
              {orders.map((order) => (
                <div
                  key={order.orderId}
                  className="item-card clickable"
                  onClick={() => handleOrderClick(order.orderId)}
                >
                  <div className="item-details">
                    <h3 className="item-name">Order #{order.orderId}</h3>
                    <div className="order-meta">
                      <span className="order-date">{moment(order.orderDate).format('MMM D, YYYY')}</span>
                      <span className={`order-status ${order.orderStatus.toLowerCase()}`}>
                        {order.orderStatus}
                      </span>
                    </div>
                    <div className="item-info">
                      <span className="quantity">Quantity: {order.quantity}</span>
                      <span className="price">₹{order.totalAmount.toFixed(2)}</span>
                    </div>
                    <div className="payment-info">
                      <span className={`payment-status ${order.paymentStatus.toLowerCase()}`}>
                        Payment: {order.paymentStatus}
                      </span>
                      <span className="payment-mode">{order.paymentMode.toUpperCase()}</span>
                    </div>
                    {!order.review && (
                      <button className="review-button" onClick={() => handleOrderClick(order.orderId)}>
                        View Details
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
      <Footer />
    </>
  );
};

export default MyOrder;
