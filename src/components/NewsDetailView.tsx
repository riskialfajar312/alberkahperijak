import { ArrowLeft, Calendar, User } from 'lucide-react';
import type { NewsItem } from '../types.ts';
import { formatIndonesianDate } from './NewsSection.tsx';
import { IslamicDivider, SafeImage } from './IslamicOrnament.tsx';

interface NewsDetailViewProps {
  article: NewsItem;
  otherNews: NewsItem[];
  onBack: () => void;
  onSelectNews: (item: NewsItem) => void;
}

export function NewsDetailView({ article, otherNews, onBack, onSelectNews }: NewsDetailViewProps) {
  const related = otherNews.filter((n) => n.id !== article.id).slice(0, 3);

  return (
    <main className="min-h-[80vh] bg-[#FAF8F4] py-10 sm:py-16">
      <div className="max-w-[920px] mx-auto px-4 sm:px-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#DCE5DF] bg-white hover:bg-[#EBF3EE] text-sm font-semibold text-[#0D3B2A] transition-colors cursor-pointer mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Halaman Utama</span>
        </button>

        <article className="bg-white border border-[#DCE5DF] rounded-xl overflow-hidden">
          <div className="p-6 sm:p-10 lg:p-12">
            {/* Editorial Metadata */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#9B7420] mb-4">
              <span>{article.category === 'pengumuman' ? 'Pengumuman Resmi' : 'Berita Musholla'}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5 text-[#52635A]">
                <Calendar className="w-3.5 h-3.5" />
                {formatIndonesianDate(article.publishedAt)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5 text-[#52635A]">
                <User className="w-3.5 h-3.5" />
                {article.author}
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#0D3B2A] leading-tight mb-6">
              {article.title}
            </h1>

            <p className="text-base sm:text-lg text-[#52635A] leading-relaxed mb-8 pb-6 border-b border-[#DCE5DF]">
              {article.excerpt}
            </p>

            {/* Full Article Image */}
            <figure className="mb-8">
              <div className="rounded-xl overflow-hidden border border-[#DCE5DF]">
                <SafeImage
                  src={article.imageUrl}
                  alt={article.title}
                  fallbackTitle={article.title}
                  className="w-full max-h-[460px] object-cover"
                />
              </div>
              <figcaption className="text-xs font-serif italic text-[#52635A] mt-2.5">
                Dokumentasi — {article.title} ({formatIndonesianDate(article.publishedAt)}).
              </figcaption>
            </figure>

            {/* Optimal Reading Column */}
            <div className="max-w-prose mx-auto space-y-5 text-base text-[#17261F] leading-[1.8]">
              {article.content.split('\n\n').map((para, idx) => (
                <p
                  key={idx}
                  className={
                    idx === 0
                      ? 'whitespace-pre-line first-letter:text-5xl first-letter:font-serif first-letter:font-bold first-letter:text-[#0D3B2A] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none'
                      : 'whitespace-pre-line'
                  }
                >
                  {para}
                </p>
              ))}
            </div>
          </div>
        </article>

        {/* Related Articles */}
        {related.length > 0 && (
          <section className="mt-14">
            <IslamicDivider />
            <h2 className="font-serif text-2xl font-bold text-[#0D3B2A] mt-6 mb-6">
              Berita &amp; Pengumuman Lainnya
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {related.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectNews(item)}
                  className="text-left bg-white border border-[#DCE5DF] rounded-xl overflow-hidden hover:border-[#C59B38] transition-colors cursor-pointer flex flex-col"
                >
                  <div className="h-36 w-full overflow-hidden border-b border-[#DCE5DF]">
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.title}
                      fallbackTitle={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <div className="text-xs font-medium text-[#9B7420] mb-1.5">
                      {item.category === 'pengumuman' ? 'Pengumuman' : 'Berita'} · {formatIndonesianDate(item.publishedAt)}
                    </div>
                    <h3 className="font-serif text-base font-bold text-[#0D3B2A] leading-snug line-clamp-2">
                      {item.title}
                    </h3>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
