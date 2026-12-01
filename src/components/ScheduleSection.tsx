import { useState } from 'react';
import { Calendar, Clock, MapPin, User } from 'lucide-react';
import type { ScheduleCategory, ScheduleItem, SiteSettings } from '../types.ts';
import { IslamicDivider, SafeImage } from './IslamicOrnament.tsx';

interface ScheduleSectionProps {
  settings: SiteSettings;
  schedules: ScheduleItem[];
}

const CATEGORY_LABELS: Record<ScheduleCategory, string> = {
  pengajian: 'Pengajian Rutin',
  jumat: 'Kegiatan Jumat',
  ramadan: 'Kegiatan Ramadan',
  lainnya: 'Keagamaan Lainnya',
};

const FILTER_TABS: Array<{ key: 'all' | ScheduleCategory; label: string }> = [
  { key: 'all', label: 'Semua Kegiatan' },
  { key: 'pengajian', label: 'Pengajian Rutin' },
  { key: 'jumat', label: 'Kegiatan Jumat' },
  { key: 'ramadan', label: 'Kegiatan Ramadan' },
  { key: 'lainnya', label: 'Lainnya' },
];

export function ScheduleSection({ settings, schedules }: ScheduleSectionProps) {
  const [activeFilter, setActiveFilter] = useState<'all' | ScheduleCategory>('all');

  const filteredSchedules =
    activeFilter === 'all' ? schedules : schedules.filter((item) => item.category === activeFilter);

  return (
    <section id="kegiatan" className="py-16 lg:py-24 bg-white border-b border-[#DCE5DF]">
      <div id="jadwal" className="max-w-[1200px] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="max-w-2xl mx-auto text-center mb-12">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#9B7420] mb-2">
            Ibadah &amp; Pembinaan Umat
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#0D3B2A] mb-3">
            {settings.sectionTitles.scheduleTitle}
          </h2>
          <p className="text-base text-[#52635A] leading-relaxed">
            {settings.sectionTitles.scheduleSubtitle}
          </p>
          <IslamicDivider />
        </div>

        {/* Jadwal Salat 5 Waktu + Feature Photo */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch mb-14">
          <div className="lg:col-span-7 bg-[#0D3B2A] text-white rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-5 border-b border-white/15">
              <div>
                <h3 className="font-serif text-2xl font-bold text-white">Jadwal Salat Wajib Berjamaah</h3>
                <p className="text-xs sm:text-sm text-[#EBF3EE]/80 mt-1">
                  Waktu Indonesia Tengah (WITA) · Tanah Grogot, Kabupaten Paser
                </p>
              </div>
              <span className="text-xs font-medium text-[#E5C675] whitespace-nowrap">
                Acuan Kemenag RI Kab. Paser
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 my-6">
              {settings.prayerTimes.map((pt) => (
                <div
                  key={pt.name}
                  className="rounded-lg bg-white/10 border border-white/15 p-3.5 text-center flex flex-col justify-between"
                >
                  <span className="text-xs font-medium text-[#E5C675]">{pt.name}</span>
                  <span className="text-2xl font-mono font-semibold tabular-nums text-white my-1.5">
                    {pt.time}
                  </span>
                  <span className="text-[11px] text-[#EBF3EE]/75 font-mono tabular-nums">
                    Iqamah {pt.iqamah}
                  </span>
                </div>
              ))}
            </div>

            <p className="text-xs text-[#EBF3EE]/80 leading-relaxed">
              Pintu ruang utama dibuka 20 menit sebelum adzan. Tersedia perlengkapan salat bersih untuk musafir.
            </p>
          </div>

          <div className="lg:col-span-5 rounded-xl overflow-hidden border border-[#DCE5DF] bg-[#FAF8F4] flex flex-col">
            <SafeImage
              src={settings.images.scheduleBannerUrl}
              alt="Kegiatan Pendidikan Al-Qur'an di Musholla Al Berkah"
              fallbackTitle="Kegiatan Pendidikan & Pembinaan"
              className="w-full h-60 lg:h-full object-cover"
            />
          </div>
        </div>

        {/* Filter Bar untuk Jadwal Kegiatan */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <h3 className="font-serif text-2xl font-bold text-[#0D3B2A]">
            Agenda Kegiatan Musholla
          </h3>

          <div
            className="flex items-center gap-1 p-1 bg-[#F2F5F3] border border-[#DCE5DF] rounded-lg overflow-x-auto"
            role="tablist"
            aria-label="Filter kategori kegiatan"
          >
            {FILTER_TABS.map((tab) => {
              const active = activeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveFilter(tab.key)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0D3B2A] text-white shadow-xs'
                      : 'text-[#3A4D43] hover:text-[#0D3B2A] hover:bg-white/60'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Schedule Cards Grid */}
        {filteredSchedules.length === 0 ? (
          <div className="text-center py-12 border border-[#DCE5DF] rounded-xl bg-[#FAF8F4]">
            <p className="text-sm text-[#52635A]">Belum ada jadwal untuk kategori ini.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredSchedules.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-[#DCE5DF] bg-[#FAF8F4] p-6 flex flex-col justify-between hover:border-[#C59B38] transition-colors"
              >
                <div>
                  {/* Zero-pill unboxed metadata */}
                  <div className="flex items-center gap-2 text-xs font-medium text-[#9B7420] mb-2">
                    <span>{CATEGORY_LABELS[item.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.dayOrDate}</span>
                  </div>

                  <h4 className="font-serif text-xl font-bold text-[#0D3B2A] leading-snug mb-2.5">
                    {item.title}
                  </h4>

                  <p className="text-sm text-[#3A4D43] leading-relaxed mb-5">
                    {item.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#DCE5DF] space-y-2 text-xs text-[#52635A]">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#0D3B2A] shrink-0" />
                    <span className="font-mono tabular-nums font-medium text-[#17261F]">{item.time}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-[#0D3B2A] shrink-0" />
                    <span>{item.speakerOrLead}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#0D3B2A] shrink-0" />
                    <span>{item.location}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2 text-xs text-[#52635A]">
          <Calendar className="w-3.5 h-3.5 text-[#9B7420]" />
          <span>Perubahan jadwal mendadak akan diumumkan melalui papan informasi dan kolom Pengumuman.</span>
        </div>
      </div>
    </section>
  );
}
