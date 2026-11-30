import { Globe, QrCode, ClipboardList, Users, FileText, BarChart3, ScanLine, BookOpen, ShoppingBag, ChefHat } from 'lucide-react';
import { IMAGES } from '@/config/site';

export const FEATURES = [
  { icon: Globe, title: 'Restaurant Website', text: 'Get your own restaurant subdomain.' },
  { icon: QrCode, title: 'QR Ordering', text: 'Contactless ordering experience.' },
  { icon: ClipboardList, title: 'Order Management', text: 'Manage real-time restaurant orders.' },
  { icon: Users, title: 'Staff Management', text: 'Role-based staff access.' },
  { icon: FileText, title: 'Billing System', text: 'Manage restaurant billing easily.' },
  { icon: BarChart3, title: 'Analytics', text: 'Understand and grow your business.' },
];

export const BENEFITS = [
  'Boost Customer Experience',
  'Manage Orders & Staff Efficiently',
  'Get Real Business Insights',
  'Grow Your Revenue',
];

export const STEPS = [
  { icon: ScanLine, title: 'Scan QR Code', text: 'Customers scan the unique QR code placed on their table.' },
  { icon: BookOpen, title: 'Browse Digital Menu', text: "Customers explore the restaurant's food menu." },
  { icon: ShoppingBag, title: 'Place Order', text: 'Customers select food and submit their orders.' },
  { icon: ChefHat, title: 'Restaurant Receives Order', text: 'Staff receive orders and process them.' },
];

// PLACEHOLDER PRICES – replace once official pricing is decided (all values editable here).
export const PRICING = {
  currency: 'NPR',
  yearlyNote: 'Placeholder pricing – official plans will be announced soon.',
  plans: [
    {
      id: 'starter', name: 'Starter', tagline: 'For small cafés getting started.',
      monthly: null, yearly: null, cta: 'Start Free', highlight: false,
      features: ['Restaurant subdomain', 'Digital menu', 'Up to 5 tables with QR', 'Basic order management', '2 staff accounts'],
    },
    {
      id: 'professional', name: 'Professional', tagline: 'For growing restaurants.',
      monthly: null, yearly: null, cta: 'Get Started Free', highlight: true,
      features: ['Everything in Starter', 'Unlimited tables & QR codes', 'Kitchen workflow', 'Billing & invoices', 'Analytics & reports', 'Granular staff roles'],
    },
    {
      id: 'enterprise', name: 'Enterprise', tagline: 'For groups and large venues.',
      monthly: null, yearly: null, cta: 'Contact Sales', highlight: false,
      features: ['Everything in Professional', 'Multiple branches', 'Priority support', 'Custom branding options', 'Audit logs'],
    },
  ],
};

// PLACEHOLDER testimonials – replace with real, verified customer reviews before launch.
export const TESTIMONIALS = [
  { name: 'Bibek Thapa', role: 'Owner, Himalayan Bites', avatar: IMAGES.avatar1, rating: 5,
    quote: 'RestroCloud has completely changed how we manage our restaurant. Highly recommended!' },
  { name: 'Prerana Gurung', role: 'Owner, The Food Hub', avatar: IMAGES.avatar2, rating: 5,
    quote: 'Simple, powerful and reliable. The QR ordering feature is a game changer.' },
  { name: 'Rajesh Shrestha', role: 'Chef, La Bella Bistro', avatar: IMAGES.avatar3, rating: 5,
    quote: 'Perfect solution for modern restaurants in Nepal. Our customers love it!' },
];

export const FAQS = [
  { q: 'What is RestroCloud?', a: 'RestroCloud is a restaurant management platform that combines your restaurant website, digital menu, QR ordering, order management, staff management, billing and analytics in one place.' },
  { q: 'How does QR ordering work?', a: 'Customers scan the QR code on their table, browse your menu, choose items and submit the order. Your staff and kitchen receive it instantly in the dashboard.' },
  { q: 'Can I create my own restaurant website?', a: 'Yes. Every restaurant gets its own subdomain, such as yourrestaurant.restrocloud.com, with your branding, menu, photos and contact details.' },
  { q: 'Can I manage my restaurant staff?', a: 'Yes. Create individual accounts for managers, cashiers, waiters, kitchen staff and receptionists, and set what each person can see and do.' },
  { q: 'Does every table get a unique QR code?', a: 'Yes. Each table has its own permanent QR code with a secure, unpredictable token, so orders always reach the right restaurant and table.' },
  { q: 'Can I manage orders in real time?', a: 'Yes. New orders appear right away and move through Pending, Accepted, Preparing, Ready, Served and Completed.' },
  { q: 'Is RestroCloud suitable for small restaurants?', a: 'Yes. Start with the essentials, such as your menu and QR ordering, and add staff, billing and analytics as you grow.' },
];
