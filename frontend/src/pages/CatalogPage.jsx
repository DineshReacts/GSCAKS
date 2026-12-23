import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import SEO from '../components/SEO';
import ProductCard from '../components/ProductCard';
import { api } from '../services/api';
import { CAKE_CATEGORY_LIST, SWEET_CATEGORY_LIST } from '../data/catalog';

export default function CatalogPage({ productType = 'cake' }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || '';
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isCake = productType === 'cake';
  const categories = isCake ? CAKE_CATEGORY_LIST : SWEET_CATEGORY_LIST;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .getProducts({
        product_type: productType,
        category: activeCategory || undefined,
        search: search.trim() || undefined,
      })
      .then((data) => {
        if (active) setProducts(data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load products from the backend.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [productType, activeCategory, search]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SEO
        title={isCake ? 'Cakes Collection in Vellore' : 'Traditional Indian Sweets in Vellore'}
        description={
          isCake
            ? 'Browse birthday cakes, wedding cakes, chocolate cakes, red velvet cakes, and custom cakes in Vellore. All prices in INR (₹).'
            : 'Explore fresh Laddu, Mysore Pak, Kaju Katli, Gulab Jamun, Jangiri, Badusha, and Milk Peda in Vellore. All prices in INR (₹).'
        }
        path={isCake ? '/cakes' : '/sweets'}
      />

      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
            {isCake ? 'Freshly Baked' : 'Authentic Indian Mithai'}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
            {isCake ? 'Our Cake Collection' : 'Traditional Sweets Collection'}
          </h1>
          <p className="mt-2 text-sm text-choco-500">
            All prices are displayed in Indian Rupees (INR ₹).
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-choco-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${isCake ? 'cakes' : 'sweets'}...`}
            className="input-bakery pl-10"
          />
        </div>
      </div>

      {/* Category Chips */}
      <div className="mb-8 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSearchParams({})}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
            !activeCategory
              ? 'bg-choco-800 text-cream-50'
              : 'border border-cream-200 bg-white text-choco-700 hover:bg-blush-50'
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.slug}
            type="button"
            onClick={() => setSearchParams({ category: cat.slug })}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              activeCategory === cat.slug
                ? 'bg-choco-800 text-cream-50'
                : 'border border-cream-200 bg-white text-choco-700 hover:bg-blush-50'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-80 animate-pulse rounded-2xl bg-cream-200/70" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-blush-200 bg-blush-50 p-6 text-sm text-choco-800">
          {error}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-cream-200 bg-white p-10 text-center text-sm text-choco-500">
          No products found in this category yet.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
