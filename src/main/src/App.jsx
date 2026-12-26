import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { ContentProvider, useContent } from './lib/content.jsx';
import Layout from './site/Layout.jsx';
import {
  AboutPage, CareersPage, ContactPage, Home, LegalPage, NotFound, PortfolioPage, PricingPage, ProductDetail,
  ProductsPage, ProjectDetail, ServiceDetail, ServicesPage, TeamPage, CaseStudiesPage,
} from './site/pages.jsx';
import { CaseStudyPage } from './site/casestudy.jsx';
import { HirePage } from './site/hire.jsx';

// The dashboard is loaded only when someone opens /admin, so visitors never download it.
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));
const DevGallery = import.meta.env.DEV ? lazy(() => import('./site/devgallery.jsx')) : null;
const DevFilm = import.meta.env.DEV ? lazy(() => import('./site/devfilm.jsx')) : null;

function Loader() {
  return <div className="grid min-h-screen place-items-center"><div className="size-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" /></div>;
}

function Site() {
  const { content, error } = useContent();
  if (error) return <div className="grid min-h-screen place-items-center p-6 text-center text-muted">The website could not load. Please refresh the page.<br />({error})</div>;
  if (!content) return <Loader />;
  return (
    <Routes>
      <Route path="/admin/*" element={<Suspense fallback={<Loader />}><AdminApp /></Suspense>} />
      {DevGallery && <Route path="/dev/mocks" element={<Suspense fallback={<Loader />}><DevGallery /></Suspense>} />}
      {DevFilm && <Route path="/dev/film" element={<Suspense fallback={<Loader />}><DevFilm /></Suspense>} />}
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="services/:id" element={<ServiceDetail />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="products/:id" element={<ProductDetail />} />
        <Route path="portfolio" element={<PortfolioPage />} />
        <Route path="portfolio/:id" element={<ProjectDetail />} />
        <Route path="case-studies" element={<CaseStudiesPage />} />
        <Route path="case-study/:id" element={<CaseStudyPage />} />
        <Route path="pricing" element={<PricingPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="team" element={<TeamPage />} />
        <Route path="careers" element={<CareersPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="hire-us" element={<HirePage />} />
        <Route path="legal/:id" element={<LegalPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return <ContentProvider><Site /></ContentProvider>;
}
