import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { formatINR } from '../utils/currency';

export default function AdminDashboardPage() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user || !isAdmin) return;
    Promise.all([api.adminDashboard(), api.adminOrders(), api.adminProducts()])
      .then(([s, o, p]) => {
        setStats(s);
        setOrders(o);
        setProducts(p);
      })
      .catch((err) => setError(err.message || 'Unable to load admin data.'));
  }, [user, isAdmin]);

  if (authLoading) {
    return <div className="p-16 text-center text-choco-500">Verifying administrator access...</div>;
  }

  if (!user || !isAdmin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="rounded-3xl border border-blush-200 bg-white p-10 shadow-card">
          <h1 className="font-display text-2xl font-bold text-choco-900">Admin Access Required</h1>
          <p className="mt-2 text-sm text-choco-600">
            This panel is protected by server-side Firebase token verification and administrator role checks.
          </p>
          <Link to="/login" className="btn-primary mt-6">Sign In as Admin</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SEO title="Admin Dashboard" description="GS CAKES AND SWEETS administration." path="/admin" />
      <h1 className="font-display text-3xl font-bold">Admin Dashboard</h1>
      {error && <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Orders', value: stats?.total_orders ?? '—' },
          { label: 'Total Revenue (INR)', value: stats ? formatINR(stats.total_revenue) : '—' },
          { label: 'Total Customers', value: stats?.total_customers ?? '—' },
          { label: 'Total Products', value: stats?.total_products ?? '—' },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-cream-200 bg-white p-6 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-wider text-choco-500">{card.label}</p>
            <p className="mt-2 font-display text-3xl font-bold text-choco-900">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-2xl border border-cream-200 bg-white p-6 shadow-card">
        <h2 className="mb-4 font-display text-xl font-bold">Recent Orders</h2>
        {orders.length === 0 ? (
          <p className="text-sm text-choco-500">No orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-cream-200 text-xs uppercase text-choco-500">
                <tr>
                  <th className="py-2 pr-4">Order #</th>
                  <th className="py-2 pr-4">Customer</th>
                  <th className="py-2 pr-4">Total</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 pr-4 font-mono font-semibold">{o.order_number}</td>
                    <td className="py-3 pr-4">{o.customer_name}</td>
                    <td className="py-3 pr-4 font-semibold">{formatINR(o.total_amount)}</td>
                    <td className="py-3">
                      <select
                        value={o.status}
                        onChange={async (e) => {
                          const updated = await api.updateOrderStatus(o.id, e.target.value);
                          setOrders((prev) => prev.map((x) => (x.id === o.id ? updated : x)));
                        }}
                        className="rounded-lg border border-cream-200 bg-cream-50 px-2 py-1 text-xs"
                      >
                        {['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'].map((s) => (
                          <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-8 rounded-2xl border border-cream-200 bg-white p-6 shadow-card">
        <h2 className="mb-4 font-display text-xl font-bold">Products ({products.length})</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <div key={p.id} className="flex items-center justify-between rounded-xl border border-cream-200 p-3 text-sm">
              <div>
                <p className="font-semibold text-choco-900">{p.name}</p>
                <p className="text-xs text-choco-500">{formatINR(p.base_price)}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await api.deleteProduct(p.id);
                  setProducts((prev) => prev.filter((x) => x.id !== p.id));
                }}
                className="text-xs font-semibold text-red-600 hover:underline"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
