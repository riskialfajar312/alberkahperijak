import { MapPin, Users, Compass, BookOpen } from 'lucide-react';
import type { SiteSettings } from '../types.ts';
import { IslamicDivider, SafeImage } from './IslamicOrnament.tsx';

interface ProfileSectionProps {
  settings: SiteSettings;
}

export function ProfileSection({ settings }: ProfileSectionProps) {
  const { profile, images, sectionTitles } = settings;

  return (
    <section id="profil" className="py-16 lg:py-24 bg-[#FAF8F4] border-b border-[#DCE5DF]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="max-w-2xl mx-auto text-center mb-12 lg:mb-16">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#9B7420] mb-2">
            Tentang Kami · Berdiri Sejak {profile.establishedYear}
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#0D3B2A] mb-3">
            {sectionTitles.profileTitle}
          </h2>
          <p className="text-base text-[#52635A] leading-relaxed">
            {sectionTitles.profileSubtitle}
          </p>
          <IslamicDivider />
        </div>

        {/* Sejarah Musholla - 2 Column Balanced Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch mb-16">
          <div className="lg:col-span-6 flex flex-col justify-between bg-white border border-[#DCE5DF] rounded-xl p-6 sm:p-8">
            <div>
              <div className="flex items-center gap-2.5 text-sm font-semibold text-[#0D3B2A] mb-4">
                <BookOpen className="w-4 h-4 text-[#C59B38]" />
                <span>Sejarah Singkat Musholla</span>
              </div>
              <div className="space-y-4 text-[15px] sm:text-base text-[#2E3F36] leading-[1.75]">
                {profile.history.split('\n\n').map((para, idx) => (
                  <p
                    key={idx}
                    className={
                      idx === 0
                        ? 'first-letter:text-4xl first-letter:font-serif first-letter:font-bold first-letter:text-[#0D3B2A] first-letter:float-left first-letter:mr-3 first-letter:leading-none'
                        : ''
                    }
                  >
                    {para}
                  </p>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[#DCE5DF] flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#9B7420] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#0D3B2A]">Alamat Lengkap Musholla</p>
                <p className="text-sm text-[#3A4D43] mt-0.5">
                  {profile.address}, {profile.city}
                </p>
                {profile.mapNote && (
                  <p className="text-xs text-[#52635A] mt-1">{profile.mapNote}</p>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <div className="rounded-xl overflow-hidden border border-[#DCE5DF] bg-white flex flex-col">
              <SafeImage
                src={images.profileHistoryUrl}
                alt="Ruang Utama Ibadah Musholla Al Berkah"
                fallbackTitle="Ruang Ibadah Musholla"
                className="w-full h-56 sm:h-64 object-cover"
              />
              <p className="px-4 py-2.5 text-xs font-serif italic text-[#52635A] border-t border-[#DCE5DF]">
                Fig. 1 — Ruang utama salat berjamaah dengan saf karpet hijau dan mihrab kayu jati.
              </p>
            </div>

            <div className="rounded-xl overflow-hidden border border-[#DCE5DF] bg-white flex flex-col">
              <SafeImage
                src={images.profileInteriorUrl}
                alt="Kegiatan Pengajian Jamaah Musholla Al Berkah"
                fallbackTitle="Kajian Jamaah"
                className="w-full h-48 sm:h-52 object-cover"
              />
              <p className="px-4 py-2.5 text-xs font-serif italic text-[#52635A] border-t border-[#DCE5DF]">
                Fig. 2 — Suasana pengajian rutin jamaah yang hangat dan penuh kekeluargaan.
              </p>
            </div>
          </div>
        </div>

        {/* Visi & Misi */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
          <div className="lg:col-span-5 bg-[#0D3B2A] text-white rounded-xl p-7 sm:p-8 flex flex-col justify-between islamic-lattice-bg">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#E5C675] mb-3">
                <Compass className="w-4 h-4" />
                <span>Visi Musholla</span>
              </div>
              <blockquote className="font-serif text-xl sm:text-2xl leading-relaxed text-white font-medium">
                “{profile.vision}”
              </blockquote>
            </div>
            <p className="mt-6 pt-5 border-t border-white/15 text-xs text-[#EBF3EE]/80">
              Komitmen Takmir {settings.siteName} untuk kemakmuran umat dan generasi penerus.
            </p>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#DCE5DF] rounded-xl p-7 sm:p-8">
            <h3 className="font-serif text-2xl font-bold text-[#0D3B2A] mb-5">Misi &amp; Pilar Program</h3>
            <ol className="space-y-4">
              {profile.missions.map((mission, idx) => (
                <li key={idx} className="flex items-start gap-4 pb-4 border-b border-[#EEF2EF] last:border-b-0 last:pb-0">
                  <span className="font-mono tabular-nums text-sm font-semibold text-[#9B7420] pt-0.5 shrink-0">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <p className="text-[15px] text-[#2E3F36] leading-relaxed">{mission}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Struktur Pengurus DKM */}
        <div className="bg-white border border-[#DCE5DF] rounded-xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-6 border-b border-[#DCE5DF] mb-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#9B7420] mb-1">
                <Users className="w-4 h-4" />
                <span>Susunan Takmir</span>
              </div>
              <h3 className="font-serif text-2xl font-bold text-[#0D3B2A]">
                Struktur Pengurus DKM {settings.siteName}
              </h3>
            </div>
            <p className="text-xs text-[#52635A] font-medium">Masa Bakti 2024 – 2027</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {profile.boardMembers.map((member) => (
              <div
                key={member.id}
                className="p-4 rounded-lg bg-[#FAF8F4] border border-[#E6EDE8] flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs font-medium text-[#9B7420]">{member.role}</p>
                  <p className="text-base font-semibold text-[#0D3B2A] mt-1">{member.name}</p>
                </div>
                <p className="text-xs text-[#52635A] mt-3 font-mono tabular-nums">Periode {member.period}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
