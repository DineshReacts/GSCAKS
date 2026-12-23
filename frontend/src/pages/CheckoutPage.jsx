import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { buildWhatsAppLink } from '../data/catalog';
import { formatINR } from '../utils/currency';

export default function CheckoutPage() {
  const { items, subtotal, deliveryFee, total, clearCart } = useCart();
  const { user, profile } = useAuth();
  const [form, setForm] = useState({
    customer_name: profile?.full_name || user?.displayName || '',
    customer_email: profile?.email || user?.email || '',
    customer_phone: profile?.phone || '',
    delivery_address: '',
    city: 'Vellore',
    state: 'Tamil Nadu',
    pincode: '',
    delivery_date: '',
    payment_method: 'cash_on_delivery',
    coupon_code: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [orderConfirmation, setOrderConfirmation] = useState(null);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      customer_name: prev.customer_name || profile?.full_name || user?.displayName || '',
      customer_email: prev.customer_email || profile?.email || user?.email || '',
      customer_phone: prev.customer_phone || profile?.phone || '',
    }));
  }, [profile, user]);

  if (orderConfirmation) {
    const waUrl = buildWhatsAppLink(
      `Order Confirmation: ${orderConfirmation.order_number}\nTotal: ${formatINR(orderConfirmation.total_amount)}\nName: ${orderConfirmation.customer_name}`
    );
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-cream-200 bg-white p-10 shadow-soft">
          <h1 className="font-display text-3xl font-bold text-choco-900">Order Received!</h1>
          <p className="mt-3 text-sm text-choco-600">
            Thank you for ordering from GS CAKES AND SWEETS. Your order number is:
          </p>
          <p className="mt-2 font-mono text-xl font-bold text-gold-600">
            {orderConfirmation.order_number}
          </p>
          <p className="mt-4 text-lg font-bold text-choco-900">
            Total: {formatINR(orderConfirmation.total_amount)}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href={waUrl} target="_blank" rel="noreferrer" className="btn-gold">
              Share on WhatsApp
            </a>
            <Link to="/cakes" className="btn-secondary">Continue Shopping</Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;
    setSubmitting(true);
    setError('');
    try {
      const created = await api.createOrder({
        ...form,
        coupon_code: form.coupon_code.trim() || undefined,
        items: items.map((i) => ({
          product_id: i.product_id,
          variant_id: i.variant_id,
          weight_label: i.weight_label,
          quantity: i.quantity,
          custom_message: i.custom_message || undefined,
        })),
      });
      setOrderConfirmation(created);
      clearCart();
    } catch (err) {
      setError(err.message || 'Could not place your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <SEO title="Checkout" description="Complete your cake or sweets order in Vellore." path="/checkout" />
      <h1 className="font-display text-3xl font-bold">Checkout</h1>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 rounded-2xl border border-cream-200 bg-white p-6 shadow-card lg:col-span-2">
          <h2 className="font-display text-xl font-semibold">Delivery Details</h2>
          {error && <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div>}

          <div className="grid gap-4 sm:grid-cols-2">
            <input required placeholder="Full Name" className="input-bakery" value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} />
            <input required type="email" placeholder="Email Address" className="input-bakery" value={form.customer_email} onChange={(e) => setForm({ ...form, customer_email: e.target.value })} />
            <input required placeholder="Phone Number" className="input-bakery" value={form.customer_phone} onChange={(e) => setForm({ ...form, customer_phone: e.target.value })} />
            <input type="date" className="input-bakery" value={form.delivery_date} onChange={(e) => setForm({ ...form, delivery_date: e.target.value })} />
          </div>

          <textarea required rows={3} placeholder="Delivery Address" className="input-bakery" value={form.delivery_address} onChange={(e) => setForm({ ...form, delivery_address: e.target.value })} />

          <div className="grid gap-4 sm:grid-cols-3">
            <input required placeholder="City" className="input-bakery" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <input required placeholder="State" className="input-bakery" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
            <input required placeholder="Pincode" className="input-bakery" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-choco-700">
              Payment Option
            </label>
            <div className="flex flex-wrap gap-3">
              {[
                { value: 'cash_on_delivery', label: 'Cash on Delivery' },
                { value: 'whatsapp_enquiry', label: 'WhatsApp Order Enquiry' },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium ${
                    form.payment_method === opt.value
                      ? 'border-choco-800 bg-cream-100 text-choco-900'
                      : 'border-cream-200 bg-white text-choco-600'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment_method"
                    value={opt.value}
                    checked={form.payment_method === opt.value}
                    onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>

          <input
            placeholder="Coupon Code (e.g., WELCOME10)"
            className="input-bakery uppercase"
            value={form.coupon_code}
            onChange={(e) => setForm({ ...form, coupon_code: e.target.value })}
          />

          <textarea rows={2} placeholder="Special instructions (optional)" className="input-bakery" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        </div>

        <aside className="h-fit rounded-2xl border border-cream-200 bg-white p-6 shadow-card">
          <h2 className="font-display text-xl font-bold">Order Summary</h2>
          <div className="mt-4 space-y-2 text-sm">
            {items.map((i) => (
              <div key={i.key} className="flex justify-between text-choco-700">
                <span className="truncate pr-2">{i.quantity}× {i.name}</span>
                <span className="font-medium">{formatINR(i.unit_price * i.quantity)}</span>
              </div>
            ))}
            <div className="border-t border-cream-200 pt-3 flex justify-between text-choco-700">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-choco-700">
              <span>Delivery</span>
              <span>{deliveryFee === 0 ? 'Free' : formatINR(deliveryFee)}</span>
            </div>
            <div className="border-t border-cream-200 pt-3 flex justify-between text-base font-bold text-choco-900">
              <span>Total (INR)</span>
              <span>{formatINR(total)}</span>
            </div>
          </div>
          <button type="submit" disabled={submitting || items.length === 0} className="btn-primary mt-6 w-full disabled:opacity-60">
            {submitting ? 'Placing Order...' : 'Place Order'}
          </button>
        </aside>
      </form>
    </div>
  );
}
