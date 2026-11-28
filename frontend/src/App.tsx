import { useTranslation } from 'react-i18next';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AboutPage } from './pages/AboutPage';
import { CropDetailsPage } from './pages/CropDetailsPage';
import { HomePage } from './pages/HomePage';
import { RecommendationPage } from './pages/RecommendationPage';
import { RegionalExplorerPage } from './pages/RegionalExplorerPage';
import { ResultsPage } from './pages/ResultsPage';

export function App() {
  const { t } = useTranslation();

  return (
    <BrowserRouter>
      <div className="flex min-h-dvh flex-col bg-[#F8FAF7] text-[#172B1F]">
        <a href="#main-content" className="skip-link">
          {t('common.skipToContent')}
        </a>
        <Navbar />
        <main id="main-content" tabIndex={-1} className="flex-1">
          <ErrorBoundary>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/regional-crops" element={<RegionalExplorerPage />} />
              <Route path="/recommend" element={<RecommendationPage />} />
              <Route path="/results" element={<ResultsPage />} />
              <Route path="/crops/:id" element={<CropDetailsPage />} />
              <Route path="/about" element={<AboutPage />} />
            </Routes>
          </ErrorBoundary>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
