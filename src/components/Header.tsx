import { useState } from 'react';
import { Menu, X, ShieldCheck, LogIn } from 'lucide-react';
import { MushollaLogo } from './IslamicOrnament.tsx';

interface HeaderProps {
  siteName: string;
  logoUrl: string;
  isAdmin: boolean;
  onNavigateSection: (sectionId: string) => void;
  onOpenAdmin: () => void;
}

const NAV_ITEMS = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'profil', label: 'Profil' },
  { id: 'kegiatan', label: 'Kegiatan' },
  { id: 'jadwal', label: 'Jadwal' },
  { id: 'berita', label: 'Berita' },
  { id: 'galeri', label: 'Galeri' },
  { id: 'kontak', label: 'Kontak' },
];

export function Header({ siteName, logoUrl, isAdmin, onNavigateSection, onOpenAdmin }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#DCE5DF]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Logo & Name */}
        <a
          href="#beranda"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('beranda');
          }}
          className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B2A] rounded-lg"
        >
          <MushollaLogo logoUrl={logoUrl} siteName={siteName} size="sm" />
          <span className="font-serif text-lg sm:text-xl font-bold tracking-tight text-[#0D3B2A] whitespace-nowrap">
            {siteName}
          </span>
        </a>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#3A4D43]" aria-label="Navigasi Utama">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(item.id);
              }}
              className="py-1 whitespace-nowrap shrink-0 hover:text-[#0D3B2A] transition-colors relative after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 hover:after:w-full after:bg-[#C59B38] after:transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B2A] rounded"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-[#0D3B2A] text-white hover:bg-[#14533C] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B38]"
          >
            {isAdmin ? <ShieldCheck className="w-4 h-4 text-[#E5C675]" /> : <LogIn className="w-4 h-4 text-[#E5C675]" />}
            <span>{isAdmin ? 'Dashboard Admin' : 'Login Admin'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2.5 rounded-lg text-[#0D3B2A] hover:bg-[#EBF3EE] transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#DCE5DF] bg-white px-4 py-3">
          <nav className="grid grid-cols-2 gap-1" aria-label="Navigasi Seluler">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className="px-3 py-2.5 text-sm font-medium text-[#17261F] hover:bg-[#EBF3EE] hover:text-[#0D3B2A] rounded-lg transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
