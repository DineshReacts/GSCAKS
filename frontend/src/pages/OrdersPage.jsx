import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { formatINR } from '../utils/currency';

export default function OrdersPage() {
  const { user, profile, logout } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    api
      .getMyOrders()
      .then(setOrders)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-choco-700">Please sign in to view your profile and order history.</p>
        <Link to="/login" className="btn-primary mt-6">Sign In</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <SEO title="My Account & Orders" description="Manage your profile and view past orders." path="/orders" />
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cream-200 bg-white p-6 shadow-card">
        <div>
          <h1 className="font-display text-2xl font-bold">{profile?.full_name || user.displayName || 'Customer'}</h1>
          <p className="text-sm text-choco-500">{user.email}</p>
        </div>
        <button type="button" onClick={logout} className="btn-secondary">Sign Out</button>
      </div>

      <h2 className="mb-4 font-display text-2xl font-bold">Order History</h2>
      {loading ? (
        <p className="text-sm text-choco-500">Loading your orders...</p>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-cream-200 bg-white p-8 text-center text-sm text-choco-500">
          You have not placed any orders yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="rounded-2xl border border-cream-200 bg-white p-5 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-sm font-bold text-choco-900">{order.order_number}</span>
                <span className="rounded-full bg-cream-100 px-3 py-1 text-xs font-semibold uppercase text-choco-800">
                  {order.status.replace(/_/g, ' ')}
                </span>
              </div>
              <p className="mt-2 text-lg font-bold text-choco-900">{formatINR(order.total_amount)}</p>
              <p className="text-xs text-choco-500">
                {order.items?.length || 0} item(s) • {order.city}, {order.state}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
