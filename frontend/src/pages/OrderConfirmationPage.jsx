import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Copy, Check, ArrowRight, KeyRound } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StatusBadge from '../components/common/StatusBadge';
import api from '../api/client';

export default function OrderConfirmationPage() {
  const { orderId } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [helmet, setHelmet] = useState(location.state?.helmet || null);
  const [deviceToken] = useState(location.state?.deviceProvisioningToken || '');
  const [loading, setLoading] = useState(!order);
  const [copied, setCopied] = useState('');

  useEffect(() => {
    if (order) return;
    api
      .get(`/orders/${orderId}`)
      .then(({ data }) => {
        setOrder(data.order);
        setHelmet(data.helmet);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [orderId, order]);

  const copyText = (key, value) => {
    navigator.clipboard.writeText(value);
    setCopied(key);
    setTimeout(() => setCopied(''), 1800);
  };

  return (
    <div className="min-h-screen flex flex-col bg-obsidian">
      <Navbar />
      <main className="flex-1 mx-auto max-w-3xl w-full px-4 sm:px-6 py-14">
        {loading ? (
          <LoadingSpinner label="Loading order confirmation..." />
        ) : !order ? (
          <div className="card p-8 text-center">
            <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Order not found</h1>
            <Link to="/dashboard/orders" className="btn-primary mt-5">
              Go to My Orders
            </Link>
          </div>
        ) : (
          <div className="card p-6 sm:p-8 space-y-6">
            <div className="flex items-start gap-4 border-b border-hairline pb-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 border border-emerald-500/30">
                <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Demo Order Confirmed</h1>
                  <StatusBadge status={order.paymentStatus} label="Demo Checkout" />
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  No real payment was processed. Your unique helmet device record has been provisioned.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-hairline bg-obsidian p-4">
                <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">Order ID</div>
                <div className="flex items-center justify-between gap-2 mt-1">
                  <span className="text-base font-mono font-semibold text-slate-900 dark:text-white">
                    {order.orderId}
                  </span>
                  <button
                    onClick={() => copyText('order', order.orderId)}
                    className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  >
                    {copied === 'order' ? (
                      <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-electric/40 bg-electric/[0.06] p-4">
                <div className="text-[11px] uppercase tracking-wider text-blue-700 dark:text-electric-glow">
                  Assigned Helmet Serial Number
                </div>
                <div className="flex items-center justify-between gap-2 mt-1">
                  <span className="text-base font-mono font-semibold text-slate-900 dark:text-white">
                    {order.helmetSerialNumber}
                  </span>
                  <button
                    onClick={() => copyText('serial', order.helmetSerialNumber)}
                    className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  >
                    {copied === 'serial' ? (
                      <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {deviceToken && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 dark:bg-amber-500/[0.05] p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
                  <KeyRound className="h-4 w-4" />
                  ESP32 Provisioning Token (shown once — save for future hardware setup)
                </div>
                <div className="flex items-center gap-2">
                  <code className="flex-1 truncate rounded bg-obsidian border border-hairline px-3 py-2 text-xs text-slate-800 dark:text-slate-200 font-mono">
                    {deviceToken}
                  </code>
                  <button
                    onClick={() => copyText('token', deviceToken)}
                    className="btn-secondary !py-2 !px-3 text-xs shrink-0"
                  >
                    {copied === 'token' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            )}

            <div className="rounded-xl border border-hairline bg-obsidian p-4 text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Product</span>
                <span className="text-slate-900 dark:text-white">{order.productName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Quantity</span>
                <span className="text-slate-900 dark:text-white">{order.quantity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Demo Order Total</span>
                <span className="text-slate-900 dark:text-white font-semibold tabular-nums">
                  ₹{Number(order.totalAmount).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Activation Status</span>
                <StatusBadge status={helmet?.activationStatus || 'pending'} />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to={`/activate?serial=${encodeURIComponent(order.helmetSerialNumber)}`}
                className="btn-primary"
              >
                Activate Helmet Now
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/dashboard/orders" className="btn-secondary">
                View My Orders
              </Link>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
