import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import SEO from '../components/SEO';
import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/currency';

export default function CartPage() {
  const { items, updateQuantity, removeItem, subtotal, deliveryFee, total } = useCart();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <SEO title="Shopping Cart" description="Review your cakes and sweets cart in Indian Rupees (INR)." path="/cart" />
      <h1 className="font-display text-3xl font-bold">Your Shopping Cart</h1>

      {items.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-cream-200 bg-white p-12 text-center shadow-card">
          <p className="text-choco-600">Your cart is currently empty.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/cakes" className="btn-primary">Shop Cakes</Link>
            <Link to="/sweets" className="btn-secondary">Explore Sweets</Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <div
                key={item.key}
                className="flex flex-col gap-4 rounded-2xl border border-cream-200 bg-white p-4 shadow-card sm:flex-row sm:items-center"
              >
                <img
                  src={item.image_url || 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=300&q=80'}
                  alt={item.name}
                  className="h-24 w-24 rounded-xl object-cover"
                />
                <div className="flex-1">
                  <Link to={`/products/${item.slug}`} className="font-display text-lg font-semibold hover:text-gold-600">
                    {item.name}
                  </Link>
                  <p className="text-xs text-choco-500">Weight: {item.weight_label}</p>
                  {item.custom_message && (
                    <p className="text-xs text-gold-600">Message: “{item.custom_message}”</p>
                  )}
                  <p className="mt-1 text-sm font-semibold text-choco-900">
                    {formatINR(item.unit_price)} each
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center rounded-full border border-cream-200 bg-cream-50">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, item.quantity - 1)}
                      className="px-3 py-1 text-sm font-bold"
                    >
                      −
                    </button>
                    <span className="px-2 text-sm font-semibold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, item.quantity + 1)}
                      className="px-3 py-1 text-sm font-bold"
                    >
                      +
                    </button>
                  </div>
                  <div className="w-24 text-right text-sm font-bold text-choco-900">
                    {formatINR(item.unit_price * item.quantity)}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.key)}
                    aria-label="Remove item"
                    className="rounded-full p-2 text-choco-500 hover:bg-blush-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="h-fit rounded-2xl border border-cream-200 bg-white p-6 shadow-card">
            <h2 className="font-display text-xl font-bold">Order Summary</h2>
            <div className="mt-4 space-y-2 text-sm text-choco-700">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span className="font-semibold">
                  {deliveryFee === 0 ? 'Free' : formatINR(deliveryFee)}
                </span>
              </div>
              <div className="border-t border-cream-200 pt-3 flex justify-between text-base font-bold text-choco-900">
                <span>Total (INR)</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>
            <p className="mt-2 text-xs text-choco-500">
              Free delivery on orders of ₹500 or above.
            </p>
            <Link to="/checkout" className="btn-primary mt-6 w-full">
              Proceed to Checkout
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
