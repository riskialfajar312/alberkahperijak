import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { NewsCategory, NewsItem, SiteSettings } from '../types.ts';
import { IslamicDivider, SafeImage } from './IslamicOrnament.tsx';

interface NewsSectionProps {
  settings: SiteSettings;
  news: NewsItem[];
  onSelectNews: (item: NewsItem) => void;
}

export function formatIndonesianDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function NewsSection({ settings, news, onSelectNews }: NewsSectionProps) {
  const [filter, setFilter] = useState<'all' | NewsCategory>('all');

  const filtered = filter === 'all' ? news : news.filter((item) => item.category === filter);
  const leadStory = filtered[0];
  const secondaryStories = filtered.slice(1);

  return (
    <section id="berita" className="py-16 lg:py-24 bg-[#FAF8F4] border-b border-[#DCE5DF]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#9B7420] mb-2">
              Kabar &amp; Warta Jamaah
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#0D3B2A] mb-2">
              {settings.sectionTitles.newsTitle}
            </h2>
            <p className="text-base text-[#52635A] leading-relaxed">
              {settings.sectionTitles.newsSubtitle}
            </p>
          </div>

          <div
            className="flex items-center gap-1 p-1 bg-white border border-[#DCE5DF] rounded-lg self-start md:self-auto"
            role="tablist"
            aria-label="Filter berita dan pengumuman"
          >
            {[
              { key: 'all' as const, label: 'Semua' },
              { key: 'berita' as const, label: 'Berita' },
              { key: 'pengumuman' as const, label: 'Pengumuman' },
            ].map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.key)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'bg-[#0D3B2A] text-white' : 'text-[#3A4D43] hover:text-[#0D3B2A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <IslamicDivider />

        {filtered.length === 0 ? (
          <div className="text-center py-14 bg-white border border-[#DCE5DF] rounded-xl mt-8">
            <p className="text-sm text-[#52635A]">Belum ada berita atau pengumuman yang dipublikasikan.</p>
          </div>
        ) : (
          <div className="space-y-8 mt-8">
            {/* Lead Story */}
            {leadStory && (
              <article className="bg-white border border-[#DCE5DF] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch hover:border-[#C59B38] transition-colors">
                <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-[340px]">
                  <SafeImage
                    src={leadStory.imageUrl}
                    alt={leadStory.title}
                    fallbackTitle={leadStory.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-medium text-[#9B7420] mb-3">
                      <span>{leadStory.category === 'pengumuman' ? 'Pengumuman Resmi' : 'Berita Utama'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatIndonesianDate(leadStory.publishedAt)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#52635A]">{leadStory.author}</span>
                    </div>

                    <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#0D3B2A] leading-snug mb-4">
                      {leadStory.title}
                    </h3>

                    <p className="text-[15px] text-[#3A4D43] leading-relaxed mb-6">
                      {leadStory.excerpt}
                    </p>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => onSelectNews(leadStory)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0D3B2A] hover:bg-[#14533C] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>Baca Selengkapnya</span>
                      <ArrowRight className="w-4 h-4 text-[#E5C675]" />
                    </button>
                  </div>
                </div>
              </article>
            )}

            {/* Secondary Grid */}
            {secondaryStories.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {secondaryStories.map((item) => (
                  <article
                    key={item.id}
                    className="bg-white border border-[#DCE5DF] rounded-xl overflow-hidden flex flex-col justify-between hover:border-[#C59B38] transition-colors"
                  >
                    <div>
                      <div className="h-48 overflow-hidden border-b border-[#DCE5DF]">
                        <SafeImage
                          src={item.imageUrl}
                          alt={item.title}
                          fallbackTitle={item.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-6">
                        <div className="flex items-center gap-2 text-xs font-medium text-[#9B7420] mb-2">
                          <span>{item.category === 'pengumuman' ? 'Pengumuman' : 'Berita'}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatIndonesianDate(item.publishedAt)}</span>
                        </div>

                        <h3 className="font-serif text-xl font-bold text-[#0D3B2A] leading-snug mb-2.5">
                          {item.title}
                        </h3>

                        <p className="text-sm text-[#3A4D43] leading-relaxed line-clamp-3">
                          {item.excerpt}
                        </p>
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-2">
                      <button
                        type="button"
                        onClick={() => onSelectNews(item)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D3B2A] hover:text-[#9B7420] transition-colors cursor-pointer"
                      >
                        <span>Baca Detail Berita</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
