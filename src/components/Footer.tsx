import { Mail, MapPin, Phone } from 'lucide-react';
import type { SiteSettings } from '../types.ts';
import { MushollaLogo } from './IslamicOrnament.tsx';

interface FooterProps {
  settings: SiteSettings;
  onNavigateSection: (id: string) => void;
}

export function Footer({ settings, onNavigateSection }: FooterProps) {
  const { siteName, siteTagline, images, profile, contact } = settings;
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#08241A] text-[#EBF3EE] border-t border-[#C59B38]/30">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/15">
          {/* Brand & Address */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <MushollaLogo logoUrl={images.logoUrl} siteName={siteName} size="md" light />
              <div>
                <p className="font-serif text-xl font-bold text-white">{siteName}</p>
                <p className="text-xs text-[#E5C675]">{siteTagline}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-sm text-[#EBF3EE]/80 max-w-sm">
              <MapPin className="w-4 h-4 text-[#E5C675] shrink-0 mt-1" />
              <p>
                {profile.address}, {profile.city}
              </p>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[#E5C675] mb-4">
              Navigasi
            </h3>
            <ul className="space-y-2.5 text-sm text-[#EBF3EE]/85">
              {[
                { id: 'beranda', label: 'Beranda' },
                { id: 'profil', label: 'Profil Musholla' },
                { id: 'kegiatan', label: 'Jadwal Kegiatan' },
                { id: 'berita', label: 'Berita & Pengumuman' },
                { id: 'galeri', label: 'Galeri Foto' },
                { id: 'donasi', label: 'Informasi Donasi' },
              ].map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateSection(link.id);
                    }}
                    className="hover:text-[#E5C675] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social Media */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[#E5C675] mb-4">
              Kontak &amp; Media Sosial
            </h3>
            <div className="space-y-2.5 text-sm text-[#EBF3EE]/85 mb-5">
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#E5C675] shrink-0" />
                <span className="font-mono tabular-nums">{contact.phone}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#E5C675] shrink-0" />
                <span className="break-all">{contact.email}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
              {contact.instagram && (
                <a
                  href={contact.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg border border-white/20 hover:border-[#E5C675] hover:text-[#E5C675] transition-colors"
                >
                  Instagram
                </a>
              )}
              {contact.youtube && (
                <a
                  href={contact.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg border border-white/20 hover:border-[#E5C675] hover:text-[#E5C675] transition-colors"
                >
                  YouTube
                </a>
              )}
              {contact.facebook && (
                <a
                  href={contact.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg border border-white/20 hover:border-[#E5C675] hover:text-[#E5C675] transition-colors"
                >
                  Facebook
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#EBF3EE]/70">
          <p>
            © {currentYear} {siteName}. Seluruh hak cipta dilindungi.
          </p>
          <p>Dikelola oleh Pengurus DKM {siteName}</p>
        </div>
      </div>
    </footer>
  );
}
