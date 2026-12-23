import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, ShoppingBag, User, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { itemCount } = useCart();
  const { user, isAdmin } = useAuth();

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-gold-600' : 'text-choco-800 hover:text-gold-600'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-cream-200 bg-cream-50/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex flex-col leading-none">
          <span className="font-display text-xl font-bold tracking-tight text-choco-900 sm:text-2xl">
            GS CAKES <span className="text-gold-500">&amp;</span> SWEETS
          </span>
          <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-choco-500">
            Vellore, Tamil Nadu
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          <NavLink to="/" className={navLinkClass} end>
            Home
          </NavLink>
          <NavLink to="/cakes" className={navLinkClass}>
            Cakes
          </NavLink>
          <NavLink to="/sweets" className={navLinkClass}>
            Sweets
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              Admin
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to={user ? '/profile' : '/login'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-cream-200 bg-white text-choco-800 transition hover:bg-blush-50"
            aria-label="Account"
          >
            <User className="h-4 w-4" />
          </Link>

          <Link
            to="/cart"
            className="relative inline-flex h-10 items-center gap-2 rounded-full bg-choco-800 px-4 text-sm font-semibold text-cream-50 transition hover:bg-choco-900"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            {itemCount > 0 && (
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gold-500 px-1 text-[11px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-cream-200 bg-white text-choco-800 md:hidden"
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-cream-200 bg-cream-50 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <NavLink to="/" onClick={() => setOpen(false)} className={navLinkClass} end>
              Home
            </NavLink>
            <NavLink to="/cakes" onClick={() => setOpen(false)} className={navLinkClass}>
              Cakes
            </NavLink>
            <NavLink to="/sweets" onClick={() => setOpen(false)} className={navLinkClass}>
              Sweets
            </NavLink>
            <NavLink to="/contact" onClick={() => setOpen(false)} className={navLinkClass}>
              Contact
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" onClick={() => setOpen(false)} className={navLinkClass}>
                Admin
              </NavLink>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
