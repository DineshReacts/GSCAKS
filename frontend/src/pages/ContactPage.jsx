import { useEffect, useState } from 'react';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import SEO from '../components/SEO';
import { api } from '../services/api';
import { BUSINESS_INFO, buildWhatsAppLink } from '../data/catalog';

export default function ContactPage() {
  const [info, setInfo] = useState(BUSINESS_INFO);
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus('');
    try {
      await api.submitContact(form);
      setStatus('Thank you! Your message has been sent to GS CAKES AND SWEETS.');
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setStatus(err.message || 'Could not send message right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <SEO
        title="Contact Us"
        description="Contact GS CAKES AND SWEETS in Vellore, Tamil Nadu for custom cakes, birthday orders, and traditional sweets."
        path="/contact"
      />
      <div className="mb-10 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">Get in Touch</p>
        <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">Contact GS CAKES AND SWEETS</h1>
        <p className="mt-2 text-sm text-choco-500">Vellore, Tamil Nadu, India</p>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="space-y-6 rounded-3xl border border-cream-200 bg-white p-8 shadow-card">
          <h2 className="font-display text-2xl font-bold">Business Information</h2>
          <div className="space-y-4 text-sm text-choco-700">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 text-gold-500" />
              <div>
                <p className="font-semibold text-choco-900">Location</p>
                <p>{info.location}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 text-gold-500" />
              <div>
                <p className="font-semibold text-choco-900">Phone</p>
                <p>{info.phone || 'Phone number placeholder — configure in .env or Admin Panel'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MessageCircle className="mt-0.5 h-5 w-5 text-emerald-600" />
              <div>
                <p className="font-semibold text-choco-900">WhatsApp</p>
                <p>{info.whatsapp || 'WhatsApp number placeholder — configure in .env or Admin Panel'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 text-gold-500" />
              <div>
                <p className="font-semibold text-choco-900">Email</p>
                <p>{info.email || 'Email placeholder — configure in .env or Admin Panel'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 text-gold-500" />
              <div>
                <p className="font-semibold text-choco-900">Opening Hours</p>
                <p>{info.hours || 'Opening hours placeholder — configure in .env or Admin Panel'}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href={buildWhatsAppLink('Hello GS CAKES AND SWEETS! I have an enquiry.', info.whatsapp)}
              target="_blank"
              rel="noreferrer"
              className="btn-gold"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp Us
            </a>
            {info.phone && (
              <a href={`tel:${info.phone}`} className="btn-secondary">
                <Phone className="h-4 w-4" /> Call Now
              </a>
            )}
          </div>

          <div className="flex h-44 items-center justify-center rounded-2xl border border-dashed border-cream-200 bg-cream-50 text-xs text-choco-500">
            Google Maps Embed Placeholder (Vellore, Tamil Nadu, India)
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl border border-cream-200 bg-white p-8 shadow-card">
          <h2 className="font-display text-2xl font-bold">Send a Message</h2>
          {status && <div className="rounded-xl bg-cream-100 p-3 text-sm text-choco-800">{status}</div>}
          <input required placeholder="Your Name" className="input-bakery" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input required type="email" placeholder="Your Email" className="input-bakery" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input placeholder="Phone Number (Optional)" className="input-bakery" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input placeholder="Subject (e.g., Custom Birthday Cake)" className="input-bakery" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          <textarea required rows={4} placeholder="How can we help you?" className="input-bakery" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          <button type="submit" disabled={submitting} className="btn-primary w-full disabled:opacity-60">
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
}
