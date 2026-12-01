import { ArrowDown, Clock, MapPin } from 'lucide-react';
import type { PrayerTime } from '../types.ts';
import { SafeImage } from './IslamicOrnament.tsx';

interface HeroBannerProps {
  siteName: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaText: string;
  heroBannerUrl: string;
  address: string;
  prayerTimes: PrayerTime[];
  onViewActivities: () => void;
}

function getNextPrayerWita(prayerTimes: PrayerTime[]): PrayerTime | null {
  if (!prayerTimes.length) return null;
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Makassar',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const [hStr, mStr] = formatter.format(new Date()).split(':');
  const currentMinutes = Number(hStr) * 60 + Number(mStr);

  for (const p of prayerTimes) {
    const [h, m] = p.time.split(':').map(Number);
    if (!Number.isNaN(h) && !Number.isNaN(m)) {
      if (h * 60 + m > currentMinutes) {
        return p;
      }
    }
  }
  return prayerTimes[0];
}

export function HeroBanner({
  siteName,
  heroTitle,
  heroSubtitle,
  heroCtaText,
  heroBannerUrl,
  address,
  prayerTimes,
  onViewActivities,
}: HeroBannerProps) {
  const nextPrayer = getNextPrayerWita(prayerTimes);

  return (
    <section id="beranda" className="relative bg-[#0D3B2A] text-white overflow-hidden">
      {/* Full-bleed Hero Media with measured scrim */}
      <div className="relative min-h-[540px] lg:min-h-[620px] flex items-center">
        <SafeImage
          src={heroBannerUrl}
          alt={`Foto Utama ${siteName}`}
          fallbackTitle={siteName}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#072318]/92 via-[#0D3B2A]/75 to-[#0D3B2A]/35"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#072318]/85 via-transparent to-black/25"
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-20 lg:py-28">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-medium tracking-widest uppercase text-[#E5C675] mb-4">
              {siteName} · Pusat Ibadah &amp; Ukhuwah
            </p>

            <h1 className="font-serif text-3xl sm:text-5xl lg:text-[54px] font-bold leading-[1.12] tracking-tight text-white mb-5">
              {heroTitle}
            </h1>

            <p className="text-base sm:text-lg text-[#EBF3EE]/90 leading-relaxed max-w-xl mb-8">
              {heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onViewActivities}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#C59B38] hover:bg-[#D4AC4A] text-[#0D2B1F] font-semibold text-sm sm:text-base transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>{heroCtaText}</span>
                <ArrowDown className="w-4 h-4" />
              </button>

              <a
                href="#donasi"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg border border-white/30 bg-white/10 hover:bg-white/15 text-white font-medium text-sm sm:text-base transition-colors whitespace-nowrap"
              >
                <span>Infaq &amp; Donasi</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Operational Prayer & Location Ribbon below Hero */}
      <div className="relative z-10 bg-[#08291D] border-t border-[#C59B38]/30">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2 text-[#EBF3EE]/90">
            <MapPin className="w-4 h-4 text-[#E5C675] shrink-0" />
            <span className="truncate">{address}</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[#EBF3EE]">
            {nextPrayer && (
              <span className="inline-flex items-center gap-1.5 font-medium text-[#E5C675]">
                <Clock className="w-4 h-4 shrink-0" />
                <span>
                  Salat Berikutnya: {nextPrayer.name} <span className="font-mono tabular-nums">{nextPrayer.time} WITA</span>
                </span>
              </span>
            )}
            <div className="hidden sm:flex items-center gap-4 text-xs text-white/75 font-mono tabular-nums">
              {prayerTimes.map((pt) => (
                <span key={pt.name}>
                  {pt.name} {pt.time}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
