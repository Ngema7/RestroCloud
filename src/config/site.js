export const BRAND = {
  name: 'RestroCloud',
  tagline: 'One Platform. Complete Restaurant Management.',
  email: 'hello@restrocloud.com',
  phone: '+977-1-0000000',
  location: 'Kathmandu, Nepal',
  whatsapp: '9779820229887', 
};

export const NAV_LINKS = [
  {
    label: 'Features',
    to: '/#features',
    children: [
      { label: 'Restaurant Website', desc: 'Your own subdomain', to: '/#features' },
      { label: 'QR Ordering', desc: 'Contactless table orders', to: '/#how-it-works' },
      { label: 'Order Management', desc: 'Real-time order flow', to: '/#dashboard' },
      { label: 'Billing & Analytics', desc: 'Bills, reports, insights', to: '/#features' },
    ],
  },
  { label: 'Pricing', to: '/pricing' },
  {
    label: 'For Restaurants',
    to: '/#dashboard',
    children: [
      { label: 'Cafés & Bakeries', desc: 'Fast counter + table service', to: '/#dashboard' },
      { label: 'Full-service Restaurants', desc: 'Tables, kitchen, staff', to: '/#dashboard' },
      { label: 'Multi-branch Groups', desc: 'Coming with Enterprise', to: '/pricing' },
    ],
  },
  { label: 'About', to: '/about' },
];

export const FOOTER_LINKS = {
  Product: [
    { label: 'Features', to: '/#features' },
    { label: 'Pricing', to: '/pricing' },
    { label: 'QR Ordering', to: '/#how-it-works' },
    { label: 'Order Management', to: '/#dashboard' },
  ],
  Company: [
    { label: 'About', to: '/about' },
    { label: 'Contact', to: '/contact' },
    { label: 'Careers', to: '/contact' },
  ],
  Support: [
    { label: 'Help Center', to: '/contact' },
    { label: 'FAQs', to: '/#faq' },
    { label: 'Privacy Policy', to: '/privacy' },
    { label: 'Terms of Service', to: '/terms' },
  ],
};

// Placeholder images (Unsplash). Replace with your own optimized assets in /public/images.
export const IMAGES = {
  hero: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=70',
  noodles: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=70',
  momo: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=300&q=70',
  thukpa: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=300&q=70',
  avatar1: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&h=160&q=70',
  avatar2: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=160&h=160&q=70',
  avatar3: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=160&h=160&q=70',
};
