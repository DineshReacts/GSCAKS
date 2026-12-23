import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, Cake, Clock, Heart, Sparkles, Star } from 'lucide-react';
import SEO from '../components/SEO';
import ProductCard from '../components/ProductCard';
import { api } from '../services/api';
import { BUSINESS_INFO } from '../data/catalog';

const FEATURED_CATEGORIES = [
  { name: 'Birthday Cakes', slug: 'birthday-cakes', type: 'cake', img: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=600&q=80' },
  { name: 'Wedding Cakes', slug: 'wedding-cakes', type: 'cake', img: 'https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=600&q=80' },
  { name: 'Chocolate Cakes', slug: 'chocolate-cakes', type: 'cake', img: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80' },
  { name: 'Kaju Katli & Sweets', slug: 'kaju-katli', type: 'sweet', img: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80' },
];

const TESTIMONIALS = [
  { name: 'Priya R.', text: 'The Belgian Chocolate Truffle cake made my daughter’s birthday unforgettable. Fresh, moist, and beautifully finished.' },
  { name: 'Karthik S.', text: 'Ordered a festive assorted sweets box for our family function in Vellore. The Mysore Pak and Kaju Katli were exceptional.' },
  { name: 'Ananya M.', text: 'Custom red velvet anniversary cake looked exactly like our inspiration photo and tasted even better.' },
];

const GALLERY = [
  'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=500&q=80',
];

export default function HomePage() {
  const [bestsellers, setBestsellers] = useState([]);
  const [sweets, setSweets] = useState([]);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    api.getProducts({ product_type: 'cake', bestseller: true, limit: 4 }).then(setBestsellers).catch(() => {});
    api.getProducts({ product_type: 'sweet', limit: 4 }).then(setSweets).catch(() => {});
  }, []);

  const localBusinessJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Bakery',
    name: BUSINESS_INFO.name,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Vellore',
      addressRegion: 'Tamil Nadu',
      addressCountry: 'IN',
    },
    priceRange: '₹₹',
    currenciesAccepted: 'INR',
  };

  return (
    <div>
      <SEO
        title="Best Cake Shop & Fresh Sweets in Vellore"
        description="Order freshly crafted birthday cakes, wedding cakes, custom cakes, and traditional Indian sweets in Vellore from GS CAKES AND SWEETS."
        path="/"
        jsonLd={localBusinessJsonLd}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-cream-100 via-blush-50 to-cream-50">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 lg:px-8 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-white/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-gold-600">
              <Sparkles className="h-3.5 w-3.5" />
              Artisan Bakery • Vellore
            </span>
            <h1 className="mt-6 font-display text-4xl font-bold leading-[1.12] text-choco-900 sm:text-5xl lg:text-6xl">
              Every Celebration Deserves Something Sweet
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-choco-700 sm:text-lg">
              Freshly crafted cakes and traditional sweets made with love. Handpicked ingredients,
              timeless recipes, and prices transparently listed in Indian Rupees (₹).
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/cakes" className="btn-primary">
                Shop Cakes <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/sweets" className="btn-secondary">
                Explore Sweets
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-[2rem] border-4 border-white shadow-soft">
              <img
                src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=85"
                alt="Freshly baked celebration chocolate cake from GS CAKES AND SWEETS Vellore"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">Collections</p>
            <h2 className="mt-1 font-display text-3xl font-bold">Featured Categories</h2>
          </div>
          <Link to="/cakes" className="text-sm font-semibold text-choco-800 hover:text-gold-600">
            View all →
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              to={cat.type === 'cake' ? `/cakes?category=${cat.slug}` : `/sweets?category=${cat.slug}`}
              className="group relative overflow-hidden rounded-2xl shadow-card"
            >
              <img
                src={cat.img}
                alt={cat.name}
                loading="lazy"
                className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-choco-900/80 via-choco-900/15 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <h3 className="font-display text-xl font-semibold text-cream-50">{cat.name}</h3>
                <span className="mt-1 inline-block text-xs font-medium text-gold-400">Explore collection →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Best-selling Cakes */}
      <section className="bg-cream-100/70 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">Signature Bakes</p>
              <h2 className="mt-1 font-display text-3xl font-bold">Best-Selling Cakes</h2>
            </div>
            <Link to="/cakes" className="text-sm font-semibold text-choco-800 hover:text-gold-600">
              Shop all cakes →
            </Link>
          </div>
          {bestsellers.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {bestsellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-cream-200 bg-white p-8 text-center text-sm text-choco-500">
              Start the FastAPI backend and run the seed script to display live cakes from MySQL.
            </div>
          )}
        </div>
      </section>

      {/* Popular Traditional Sweets */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">Indian Mithai</p>
            <h2 className="mt-1 font-display text-3xl font-bold">Popular Traditional Sweets</h2>
          </div>
          <Link to="/sweets" className="text-sm font-semibold text-choco-800 hover:text-gold-600">
            Explore sweets →
          </Link>
        </div>
        {sweets.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {sweets.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-cream-200 bg-white p-8 text-center text-sm text-choco-500">
            Connect the MySQL database and run the seed script to load our traditional Indian sweets.
          </div>
        )}
      </section>

      {/* Custom Cake Banner */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-choco-900 to-choco-700 p-8 text-cream-50 shadow-soft sm:p-12">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-gold-400">
              Bespoke Celebrations
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-cream-50 sm:text-4xl">
              Planning a Custom Cake in Vellore?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-cream-200/85 sm:text-base">
              From tiered wedding masterpieces to themed kids’ birthday cakes and photo cakes,
              share your vision and our bakers will craft it fresh to order.
            </p>
            <Link to="/contact" className="btn-gold mt-6">
              Enquire Now
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="mb-10 text-center font-display text-3xl font-bold">Why Choose Us</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Cake, title: 'Baked Fresh Daily', desc: 'Every cake and sweet batch is prepared fresh using quality ingredients.' },
            { icon: Heart, title: 'Eggless Options', desc: 'Thoughtfully crafted eggless celebration cakes available on request.' },
            { icon: Award, title: 'Authentic Recipes', desc: 'Traditional South Indian sweets made with pure ghee and care.' },
            { icon: Clock, title: 'Easy Ordering', desc: 'Simple online ordering with Cash on Delivery and WhatsApp enquiries.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl border border-cream-200 bg-white p-6 text-center shadow-card">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blush-100 text-choco-800">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="font-display text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-choco-500">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-blush-50/70 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-10 text-center font-display text-3xl font-bold">Loved by Our Customers</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="rounded-2xl border border-blush-200/70 bg-white p-6 shadow-card">
                <div className="mb-3 flex gap-1 text-gold-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-gold-500" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-choco-700">“{t.text}”</p>
                <p className="mt-4 text-sm font-semibold text-choco-900">{t.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="mb-8 text-center font-display text-3xl font-bold">Sweet Moments Gallery</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {GALLERY.map((src, i) => (
            <div key={i} className="overflow-hidden rounded-2xl bg-cream-100">
              <img
                src={src}
                alt={`GS Cakes and Sweets gallery ${i + 1}`}
                loading="lazy"
                className="aspect-square w-full object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="mx-auto max-w-3xl px-4 pb-20 text-center sm:px-6">
        <div className="rounded-3xl border border-cream-200 bg-white p-8 shadow-soft sm:p-10">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">Join Our Sweet Club</h2>
          <p className="mt-2 text-sm text-choco-500">
            Receive seasonal cake launches and festival sweet box updates from Vellore.
          </p>
          {subscribed ? (
            <p className="mt-5 text-sm font-semibold text-emerald-700">
              Thank you for subscribing to GS CAKES AND SWEETS!
            </p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (email.trim()) setSubscribed(true);
              }}
              className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="input-bakery flex-1"
              />
              <button type="submit" className="btn-primary whitespace-nowrap">
                Subscribe
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
