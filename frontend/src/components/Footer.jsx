import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Mail, Phone } from 'lucide-react';
import { BUSINESS_INFO } from '../data/catalog';
import { api } from '../services/api';

export default function Footer() {
  const [info, setInfo] = useState(BUSINESS_INFO);

  useEffect(() => {
    api
      .getSettings()
      .then((s) => {
        if (!s) return;
        setInfo({
          name: s.business_name || BUSINESS_INFO.name,
          location: s.location || BUSINESS_INFO.location,
          phone: s.phone || BUSINESS_INFO.phone,
          whatsapp: s.whatsapp || BUSINESS_INFO.whatsapp,
          email: s.email || BUSINESS_INFO.email,
          hours: s.opening_hours || BUSINESS_INFO.hours,
        });
      })
      .catch(() => {});
  }, []);

  return (
    <footer className="border-t border-cream-200 bg-choco-900 text-cream-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div>
          <h3 className="font-display text-2xl font-bold text-cream-50">
            GS CAKES <span className="text-gold-400">&amp;</span> SWEETS
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-cream-200/80">
            Freshly crafted celebration cakes and traditional Indian sweets made with love in
            Vellore, Tamil Nadu.
          </p>
        </div>

        <div>
          <h4 className="mb-3 font-sans text-xs font-semibold uppercase tracking-widest text-gold-400">
            Shop
          </h4>
          <ul className="space-y-2 text-sm text-cream-200/85">
            <li><Link to="/cakes" className="hover:text-gold-400">All Cakes</Link></li>
            <li><Link to="/cakes?category=birthday-cakes" className="hover:text-gold-400">Birthday Cakes</Link></li>
            <li><Link to="/cakes?category=wedding-cakes" className="hover:text-gold-400">Wedding Cakes</Link></li>
            <li><Link to="/sweets" className="hover:text-gold-400">Traditional Sweets</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 font-sans text-xs font-semibold uppercase tracking-widest text-gold-400">
            Customer Care
          </h4>
          <ul className="space-y-2 text-sm text-cream-200/85">
            <li><Link to="/cart" className="hover:text-gold-400">Shopping Cart</Link></li>
            <li><Link to="/orders" className="hover:text-gold-400">Order History</Link></li>
            <li><Link to="/contact" className="hover:text-gold-400">Contact Us</Link></li>
            <li><Link to="/login" className="hover:text-gold-400">Sign In / Register</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 font-sans text-xs font-semibold uppercase tracking-widest text-gold-400">
            Visit &amp; Contact
          </h4>
          <ul className="space-y-2.5 text-sm text-cream-200/85">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
              <span>{info.location}</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-gold-400" />
              <span>{info.phone || 'Phone number placeholder'}</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-gold-400" />
              <span>{info.email || 'Email placeholder'}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-cream-200/15 py-5 text-center text-xs text-cream-200/65">
        © {new Date().getFullYear()} GS CAKES AND SWEETS, Vellore. All prices in Indian Rupees (INR ₹).
      </div>
    </footer>
  );
}
