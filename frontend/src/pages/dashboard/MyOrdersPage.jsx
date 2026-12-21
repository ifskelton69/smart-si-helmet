import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import api, { getApiError } from '../../api/client';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/orders/my-orders')
      .then(({ data }) => setOrders(data.orders || []))
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading orders..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">My Orders</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            View demo purchase records and assigned helmet serial numbers.
          </p>
        </div>
        <Link to="/checkout" className="btn-primary !py-2 text-xs">
          New Order
        </Link>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="card p-10 text-center space-y-3">
          <ShoppingBag className="h-8 w-8 text-slate-400 dark:text-slate-600 mx-auto" />
          <p className="text-sm text-slate-600 dark:text-slate-400">You have not placed any orders yet.</p>
          <Link to="/checkout" className="btn-primary">
            Order Smart SI Helmet
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-slate-900 dark:text-white">
                    {order.orderId}
                  </span>
                  <StatusBadge status={order.orderStatus} />
                  <StatusBadge status={order.paymentStatus} label="Demo Checkout" />
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  {order.productName} × {order.quantity} ·{' '}
                  <span className="text-slate-900 dark:text-white font-medium tabular-nums">
                    ₹{Number(order.totalAmount).toLocaleString('en-IN')}
                  </span>{' '}
                  · {new Date(order.createdAt).toLocaleDateString()}
                </div>
                <div className="text-xs font-mono text-electric">
                  Serial: {order.helmetSerialNumber}
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Link
                  to={`/activate?serial=${encodeURIComponent(order.helmetSerialNumber)}`}
                  className="btn-secondary !py-2 !px-3.5 text-xs"
                >
                  Activate
                </Link>
                <Link
                  to={`/orders/confirmation/${order.orderId}`}
                  className="btn-primary !py-2 !px-3.5 text-xs"
                >
                  Receipt
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
