import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import type { GalleryItem, SiteSettings } from '../types.ts';
import { formatIndonesianDate } from './NewsSection.tsx';
import { IslamicDivider, SafeImage } from './IslamicOrnament.tsx';

interface GallerySectionProps {
  settings: SiteSettings;
  gallery: GalleryItem[];
}

export function GallerySection({ settings, gallery }: GallerySectionProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedIndex(null);
      } else if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % gallery.length));
      } else if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) => (prev === null ? null : (prev - 1 + gallery.length) % gallery.length));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, gallery.length]);

  const activePhoto = selectedIndex !== null ? gallery[selectedIndex] : null;

  return (
    <section id="galeri" className="py-16 lg:py-24 bg-white border-b border-[#DCE5DF]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#9B7420] mb-2">
            Dokumentasi Jamaah
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#0D3B2A] mb-3">
            {settings.sectionTitles.galleryTitle}
          </h2>
          <p className="text-base text-[#52635A] leading-relaxed">
            {settings.sectionTitles.gallerySubtitle}
          </p>
          <IslamicDivider />
        </div>

        {gallery.length === 0 ? (
          <div className="text-center py-14 border border-[#DCE5DF] rounded-xl bg-[#FAF8F4]">
            <p className="text-sm text-[#52635A]">Belum ada foto dokumentasi kegiatan di galeri.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {gallery.map((photo, index) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setSelectedIndex(index)}
                className="group text-left rounded-xl overflow-hidden border border-[#DCE5DF] bg-[#FAF8F4] hover:border-[#C59B38] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B2A]"
              >
                <div className="relative h-60 overflow-hidden">
                  <SafeImage
                    src={photo.imageUrl}
                    alt={photo.title}
                    fallbackTitle={photo.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-4">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/95 text-[#0D3B2A] text-xs font-semibold">
                      <Maximize2 className="w-3.5 h-3.5" />
                      Perbesar
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-2 text-xs text-[#9B7420] font-medium mb-1">
                    <span>{photo.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#52635A]">{formatIndonesianDate(photo.date)}</span>
                  </div>
                  <h3 className="font-serif text-base font-bold text-[#0D3B2A] leading-snug">
                    {photo.title}
                  </h3>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {activePhoto && selectedIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onClick={() => setSelectedIndex(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-[#0D2B1F] border border-white/15 rounded-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/15 text-white">
              <div className="min-w-0 pr-4">
                <p className="text-xs text-[#E5C675]">
                  {activePhoto.category} · {formatIndonesianDate(activePhoto.date)}
                </p>
                <h3 className="font-serif text-lg font-semibold truncate">{activePhoto.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Tutup pratinjau foto"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative bg-black flex items-center justify-center">
              <SafeImage
                src={activePhoto.imageUrl}
                alt={activePhoto.title}
                fallbackTitle={activePhoto.title}
                className="max-h-[72vh] w-auto max-w-full object-contain"
              />

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setSelectedIndex((selectedIndex - 1 + gallery.length) % gallery.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-lg bg-black/60 hover:bg-black/80 text-white border border-white/20 cursor-pointer"
                    aria-label="Foto sebelumnya"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedIndex((selectedIndex + 1) % gallery.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-lg bg-black/60 hover:bg-black/80 text-white border border-white/20 cursor-pointer"
                    aria-label="Foto berikutnya"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
