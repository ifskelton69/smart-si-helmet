import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, FlaskConical, ShieldCheck } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import LoadingSpinner from '../components/common/LoadingSpinner';
import api, { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function CheckoutPage() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    addressLine: '',
    city: '',
    state: '',
    pinCode: '',
    quantity: 1,
    demoPaymentAcknowledged: true,
  });

  useEffect(() => {
    api
      .get('/products')
      .then(({ data }) => {
        if (data.products?.length) setProduct(data.products[0]);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        email: prev.email || user.email || '',
        mobile: prev.mobile || user.mobile || '',
        addressLine: prev.addressLine || user.address?.line1 || '',
        city: prev.city || user.address?.city || '',
        state: prev.state || user.address?.state || '',
        pinCode: prev.pinCode || user.address?.pinCode || '',
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : name === 'quantity' ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/orders', {
        productId: product?._id,
        ...form,
      });
      navigate(`/orders/confirmation/${data.order.orderId}`, {
        state: {
          order: data.order,
          helmet: data.helmet,
          deviceProvisioningToken: data.deviceProvisioningToken,
        },
      });
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const unitPrice = product?.price || 14999;
  const totalAmount = unitPrice * (form.quantity || 1);

  return (
    <div className="min-h-screen flex flex-col bg-obsidian">
      <Navbar />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-8 py-12">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white mb-6"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to product
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">Order Smart SI Helmet</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Each demo order generates a unique order ID, helmet serial number, and activation QR code.
          </p>
        </div>

        <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 dark:bg-amber-500/[0.06] px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
          <FlaskConical className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
          <div>
            <span className="font-semibold text-amber-800 dark:text-amber-300">DEMO CHECKOUT NOTICE:</span> No real
            payment gateway is connected. Submitting this form does not charge any card or bank
            account—it creates a demo order and helmet record in the database.
          </div>
        </div>

        {!isAuthenticated && (
          <div className="mb-6 card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-slate-700 dark:text-slate-300">
              Please sign in or create an account so your new helmet serial number is linked securely to your profile.
            </p>
            <div className="flex gap-2 shrink-0">
              <Link to="/login" state={{ from: '/checkout' }} className="btn-primary !py-2 !px-4 text-xs">
                Sign In
              </Link>
              <Link to="/register" state={{ from: '/checkout' }} className="btn-secondary !py-2 !px-4 text-xs">
                Register
              </Link>
            </div>
          </div>
        )}

        {loading ? (
          <LoadingSpinner label="Loading product details..." />
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 card p-6 space-y-5">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white border-b border-hairline pb-3">
                Customer & Delivery Information
              </h2>

              {error && (
                <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-text">Full Name</label>
                  <input
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    required
                    placeholder="John Doe"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Mobile Number</label>
                  <input
                    name="mobile"
                    value={form.mobile}
                    onChange={handleChange}
                    required
                    placeholder="+919571234567"
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-text">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    placeholder="you@example.com"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Quantity</label>
                  <input
                    type="number"
                    name="quantity"
                    min={1}
                    max={5}
                    value={form.quantity}
                    onChange={handleChange}
                    required
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="label-text">Delivery Address</label>
                <input
                  name="addressLine"
                  value={form.addressLine}
                  onChange={handleChange}
                  required
                  placeholder="House/Flat No., Street, Area"
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="label-text">City</label>
                  <input
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    required
                    placeholder="Gold coast"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">State</label>
                  <input
                    name="state"
                    value={form.state}
                    onChange={handleChange}
                    required
                    placeholder="queensland"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">PIN Code</label>
                  <input
                    name="pinCode"
                    value={form.pinCode}
                    onChange={handleChange}
                    required
                    placeholder="4205–4230"
                    className="input-field"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 pt-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="demoPaymentAcknowledged"
                  checked={form.demoPaymentAcknowledged}
                  onChange={handleChange}
                  required
                  className="mt-1 rounded border-hairline bg-obsidian text-electric focus:ring-electric"
                />
                <span className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  I understand this is a <strong className="text-slate-900 dark:text-slate-200">demo checkout</strong>{' '}
                  workflow. No real payment will be charged or processed.
                </span>
              </label>
            </div>

            <div className="card p-6 h-fit space-y-5">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white border-b border-hairline pb-3">
                Order Summary
              </h2>

              <div className="flex items-center gap-3">
                <img
                  src="/images/helmet-detail.jpg"
                  alt="SMART SI HELMET Pro"
                  className="h-16 w-20 rounded-lg object-cover border border-hairline"
                />
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {product?.name || 'SMART SI HELMET Pro'}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">Qty: {form.quantity}</div>
                  <div className="text-xs font-mono text-electric mt-0.5">
                    ₹{unitPrice.toLocaleString('en-IN')} each (Demo)
                  </div>
                </div>
              </div>

              <div className="space-y-2 border-t border-hairline pt-4 text-sm">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Subtotal</span>
                  <span className="tabular-nums">₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Shipping</span>
                  <span className="text-emerald-700 dark:text-emerald-400">Free (Demo)</span>
                </div>
                <div className="flex justify-between text-slate-900 dark:text-white font-semibold pt-2 border-t border-hairline text-base">
                  <span>Total Amount</span>
                  <span className="tabular-nums">₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full !py-3">
                {submitting ? 'Creating Order...' : 'Complete Demo Order'}
              </button>

              <div className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-400">
                <ShieldCheck className="h-4 w-4 text-electric shrink-0" />
                Generates unique `SIH-YYYY-XXXXXX` serial number linked to your account.
              </div>
            </div>
          </form>
        )}
      </main>
      <Footer />
    </div>
  );
}
