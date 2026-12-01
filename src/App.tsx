import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import type { NewsItem, SiteData } from './types.ts';
import { Header } from './components/Header.tsx';
import { HeroBanner } from './components/HeroBanner.tsx';
import { ProfileSection } from './components/ProfileSection.tsx';
import { ScheduleSection } from './components/ScheduleSection.tsx';
import { NewsSection } from './components/NewsSection.tsx';
import { NewsDetailView } from './components/NewsDetailView.tsx';
import { GallerySection } from './components/GallerySection.tsx';
import { DonationSection } from './components/DonationSection.tsx';
import { Footer } from './components/Footer.tsx';
import { AdminAuthModal } from './components/AdminAuthModal.tsx';
import { AdminDashboard } from './components/AdminDashboard.tsx';

export default function App() {
  const [siteData, setSiteData] = useState<SiteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Selected news article for dedicated Detail Berita page
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);

  // Admin auth token held strictly in React state memory
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [adminUsername, setAdminUsername] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [viewMode, setViewMode] = useState<'public' | 'admin'>('public');

  useEffect(() => {
    let active = true;
    fetch('/api/site')
      .then(async (res) => {
        if (!res.ok) throw new Error('Gagal memuat data website.');
        return res.json() as Promise<SiteData>;
      })
      .then((data) => {
        if (active) {
          setSiteData(data);
          document.title = `${data.settings.siteName} — Pusat Informasi Ibadah & Kegiatan Jamaah`;
        }
      })
      .catch((err) => {
        if (active) {
          setLoadError(err instanceof Error ? err.message : 'Terjadi kesalahan saat memuat data.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleNavigateSection = (sectionId: string) => {
    if (selectedNews) {
      setSelectedNews(null);
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenAdmin = () => {
    if (authToken) {
      setViewMode('admin');
    } else {
      setShowAuthModal(true);
    }
  };

  const handleAuthenticated = (token: string, username: string) => {
    setAuthToken(token);
    setAdminUsername(username);
    setShowAuthModal(false);
    setViewMode('admin');
  };

  const handleLogout = () => {
    setAuthToken(null);
    setAdminUsername(null);
    setViewMode('public');
  };

  const handleSiteDataChange = (nextData: SiteData) => {
    setSiteData(nextData);
    document.title = `${nextData.settings.siteName} — Pusat Informasi Ibadah & Kegiatan Jamaah`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] flex flex-col items-center justify-center gap-3 text-[#0D3B2A]">
        <Loader2 className="w-7 h-7 animate-spin" />
        <p className="font-serif text-lg font-medium">Memuat Website Musholla Al Berkah...</p>
      </div>
    );
  }

  if (loadError || !siteData) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] flex flex-col items-center justify-center p-6 text-center">
        <p className="font-serif text-2xl font-bold text-[#0D3B2A] mb-2">Gagal Memuat Halaman</p>
        <p className="text-sm text-[#52635A] mb-4">{loadError || 'Data tidak tersedia.'}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-5 py-2.5 rounded-lg bg-[#0D3B2A] text-white text-sm font-semibold cursor-pointer"
        >
          Muat Ulang
        </button>
      </div>
    );
  }

  if (viewMode === 'admin' && authToken && adminUsername) {
    return (
      <AdminDashboard
        siteData={siteData}
        authToken={authToken}
        adminUsername={adminUsername}
        onSiteDataChange={handleSiteDataChange}
        onExitToSite={() => setViewMode('public')}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#17261F]">
      <Header
        siteName={siteData.settings.siteName}
        logoUrl={siteData.settings.images.logoUrl}
        isAdmin={Boolean(authToken)}
        onNavigateSection={handleNavigateSection}
        onOpenAdmin={handleOpenAdmin}
      />

      {selectedNews ? (
        <NewsDetailView
          article={selectedNews}
          otherNews={siteData.news}
          onBack={() => {
            setSelectedNews(null);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onSelectNews={(item) => {
            setSelectedNews(item);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      ) : (
        <main className="flex-1">
          <HeroBanner
            siteName={siteData.settings.siteName}
            heroTitle={siteData.settings.heroTitle}
            heroSubtitle={siteData.settings.heroSubtitle}
            heroCtaText={siteData.settings.heroCtaText}
            heroBannerUrl={siteData.settings.images.heroBannerUrl}
            address={`${siteData.settings.profile.address}, ${siteData.settings.profile.city}`}
            prayerTimes={siteData.settings.prayerTimes}
            onViewActivities={() => handleNavigateSection('kegiatan')}
          />

          <ProfileSection settings={siteData.settings} />

          <ScheduleSection settings={siteData.settings} schedules={siteData.schedules} />

          <NewsSection
            settings={siteData.settings}
            news={siteData.news}
            onSelectNews={(item) => {
              setSelectedNews(item);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />

          <GallerySection settings={siteData.settings} gallery={siteData.gallery} />

          <DonationSection settings={siteData.settings} />
        </main>
      )}

      <Footer settings={siteData.settings} onNavigateSection={handleNavigateSection} />

      {showAuthModal && (
        <AdminAuthModal
          siteName={siteData.settings.siteName}
          logoUrl={siteData.settings.images.logoUrl}
          onClose={() => setShowAuthModal(false)}
          onAuthenticated={handleAuthenticated}
        />
      )}
    </div>
  );
}
