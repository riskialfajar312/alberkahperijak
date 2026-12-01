import { useState } from 'react';
import { Check, Copy, HeartHandshake, Mail, MapPin, Phone, MessageCircle } from 'lucide-react';
import type { SiteSettings } from '../types.ts';
import { IslamicDivider, SafeImage } from './IslamicOrnament.tsx';

interface DonationSectionProps {
  settings: SiteSettings;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function DonationSection({ settings }: DonationSectionProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { donation, contact, profile, images, sectionTitles } = settings;

  const progress =
    donation.targetAmount > 0
      ? Math.min(100, Math.round((donation.collectedAmount / donation.targetAmount) * 100))
      : 0;

  const handleCopyAccount = async (id: string, accountNumber: string) => {
    try {
      await navigator.clipboard.writeText(accountNumber);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <section id="donasi" className="py-16 lg:py-24 bg-[#FAF8F4] border-b border-[#DCE5DF]">
      <div id="kontak" className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#9B7420] mb-2">
            Infaq, Wakaf &amp; Layanan Jamaah
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#0D3B2A] mb-3">
            {sectionTitles.donationTitle}
          </h2>
          <p className="text-base text-[#52635A] leading-relaxed">
            {sectionTitles.donationSubtitle}
          </p>
          <IslamicDivider />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Pembangunan & Rekening Donasi */}
          <div className="lg:col-span-7 bg-white border border-[#DCE5DF] rounded-xl overflow-hidden flex flex-col justify-between">
            <div>
              <div className="h-52 overflow-hidden border-b border-[#DCE5DF]">
                <SafeImage
                  src={images.donationBannerUrl}
                  alt={donation.renovationTitle}
                  fallbackTitle="Program Pembangunan Musholla"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6 sm:p-8">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#9B7420] mb-2">
                  <HeartHandshake className="w-4 h-4" />
                  <span>Pembangunan &amp; Pemeliharaan</span>
                </div>
                <h3 className="font-serif text-2xl font-bold text-[#0D3B2A] mb-3">
                  {donation.renovationTitle}
                </h3>
                <p className="text-sm sm:text-[15px] text-[#3A4D43] leading-relaxed mb-6">
                  {donation.renovationDescription}
                </p>

                {/* Progress Bar */}
                <div className="p-4 rounded-lg bg-[#FAF8F4] border border-[#DCE5DF] mb-6">
                  <div className="flex items-baseline justify-between gap-4 mb-2">
                    <span className="text-xs font-medium text-[#52635A]">Dana Terkumpul</span>
                    <span className="text-xs font-mono font-semibold tabular-nums text-[#0D3B2A]">
                      {progress}% dari Target
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-[#DCE5DF] rounded-full overflow-hidden mb-2.5">
                    <div
                      className="h-full bg-[#0D3B2A] rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-mono tabular-nums">
                    <span className="font-semibold text-[#0D3B2A]">
                      {formatRupiah(donation.collectedAmount)}
                    </span>
                    <span className="text-[#52635A]">
                      Target: {formatRupiah(donation.targetAmount)}
                    </span>
                  </div>
                </div>

                {/* Rekening Donasi */}
                <h4 className="text-sm font-semibold text-[#0D3B2A] mb-3">
                  Rekening Resmi Donasi Musholla
                </h4>
                <div className="space-y-3">
                  {donation.accounts.map((acc) => {
                    const isCopied = copiedId === acc.id;
                    return (
                      <div
                        key={acc.id}
                        className="p-4 rounded-lg border border-[#DCE5DF] bg-[#FAF8F4] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                      >
                        <div>
                          <p className="text-xs font-semibold text-[#9B7420]">{acc.bankName}</p>
                          <p className="font-mono text-lg font-bold tabular-nums text-[#0D3B2A] mt-0.5">
                            {acc.accountNumber}
                          </p>
                          <p className="text-xs text-[#3A4D43] mt-0.5">
                            a.n. {acc.accountHolder} · {acc.purpose}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopyAccount(acc.id, acc.accountNumber)}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#0D3B2A]/20 bg-white hover:bg-[#0D3B2A] hover:text-white text-[#0D3B2A] text-xs font-semibold transition-colors shrink-0 cursor-pointer"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#16A34A]" />
                              <span>Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Salin Rekening</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Kontak Pengurus & Sekretariat */}
          <div className="lg:col-span-5 bg-[#0D3B2A] text-white rounded-xl p-6 sm:p-8 flex flex-col justify-between islamic-lattice-bg">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#E5C675] mb-2">
                Sekretariat &amp; Kontak Pengurus
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white mb-3">
                Hubungi Takmir {settings.siteName}
              </h3>
              <p className="text-sm text-[#EBF3EE]/85 leading-relaxed mb-8">
                Untuk konfirmasi transfer infaq/wakaf, pendaftaran santri TPA, layanan konsultasi keagamaan, maupun penjadwalan kegiatan warga.
              </p>

              <div className="space-y-5">
                <div className="flex items-start gap-3.5 pb-4 border-b border-white/15">
                  <Phone className="w-5 h-5 text-[#E5C675] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-[#EBF3EE]/70">Telepon Sekretariat</p>
                    <p className="text-base font-mono font-medium tabular-nums text-white mt-0.5">
                      {contact.phone}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 pb-4 border-b border-white/15">
                  <MessageCircle className="w-5 h-5 text-[#E5C675] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-[#EBF3EE]/70">WhatsApp Pengurus / Bendahara</p>
                    <p className="text-base font-mono font-medium tabular-nums text-white mt-0.5">
                      +{contact.whatsapp}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 pb-4 border-b border-white/15">
                  <Mail className="w-5 h-5 text-[#E5C675] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-[#EBF3EE]/70">Email Resmi Takmir</p>
                    <p className="text-sm font-medium text-white mt-0.5 break-all">
                      {contact.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <MapPin className="w-5 h-5 text-[#E5C675] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-[#EBF3EE]/70">Alamat &amp; Jam Layanan</p>
                    <p className="text-sm text-white mt-0.5">
                      {profile.address}, {profile.city}
                    </p>
                    <p className="text-xs text-[#E5C675] mt-1">{contact.officeHours}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/15">
              <a
                href={`https://wa.me/${contact.whatsapp.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#C59B38] hover:bg-[#D4AC4A] text-[#0D2B1F] font-semibold text-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Konfirmasi Donasi via WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
