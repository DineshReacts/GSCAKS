import { Link } from 'react-router-dom';
import { MessageCircle, ShoppingBag, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { buildWhatsAppLink } from '../data/catalog';
import { formatINR } from '../utils/currency';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const primaryImage =
    product.images?.find((i) => i.is_primary)?.image_url ||
    product.images?.[0]?.image_url ||
    'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80';
  const defaultVariant =
    product.variants?.find((v) => v.is_default) || product.variants?.[0] || null;
  const price = Number(defaultVariant?.price ?? product.base_price ?? 0);

  const waUrl = buildWhatsAppLink(
    `Hello GS CAKES AND SWEETS! I would like to order: ${product.name} (${defaultVariant?.weight_label || '500g'}) - ${formatINR(price)}.`
  );

  return (
    <article className="card-bakery flex flex-col overflow-hidden">
      <Link to={`/products/${product.slug}`} className="group relative aspect-[4/3] overflow-hidden bg-cream-100">
        <img
          src={primaryImage}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {product.is_bestseller && (
          <span className="absolute left-3 top-3 rounded-full bg-gold-500 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white shadow">
            Bestseller
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-1 flex items-center justify-between gap-2 text-xs text-choco-500">
          <span>{product.category?.name || (product.product_type === 'cake' ? 'Cake' : 'Sweet')}</span>
          <span className="inline-flex items-center gap-1 font-medium text-gold-600">
            <Star className="h-3.5 w-3.5 fill-gold-500 text-gold-500" />
            {Number(product.rating || 4.8).toFixed(1)}
          </span>
        </div>

        <Link to={`/products/${product.slug}`}>
          <h3 className="font-display text-lg font-semibold leading-snug text-choco-900 transition-colors hover:text-gold-600">
            {product.name}
          </h3>
        </Link>

        {product.short_description && (
          <p className="mt-1.5 line-clamp-2 text-sm text-choco-500">{product.short_description}</p>
        )}

        <div className="mt-auto pt-4">
          <div className="mb-3 flex items-baseline justify-between">
            <div>
              <span className="text-lg font-bold text-choco-900">{formatINR(price)}</span>
              {defaultVariant?.weight_label && (
                <span className="ml-1.5 text-xs text-choco-500">/ {defaultVariant.weight_label}</span>
              )}
            </div>
            <span className={`text-xs font-medium ${product.is_available ? 'text-emerald-700' : 'text-red-600'}`}>
              {product.is_available ? 'In Stock' : 'Out of Stock'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!product.is_available}
              onClick={() => addItem(product, defaultVariant, 1)}
              className="btn-primary flex-1 px-4 py-2.5 text-xs disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" />
              {product.is_available ? 'Add to Cart' : 'Out of Stock'}
            </button>
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`Order ${product.name} on WhatsApp`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"
            >
              <MessageCircle className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
