// Business contact info — reads from env vars; never invents fake phone/email/address.
export const BUSINESS_INFO = {
  name: 'GS CAKES AND SWEETS',
  location: 'Vellore, Tamil Nadu, India',
  phone: import.meta.env.VITE_BUSINESS_PHONE || '',
  whatsapp: import.meta.env.VITE_BUSINESS_WHATSAPP || '',
  email: import.meta.env.VITE_BUSINESS_EMAIL || '',
  hours: import.meta.env.VITE_BUSINESS_HOURS || '',
};

export function buildWhatsAppLink(message, overrideNumber) {
  const num = (overrideNumber || BUSINESS_INFO.whatsapp || '').replace(/\D/g, '');
  const encoded = encodeURIComponent(message);
  return num ? `https://wa.me/${num}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export const CAKE_CATEGORY_LIST = [
  { name: 'Birthday Cakes', slug: 'birthday-cakes' },
  { name: 'Wedding Cakes', slug: 'wedding-cakes' },
  { name: 'Anniversary Cakes', slug: 'anniversary-cakes' },
  { name: 'Chocolate Cakes', slug: 'chocolate-cakes' },
  { name: 'Black Forest Cakes', slug: 'black-forest-cakes' },
  { name: 'White Forest Cakes', slug: 'white-forest-cakes' },
  { name: 'Red Velvet Cakes', slug: 'red-velvet-cakes' },
  { name: 'Photo Cakes', slug: 'photo-cakes' },
  { name: 'Designer Cakes', slug: 'designer-cakes' },
  { name: 'Theme Cakes', slug: 'theme-cakes' },
  { name: 'Custom Cakes', slug: 'custom-cakes' },
];

export const SWEET_CATEGORY_LIST = [
  { name: 'Laddu', slug: 'laddu' },
  { name: 'Mysore Pak', slug: 'mysore-pak' },
  { name: 'Kaju Katli', slug: 'kaju-katli' },
  { name: 'Gulab Jamun', slug: 'gulab-jamun' },
  { name: 'Jangiri', slug: 'jangiri' },
  { name: 'Badusha', slug: 'badusha' },
  { name: 'Milk Peda', slug: 'milk-peda' },
  { name: 'Halwa', slug: 'halwa' },
  { name: 'Traditional Indian Sweets', slug: 'traditional-indian-sweets' },
  { name: 'Special Festival Sweets', slug: 'special-festival-sweets' },
];
