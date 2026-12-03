import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LenisProvider } from './providers/LenisProvider';
import { PageTransitionProvider } from './providers/PageTransitionProvider';
import { GlobalShell } from './components/layout/GlobalShell';
import { HomePage } from './pages/HomePage';
import { ArtistsHubPage } from './pages/ArtistsHubPage';
import { ArtistDetailPage } from './pages/ArtistDetailPage';
import { StylesHubPage } from './pages/StylesHubPage';
import { StyleDetailPage } from './pages/StyleDetailPage';
import { GalleryPage } from './pages/GalleryPage';
import { FindTheShopPage } from './pages/FindTheShopPage';
import { BookingFormPage } from './pages/BookingFormPage';
import { SearchPage } from './pages/SearchPage';
import { LegalPage } from './pages/LegalPage';
import { NotFoundPage } from './pages/NotFoundPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <LenisProvider>
        <PageTransitionProvider>
          <GlobalShell>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/tattoo-artists" element={<ArtistsHubPage />} />
              <Route path="/tattoo-artists/:slug" element={<ArtistDetailPage />} />
              <Route path="/tattoo-styles" element={<StylesHubPage />} />
              <Route path="/tattoo-styles/:slug" element={<StyleDetailPage />} />
              <Route path="/tattoo-gallery" element={<GalleryPage />} />
              <Route path="/find-the-shop" element={<FindTheShopPage />} />
              <Route path="/tattoo-booking-form" element={<BookingFormPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/privacy-policy" element={<LegalPage docKey="privacy-policy" />} />
              <Route
                path="/terms-and-conditions"
                element={<LegalPage docKey="terms-and-conditions" />}
              />
              <Route path="/cookie-banner" element={<div />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </GlobalShell>
        </PageTransitionProvider>
      </LenisProvider>
    </BrowserRouter>
  );
};
