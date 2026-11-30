import Hero from '@/features/landing/sections/Hero';
import Features from '@/features/landing/sections/Features';
import DashboardShowcase from '@/features/landing/sections/DashboardShowcase';
import HowItWorks from '@/features/landing/sections/HowItWorks';
import Pricing from '@/features/landing/sections/Pricing';
import Testimonials from '@/features/landing/sections/Testimonials';
import Faq from '@/features/landing/sections/Faq';
import FinalCta from '@/features/landing/sections/FinalCta';

export default function HomePage() {
  return (
    <>
      <Hero />
      <Features />
      <DashboardShowcase />
      <HowItWorks />
      <Pricing />
      <Testimonials />
      <Faq />
      <FinalCta />
    </>
  );
}
