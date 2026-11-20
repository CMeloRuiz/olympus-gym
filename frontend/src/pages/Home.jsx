import { useDocumentMeta } from '../hooks/useDocumentMeta.js';

import Hero from '../sections/Hero.jsx';
import Metrics from '../sections/Metrics.jsx';
import WhyOlympus from '../sections/WhyOlympus.jsx';
import About from '../sections/About.jsx';
import Services from '../sections/Services.jsx';
import Announcements from '../sections/Announcements.jsx';
import Experience from '../sections/Experience.jsx';
import FeaturedShop from '../sections/FeaturedShop.jsx';
import Plans from '../sections/Plans.jsx';
import Testimonials from '../sections/Testimonials.jsx';
import Location from '../sections/Location.jsx';
import FinalCta from '../sections/FinalCta.jsx';

export default function Home() {
  useDocumentMeta(
    null,
    'Gimnasio en Villapinzon, Cundinamarca. Musculacion, cardio y entrenamiento funcional con acompanamiento real, planes mensuales y tienda de suplementos.'
  );

  return (
    <>
      <Hero />
      <Metrics />
      <WhyOlympus />
      <About />
      <Services />
      <Announcements />
      <Experience />
      <FeaturedShop />
      <Plans />
      <Testimonials />
      <Location />
      <FinalCta />
    </>
  );
}
