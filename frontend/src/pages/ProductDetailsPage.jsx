import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, MessageCircle, ShoppingBag, Star } from 'lucide-react';
import SEO from '../components/SEO';
import { api } from '../services/api';
import { useCart } from '../context/CartContext';
import { buildWhatsAppLink } from '../data/catalog';
import { formatINR } from '../utils/currency';

export default function ProductDetailsPage() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [qty, setQty] = useState(1);
  const [customMessage, setCustomMessage] = useState('');
  const [added, setAdded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .getProduct(slug)
      .then((data) => {
        setProduct(data);
        const def = data.variants?.find((v) => v.is_default) || data.variants?.[0] || null;
        setSelectedVariant(def);
      })
      .catch((err) => setError(err.message || 'Product not found.'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="mx-auto max-w-6xl px-4 py-20 text-center text-choco-500">Loading product...</div>;
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <p className="text-choco-700">{error || 'Product not found.'}</p>
        <Link to="/cakes" className="btn-primary mt-6">Back to Cakes</Link>
      </div>
    );
  }

  const primaryImage =
    product.images?.find((i) => i.is_primary)?.image_url ||
    product.images?.[0]?.image_url ||
    'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80';
  const unitPrice = Number(selectedVariant?.price ?? product.base_price ?? 0);

  const handleAdd = () => {
    addItem(product, selectedVariant, qty, customMessage);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const waUrl = buildWhatsAppLink(
    `Hello GS CAKES AND SWEETS! I want to order ${qty} x ${product.name} (${selectedVariant?.weight_label || '500g'}) - ${formatINR(unitPrice * qty)}.${customMessage ? ` Message: ${customMessage}` : ''}`
  );

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: primaryImage,
    description: product.description,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: unitPrice,
      availability: product.is_available
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <SEO
        title={product.seo_title || product.name}
        description={product.seo_description || product.short_description || product.description}
        path={`/products/${product.slug}`}
        image={primaryImage}
        jsonLd={productJsonLd}
      />

      <div className="grid gap-10 md:grid-cols-2">
        <div className="overflow-hidden rounded-3xl border border-cream-200 bg-white shadow-soft">
          <img src={primaryImage} alt={product.name} className="aspect-square w-full object-cover" />
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
            {product.category?.name || product.product_type}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">{product.name}</h1>

          <div className="mt-3 flex items-center gap-3 text-sm text-choco-500">
            <span className="inline-flex items-center gap-1 font-semibold text-gold-600">
              <Star className="h-4 w-4 fill-gold-500 text-gold-500" />
              {Number(product.rating || 4.8).toFixed(1)}
            </span>
            <span>•</span>
            <span className={product.is_available ? 'text-emerald-700 font-medium' : 'text-red-600 font-medium'}>
              {product.is_available ? 'In Stock' : 'Currently Unavailable'}
            </span>
          </div>

          <div className="mt-5 text-3xl font-bold text-choco-900">
            {formatINR(unitPrice * qty)}
            <span className="ml-2 text-sm font-normal text-choco-500">
              ({formatINR(unitPrice)} / {selectedVariant?.weight_label || '500g'})
            </span>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-choco-700">{product.description}</p>

          {product.variants?.length > 0 && (
            <div className="mt-6">
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-choco-700">
                Select Weight / Quantity
              </label>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariant(v)}
                    className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                      selectedVariant?.id === v.id
                        ? 'border-choco-800 bg-choco-800 text-cream-50'
                        : 'border-cream-200 bg-white text-choco-800 hover:border-gold-400'
                    }`}
                  >
                    {v.weight_label} — {formatINR(v.price)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.product_type === 'cake' && (
            <div className="mt-5">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-choco-700">
                Message on Cake (Optional)
              </label>
              <input
                type="text"
                maxLength={60}
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                placeholder="e.g., Happy Birthday!"
                className="input-bakery"
              />
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full border border-cream-200 bg-white">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-4 py-2.5 text-sm font-bold text-choco-800"
              >
                −
              </button>
              <span className="px-2 text-sm font-semibold">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                className="px-4 py-2.5 text-sm font-bold text-choco-800"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={!product.is_available}
              onClick={handleAdd}
              className="btn-primary flex-1 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {added ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
              {!product.is_available ? 'Out of Stock' : added ? 'Added to Cart' : 'Add to Cart'}
            </button>

            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary border-emerald-200 text-emerald-700 hover:bg-emerald-50"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Order
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
