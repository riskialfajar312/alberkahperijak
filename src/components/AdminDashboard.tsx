import { useState } from 'react';
import {
  LayoutDashboard,
  Newspaper,
  Image as ImageIcon,
  CalendarDays,
  Palette,
  Building2,
  LogOut,
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  Save,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Download,
} from 'lucide-react';
import type {
  GalleryItem,
  NewsCategory,
  NewsItem,
  ScheduleCategory,
  ScheduleItem,
  SiteData,
  SiteSettings,
} from '../types.ts';
import { MushollaLogo, SafeImage } from './IslamicOrnament.tsx';
import { ImageField } from './ImageField.tsx';
import { formatIndonesianDate } from './NewsSection.tsx';

interface AdminDashboardProps {
  siteData: SiteData;
  authToken: string;
  adminUsername: string;
  onSiteDataChange: (nextData: SiteData) => void;
  onExitToSite: () => void;
  onLogout: () => void;
}

type AdminTab = 'overview' | 'news' | 'gallery' | 'banner-media' | 'schedules' | 'profile-contact';

export function AdminDashboard({
  siteData,
  authToken,
  adminUsername,
  onSiteDataChange,
  onExitToSite,
  onLogout,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [saving, setSaving] = useState(false);

  // Editable settings state
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(() => structuredClone(siteData.settings));

  // News form state
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);
  const [newsForm, setNewsForm] = useState<{
    title: string;
    category: NewsCategory;
    publishedAt: string;
    author: string;
    imageUrl: string;
    excerpt: string;
    content: string;
  }>({
    title: '',
    category: 'berita',
    publishedAt: new Date().toISOString().slice(0, 10),
    author: 'Takmir Musholla Al Berkah',
    imageUrl: '/src/assets/images/musholla_kajian_jamaah_1796105431797.jpg',
    excerpt: '',
    content: '',
  });

  // Gallery form state
  const [galleryForm, setGalleryForm] = useState({
    title: '',
    category: 'Kegiatan',
    date: new Date().toISOString().slice(0, 10),
    imageUrl: '',
  });

  // Schedule form state
  const [editingScheduleId, setEditingScheduleId] = useState<string | null>(null);
  const [scheduleForm, setScheduleForm] = useState<{
    title: string;
    category: ScheduleCategory;
    dayOrDate: string;
    time: string;
    speakerOrLead: string;
    location: string;
    description: string;
  }>({
    title: '',
    category: 'pengajian',
    dayOrDate: '',
    time: '',
    speakerOrLead: '',
    location: 'Ruang Utama Musholla Al Berkah',
    description: '',
  });

  const notify = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 3500);
  };

  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${authToken}`,
  };

  const handleSaveSettings = async (customSettings?: SiteSettings) => {
    setSaving(true);
    try {
      const payload = customSettings || settingsForm;
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan pengaturan.');
      onSiteDataChange(data);
      setSettingsForm(structuredClone(data.settings));
      notify('success', 'Perubahan tampilan, judul, dan gambar website berhasil disimpan.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.');
    } finally {
      setSaving(false);
    }
  };

  const handleSyncTanahGrogotPrayerTimes = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/sync-prayer-times', {
        method: 'POST',
        headers: authHeaders,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyinkronkan jadwal salat.');
      onSiteDataChange(data);
      setSettingsForm(structuredClone(data.settings));
      notify('success', 'Jadwal salat disinkronkan dengan wilayah Tanah Grogot, Kabupaten Paser (WITA).');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Gagal menyinkronkan jadwal salat.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadProjectZip = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/export-project', {
        method: 'GET',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!res.ok) {
        throw new Error('Gagal mengunduh arsip file website.');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'musholla-al-berkah-github.zip';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      notify('success', 'Seluruh file website siap diupload ke GitHub (musholla-al-berkah-github.zip).');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Gagal mengunduh file website.');
    } finally {
      setSaving(false);
    }
  };

  // News handlers
  const resetNewsForm = () => {
    setEditingNewsId(null);
    setNewsForm({
      title: '',
      category: 'berita',
      publishedAt: new Date().toISOString().slice(0, 10),
      author: 'Takmir Musholla Al Berkah',
      imageUrl: '/src/assets/images/musholla_kajian_jamaah_1796105431797.jpg',
      excerpt: '',
      content: '',
    });
  };

  const handleEditNewsClick = (item: NewsItem) => {
    setEditingNewsId(item.id);
    setNewsForm({
      title: item.title,
      category: item.category,
      publishedAt: item.publishedAt,
      author: item.author,
      imageUrl: item.imageUrl,
      excerpt: item.excerpt,
      content: item.content,
    });
  };

  const handleSaveNews = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingNewsId ? `/api/admin/news/${editingNewsId}` : '/api/admin/news';
      const method = editingNewsId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: authHeaders,
        body: JSON.stringify(newsForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan berita.');
      onSiteDataChange(data);
      resetNewsForm();
      notify('success', editingNewsId ? 'Berita berhasil diperbarui.' : 'Berita baru berhasil dipublikasikan.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Gagal menyimpan berita.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteNews = async (id: string) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/news/${id}`, {
        method: 'DELETE',
        headers: authHeaders,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menghapus berita.');
      onSiteDataChange(data);
      if (editingNewsId === id) resetNewsForm();
      notify('success', 'Berita berhasil dihapus.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Gagal menghapus berita.');
    } finally {
      setSaving(false);
    }
  };

  // Gallery handlers
  const handleAddGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galleryForm.imageUrl.trim()) {
      notify('error', 'Silakan upload foto atau masukkan URL gambar terlebih dahulu.');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/gallery', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify(galleryForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menambahkan foto galeri.');
      onSiteDataChange(data);
      setGalleryForm({
        title: '',
        category: 'Kegiatan',
        date: new Date().toISOString().slice(0, 10),
        imageUrl: '',
      });
      notify('success', 'Foto kegiatan berhasil ditambahkan ke galeri.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Gagal menambahkan foto.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteGallery = async (id: string) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/gallery/${id}`, {
        method: 'DELETE',
        headers: authHeaders,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menghapus foto.');
      onSiteDataChange(data);
      notify('success', 'Foto berhasil dihapus dari galeri.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Gagal menghapus foto.');
    } finally {
      setSaving(false);
    }
  };

  // Schedule handlers
  const resetScheduleForm = () => {
    setEditingScheduleId(null);
    setScheduleForm({
      title: '',
      category: 'pengajian',
      dayOrDate: '',
      time: '',
      speakerOrLead: '',
      location: 'Ruang Utama Musholla Al Berkah',
      description: '',
    });
  };

  const handleEditScheduleClick = (item: ScheduleItem) => {
    setEditingScheduleId(item.id);
    setScheduleForm({
      title: item.title,
      category: item.category,
      dayOrDate: item.dayOrDate,
      time: item.time,
      speakerOrLead: item.speakerOrLead,
      location: item.location,
      description: item.description,
    });
  };

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingScheduleId ? `/api/admin/schedules/${editingScheduleId}` : '/api/admin/schedules';
      const method = editingScheduleId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: authHeaders,
        body: JSON.stringify(scheduleForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan jadwal.');
      onSiteDataChange(data);
      resetScheduleForm();
      notify('success', editingScheduleId ? 'Jadwal kegiatan diperbarui.' : 'Jadwal kegiatan baru ditambahkan.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Gagal menyimpan jadwal.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSchedule = async (id: string) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/schedules/${id}`, {
        method: 'DELETE',
        headers: authHeaders,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menghapus jadwal.');
      onSiteDataChange(data);
      if (editingScheduleId === id) resetScheduleForm();
      notify('success', 'Jadwal kegiatan dihapus.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Gagal menghapus jadwal.');
    } finally {
      setSaving(false);
    }
  };

  const totalBerita = siteData.news.filter((n) => n.category === 'berita').length;
  const totalPengumuman = siteData.news.filter((n) => n.category === 'pengumuman').length;
  const totalGaleri = siteData.gallery.length;
  const totalJadwal = siteData.schedules.length;

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Statistik Ringkas', icon: LayoutDashboard },
    { id: 'news', label: 'Berita & Pengumuman', icon: Newspaper },
    { id: 'gallery', label: 'Galeri Foto', icon: ImageIcon },
    { id: 'banner-media', label: 'Banner, Judul & Gambar', icon: Palette },
    { id: 'schedules', label: 'Jadwal Salat & Kegiatan', icon: CalendarDays },
    { id: 'profile-contact', label: 'Profil, Donasi & Kontak', icon: Building2 },
  ];

  return (
    <div className="min-h-screen bg-[#F5F7F5] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-[270px] bg-[#0D3B2A] text-white shrink-0 flex flex-col justify-between border-r border-[#08241A]">
        <div>
          <div className="px-5 py-5 border-b border-white/15 flex items-center gap-3">
            <MushollaLogo
              logoUrl={siteData.settings.images.logoUrl}
              siteName={siteData.settings.siteName}
              size="sm"
              light
            />
            <div className="min-w-0">
              <p className="font-serif text-base font-bold text-white truncate">
                {siteData.settings.siteName}
              </p>
              <p className="text-[11px] text-[#E5C675] truncate">Admin: {adminUsername}</p>
            </div>
          </div>

          <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto" aria-label="Menu Dashboard Admin">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#C59B38] text-[#0D2B1F] font-semibold'
                      : 'text-[#EBF3EE]/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3 border-t border-white/15 flex lg:flex-col gap-2">
          <button
            type="button"
            onClick={onExitToSite}
            className="flex-1 inline-flex items-center justify-center lg:justify-start gap-2.5 px-3.5 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#E5C675]" />
            <span>Lihat Website</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="flex-1 inline-flex items-center justify-center lg:justify-start gap-2.5 px-3.5 py-2.5 rounded-lg border border-white/20 hover:bg-white/10 text-xs font-semibold text-[#EBF3EE] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar Admin</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="bg-white border-b border-[#DCE5DF] px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#52635A]">Dashboard Pengelolaan Website</p>
            <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#0D3B2A]">
              {navItems.find((i) => i.id === activeTab)?.label}
            </h1>
          </div>

          {toast && (
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border ${
                toast.type === 'success'
                  ? 'bg-[#EBF3EE] border-[#0D3B2A]/20 text-[#0D3B2A]'
                  : 'bg-[#FEF2F2] border-[#FECACA] text-[#DC2626]'
              }`}
            >
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{toast.message}</span>
            </div>
          )}
        </header>

        <main className="p-6 max-w-[1140px] w-full mx-auto space-y-6">
          {/* TAB 1: STATISTIK OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-[#DCE5DF] rounded-xl p-5">
                  <p className="text-xs font-medium text-[#52635A]">Jumlah Berita</p>
                  <p className="font-mono text-3xl font-bold tabular-nums text-[#0D3B2A] mt-2">
                    {totalBerita}
                  </p>
                  <p className="text-xs text-[#9B7420] mt-2">Artikel warta jamaah aktif</p>
                </div>

                <div className="bg-white border border-[#DCE5DF] rounded-xl p-5">
                  <p className="text-xs font-medium text-[#52635A]">Jumlah Pengumuman</p>
                  <p className="font-mono text-3xl font-bold tabular-nums text-[#0D3B2A] mt-2">
                    {totalPengumuman}
                  </p>
                  <p className="text-xs text-[#9B7420] mt-2">Informasi resmi takmir</p>
                </div>

                <div className="bg-white border border-[#DCE5DF] rounded-xl p-5">
                  <p className="text-xs font-medium text-[#52635A]">Foto Galeri</p>
                  <p className="font-mono text-3xl font-bold tabular-nums text-[#0D3B2A] mt-2">
                    {totalGaleri}
                  </p>
                  <p className="text-xs text-[#9B7420] mt-2">Dokumentasi kegiatan</p>
                </div>

                <div className="bg-white border border-[#DCE5DF] rounded-xl p-5">
                  <p className="text-xs font-medium text-[#52635A]">Agenda Kegiatan</p>
                  <p className="font-mono text-3xl font-bold tabular-nums text-[#0D3B2A] mt-2">
                    {totalJadwal}
                  </p>
                  <p className="text-xs text-[#9B7420] mt-2">Jadwal rutin &amp; khusus</p>
                </div>
              </div>

              {/* Export GitHub ZIP Banner */}
              <div className="bg-white border border-[#DCE5DF] rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h2 className="font-serif text-lg font-bold text-[#0D3B2A]">
                    Unduh Seluruh File Website untuk GitHub
                  </h2>
                  <p className="text-xs sm:text-sm text-[#52635A] mt-1">
                    Mengemas seluruh kode sumber, gambar, konfigurasi, dan README.md dalam satu arsip .zip (otomatis mengecualikan file rahasia &amp; node_modules).
                  </p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleDownloadProjectZip}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0D3B2A] hover:bg-[#14533C] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  <Download className="w-4 h-4 text-[#E5C675]" />
                  <span>Download File Website (.zip)</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-[#DCE5DF] rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-serif text-lg font-bold text-[#0D3B2A]">Berita &amp; Pengumuman Terbaru</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('news')}
                      className="text-xs font-semibold text-[#9B7420] hover:underline cursor-pointer"
                    >
                      Kelola Semua
                    </button>
                  </div>
                  <div className="divide-y divide-[#EEF2EF]">
                    {siteData.news.slice(0, 4).map((item) => (
                      <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-[#9B7420]">
                            {item.category === 'pengumuman' ? 'Pengumuman' : 'Berita'} ·{' '}
                            {formatIndonesianDate(item.publishedAt)}
                          </p>
                          <p className="text-sm font-semibold text-[#0D3B2A] truncate">{item.title}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            handleEditNewsClick(item);
                            setActiveTab('news');
                          }}
                          className="p-2 rounded-lg text-[#52635A] hover:text-[#0D3B2A] hover:bg-[#EBF3EE] shrink-0 cursor-pointer"
                          aria-label={`Edit ${item.title}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-[#DCE5DF] rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-serif text-lg font-bold text-[#0D3B2A]">Pratinjau Banner Utama</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('banner-media')}
                      className="text-xs font-semibold text-[#9B7420] hover:underline cursor-pointer"
                    >
                      Ubah Banner &amp; Gambar
                    </button>
                  </div>
                  <div className="rounded-lg overflow-hidden border border-[#DCE5DF] mb-3 h-40">
                    <SafeImage
                      src={siteData.settings.images.heroBannerUrl}
                      alt="Banner Utama"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="font-serif text-base font-bold text-[#0D3B2A]">
                    {siteData.settings.heroTitle}
                  </p>
                  <p className="text-xs text-[#52635A] mt-1">{siteData.settings.heroSubtitle}</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: KELOLA BERITA & PENGUMUMAN */}
          {activeTab === 'news' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form
                onSubmit={handleSaveNews}
                className="lg:col-span-5 bg-white border border-[#DCE5DF] rounded-xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between pb-3 border-b border-[#DCE5DF]">
                  <h2 className="font-serif text-lg font-bold text-[#0D3B2A]">
                    {editingNewsId ? 'Edit Berita / Pengumuman' : 'Tambah Berita / Pengumuman'}
                  </h2>
                  {editingNewsId && (
                    <button
                      type="button"
                      onClick={resetNewsForm}
                      className="text-xs font-semibold text-[#52635A] hover:text-[#0D3B2A] cursor-pointer"
                    >
                      Batal Edit
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Judul</label>
                  <input
                    type="text"
                    required
                    value={newsForm.title}
                    onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })}
                    placeholder="Contoh: Kajian Akbar Menyambut Tahun Baru Islam"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#0D3B2A]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Kategori</label>
                    <select
                      value={newsForm.category}
                      onChange={(e) =>
                        setNewsForm({ ...newsForm, category: e.target.value as NewsCategory })
                      }
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#0D3B2A]"
                    >
                      <option value="berita">Berita</option>
                      <option value="pengumuman">Pengumuman</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Tanggal Publikasi</label>
                    <input
                      type="date"
                      required
                      value={newsForm.publishedAt}
                      onChange={(e) => setNewsForm({ ...newsForm, publishedAt: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#0D3B2A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Penulis / Sumber</label>
                  <input
                    type="text"
                    value={newsForm.author}
                    onChange={(e) => setNewsForm({ ...newsForm, author: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#0D3B2A]"
                  />
                </div>

                <ImageField
                  label="Foto Kegiatan Berita"
                  value={newsForm.imageUrl}
                  onChange={(url) => setNewsForm({ ...newsForm, imageUrl: url })}
                  authToken={authToken}
                />

                <div>
                  <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Ringkasan Singkat</label>
                  <textarea
                    rows={2}
                    value={newsForm.excerpt}
                    onChange={(e) => setNewsForm({ ...newsForm, excerpt: e.target.value })}
                    placeholder="Opsional — otomatis dibuat dari isi berita jika dikosongkan"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#0D3B2A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Isi Lengkap Berita</label>
                  <textarea
                    rows={6}
                    required
                    value={newsForm.content}
                    onChange={(e) => setNewsForm({ ...newsForm, content: e.target.value })}
                    placeholder="Tulis isi berita atau pengumuman lengkap di sini..."
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#0D3B2A]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0D3B2A] hover:bg-[#14533C] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {editingNewsId ? <Save className="w-4 h-4 text-[#E5C675]" /> : <Plus className="w-4 h-4 text-[#E5C675]" />}
                  <span>{editingNewsId ? 'Simpan Perubahan' : 'Publikasikan'}</span>
                </button>
              </form>

              <div className="lg:col-span-7 bg-white border border-[#DCE5DF] rounded-xl p-6">
                <h2 className="font-serif text-lg font-bold text-[#0D3B2A] mb-4">
                  Daftar Berita &amp; Pengumuman ({siteData.news.length})
                </h2>

                {siteData.news.length === 0 ? (
                  <p className="text-sm text-[#52635A] py-8 text-center">Belum ada berita.</p>
                ) : (
                  <div className="divide-y divide-[#EEF2EF]">
                    {siteData.news.map((item) => (
                      <div key={item.id} className="py-4 flex items-start gap-4">
                        <div className="w-20 h-16 rounded-lg overflow-hidden border border-[#DCE5DF] shrink-0">
                          <SafeImage src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-[#9B7420]">
                            {item.category === 'pengumuman' ? 'Pengumuman' : 'Berita'} ·{' '}
                            {formatIndonesianDate(item.publishedAt)}
                          </p>
                          <h3 className="text-sm font-bold text-[#0D3B2A] mt-0.5">{item.title}</h3>
                          <p className="text-xs text-[#52635A] mt-1 line-clamp-2">{item.excerpt}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleEditNewsClick(item)}
                            className="p-2 rounded-lg text-[#0D3B2A] hover:bg-[#EBF3EE] cursor-pointer"
                            aria-label="Edit berita"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteNews(item.id)}
                            className="p-2 rounded-lg text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                            aria-label="Hapus berita"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: GALERI FOTO */}
          {activeTab === 'gallery' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form
                onSubmit={handleAddGallery}
                className="lg:col-span-4 bg-white border border-[#DCE5DF] rounded-xl p-6 space-y-4"
              >
                <h2 className="font-serif text-lg font-bold text-[#0D3B2A] pb-3 border-b border-[#DCE5DF]">
                  Upload Foto Kegiatan
                </h2>

                <ImageField
                  label="Pilih atau Upload Foto"
                  value={galleryForm.imageUrl}
                  onChange={(url) => setGalleryForm({ ...galleryForm, imageUrl: url })}
                  authToken={authToken}
                />

                <div>
                  <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Judul / Keterangan Foto</label>
                  <input
                    type="text"
                    required
                    value={galleryForm.title}
                    onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                    placeholder="Contoh: Kerja Bakti Jamaah RW 05"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#0D3B2A]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Kategori</label>
                    <input
                      type="text"
                      value={galleryForm.category}
                      onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value })}
                      placeholder="Kegiatan / Pengajian"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#0D3B2A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Tanggal</label>
                    <input
                      type="date"
                      value={galleryForm.date}
                      onChange={(e) => setGalleryForm({ ...galleryForm, date: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#0D3B2A]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0D3B2A] hover:bg-[#14533C] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Plus className="w-4 h-4 text-[#E5C675]" />
                  <span>Tambahkan ke Galeri</span>
                </button>
              </form>

              <div className="lg:col-span-8 bg-white border border-[#DCE5DF] rounded-xl p-6">
                <h2 className="font-serif text-lg font-bold text-[#0D3B2A] mb-4">
                  Koleksi Foto Galeri ({siteData.gallery.length})
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {siteData.gallery.map((photo: GalleryItem) => (
                    <div
                      key={photo.id}
                      className="rounded-lg border border-[#DCE5DF] overflow-hidden bg-[#FAF8F4] flex flex-col justify-between"
                    >
                      <div className="h-44 overflow-hidden">
                        <SafeImage src={photo.imageUrl} alt={photo.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="p-3.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-[#9B7420]">
                            {photo.category} · {formatIndonesianDate(photo.date)}
                          </p>
                          <p className="text-sm font-semibold text-[#0D3B2A] truncate">{photo.title}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteGallery(photo.id)}
                          className="p-2 rounded-lg text-[#DC2626] hover:bg-[#FEF2F2] shrink-0 cursor-pointer"
                          aria-label={`Hapus ${photo.title}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: BANNER, JUDUL & SELURUH GAMBAR WEBSITE */}
          {activeTab === 'banner-media' && (
            <div className="space-y-6">
              {/* Judul Website & Hero Banner Text */}
              <div className="bg-white border border-[#DCE5DF] rounded-xl p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[#DCE5DF]">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-[#0D3B2A]">
                      Pengaturan Judul Website &amp; Banner Halaman Utama
                    </h2>
                    <p className="text-xs text-[#52635A] mt-0.5">
                      Ubah nama musholla, judul banner utama, kalimat motto, serta judul setiap bagian halaman.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSaveSettings()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0D3B2A] hover:bg-[#14533C] text-white text-xs font-semibold cursor-pointer shrink-0 disabled:opacity-60"
                  >
                    <Save className="w-4 h-4 text-[#E5C675]" />
                    <span>Simpan Semua Pengaturan</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">
                      Nama Website / Musholla (Header &amp; Footer)
                    </label>
                    <input
                      type="text"
                      value={settingsForm.siteName}
                      onChange={(e) => setSettingsForm({ ...settingsForm, siteName: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#0D3B2A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">
                      Tagline Singkat
                    </label>
                    <input
                      type="text"
                      value={settingsForm.siteTagline}
                      onChange={(e) => setSettingsForm({ ...settingsForm, siteTagline: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#0D3B2A]"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">
                      Judul Utama Hero Banner
                    </label>
                    <input
                      type="text"
                      value={settingsForm.heroTitle}
                      onChange={(e) => setSettingsForm({ ...settingsForm, heroTitle: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#0D3B2A]"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">
                      Kalimat Motto / Subjudul Hero Banner
                    </label>
                    <input
                      type="text"
                      value={settingsForm.heroSubtitle}
                      onChange={(e) => setSettingsForm({ ...settingsForm, heroSubtitle: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#0D3B2A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">
                      Teks Tombol Utama Hero
                    </label>
                    <input
                      type="text"
                      value={settingsForm.heroCtaText}
                      onChange={(e) => setSettingsForm({ ...settingsForm, heroCtaText: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#0D3B2A]"
                    />
                  </div>
                </div>

                {/* Section Titles */}
                <div className="pt-4 border-t border-[#DCE5DF]">
                  <h3 className="text-sm font-bold text-[#0D3B2A] mb-3">Judul Setiap Bagian Halaman</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Judul Bagian Profil</label>
                      <input
                        type="text"
                        value={settingsForm.sectionTitles.profileTitle}
                        onChange={(e) =>
                          setSettingsForm({
                            ...settingsForm,
                            sectionTitles: { ...settingsForm.sectionTitles, profileTitle: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Judul Bagian Jadwal</label>
                      <input
                        type="text"
                        value={settingsForm.sectionTitles.scheduleTitle}
                        onChange={(e) =>
                          setSettingsForm({
                            ...settingsForm,
                            sectionTitles: { ...settingsForm.sectionTitles, scheduleTitle: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Judul Bagian Berita</label>
                      <input
                        type="text"
                        value={settingsForm.sectionTitles.newsTitle}
                        onChange={(e) =>
                          setSettingsForm({
                            ...settingsForm,
                            sectionTitles: { ...settingsForm.sectionTitles, newsTitle: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Judul Bagian Galeri</label>
                      <input
                        type="text"
                        value={settingsForm.sectionTitles.galleryTitle}
                        onChange={(e) =>
                          setSettingsForm({
                            ...settingsForm,
                            sectionTitles: { ...settingsForm.sectionTitles, galleryTitle: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Judul Bagian Donasi</label>
                      <input
                        type="text"
                        value={settingsForm.sectionTitles.donationTitle}
                        onChange={(e) =>
                          setSettingsForm({
                            ...settingsForm,
                            sectionTitles: { ...settingsForm.sectionTitles, donationTitle: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Manajemen Seluruh Gambar Website */}
              <div className="bg-white border border-[#DCE5DF] rounded-xl p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[#DCE5DF]">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-[#0D3B2A]">
                      Manajemen Seluruh Gambar Website
                    </h2>
                    <p className="text-xs text-[#52635A] mt-0.5">
                      Upload atau ganti foto banner utama, logo musholla, foto profil, jadwal, hingga foto donasi.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSaveSettings()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0D3B2A] hover:bg-[#14533C] text-white text-xs font-semibold cursor-pointer shrink-0 disabled:opacity-60"
                  >
                    <Save className="w-4 h-4 text-[#E5C675]" />
                    <span>Simpan Gambar Website</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <ImageField
                    label="1. Foto Banner Halaman Utama (Hero)"
                    helperText="Rasio ideal 16:9"
                    value={settingsForm.images.heroBannerUrl}
                    onChange={(url) =>
                      setSettingsForm({
                        ...settingsForm,
                        images: { ...settingsForm.images, heroBannerUrl: url },
                      })
                    }
                    authToken={authToken}
                  />

                  <ImageField
                    label="2. Logo Musholla Al Berkah (Kosongkan untuk Logo Geometris Bawaan)"
                    helperText="Rasio 1:1"
                    value={settingsForm.images.logoUrl}
                    onChange={(url) =>
                      setSettingsForm({
                        ...settingsForm,
                        images: { ...settingsForm.images, logoUrl: url },
                      })
                    }
                    authToken={authToken}
                    previewAspect="square"
                  />

                  <ImageField
                    label="3. Foto Profil & Ruang Ibadah (Sejarah)"
                    helperText="Rasio ideal 4:3"
                    value={settingsForm.images.profileHistoryUrl}
                    onChange={(url) =>
                      setSettingsForm({
                        ...settingsForm,
                        images: { ...settingsForm.images, profileHistoryUrl: url },
                      })
                    }
                    authToken={authToken}
                  />

                  <ImageField
                    label="4. Foto Kegiatan Jamaah (Bagian Profil)"
                    helperText="Rasio ideal 4:3"
                    value={settingsForm.images.profileInteriorUrl}
                    onChange={(url) =>
                      setSettingsForm({
                        ...settingsForm,
                        images: { ...settingsForm.images, profileInteriorUrl: url },
                      })
                    }
                    authToken={authToken}
                  />

                  <ImageField
                    label="5. Foto Bagian Jadwal Kegiatan"
                    helperText="Rasio ideal 4:3"
                    value={settingsForm.images.scheduleBannerUrl}
                    onChange={(url) =>
                      setSettingsForm({
                        ...settingsForm,
                        images: { ...settingsForm.images, scheduleBannerUrl: url },
                      })
                    }
                    authToken={authToken}
                  />

                  <ImageField
                    label="6. Foto Bagian Donasi & Pembangunan"
                    helperText="Rasio ideal 4:3"
                    value={settingsForm.images.donationBannerUrl}
                    onChange={(url) =>
                      setSettingsForm({
                        ...settingsForm,
                        images: { ...settingsForm.images, donationBannerUrl: url },
                      })
                    }
                    authToken={authToken}
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: JADWAL SALAT & KEGIATAN */}
          {activeTab === 'schedules' && (
            <div className="space-y-6">
              {/* Jadwal Salat 5 Waktu */}
              <div className="bg-white border border-[#DCE5DF] rounded-xl p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[#DCE5DF] mb-4">
                  <div>
                    <h2 className="font-serif text-lg font-bold text-[#0D3B2A]">
                      Jadwal Salat 5 Waktu (Tanah Grogot, Kab. Paser — WITA)
                    </h2>
                    <p className="text-xs text-[#52635A] mt-0.5">
                      Sesuaikan manual atau sinkronkan dengan acuan Kemenag wilayah Tanah Grogot.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleSyncTanahGrogotPrayerTimes}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#DCE5DF] bg-[#FAF8F4] hover:bg-[#EBF3EE] text-[#0D3B2A] text-xs font-semibold cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Sinkronkan Tanah Grogot</span>
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleSaveSettings()}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0D3B2A] hover:bg-[#14533C] text-white text-xs font-semibold cursor-pointer"
                    >
                      <Save className="w-4 h-4 text-[#E5C675]" />
                      <span>Simpan Jadwal Salat</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                  {settingsForm.prayerTimes.map((pt, idx) => (
                    <div key={pt.name} className="p-3.5 rounded-lg bg-[#FAF8F4] border border-[#DCE5DF] space-y-2">
                      <p className="text-xs font-bold text-[#0D3B2A]">{pt.name}</p>
                      <div>
                        <label className="text-[11px] text-[#52635A]">Adzan</label>
                        <input
                          type="text"
                          value={pt.time}
                          onChange={(e) => {
                            const updated = [...settingsForm.prayerTimes];
                            updated[idx] = { ...updated[idx], time: e.target.value };
                            setSettingsForm({ ...settingsForm, prayerTimes: updated });
                          }}
                          className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums rounded border border-[#DCE5DF] bg-white"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-[#52635A]">Iqamah</label>
                        <input
                          type="text"
                          value={pt.iqamah}
                          onChange={(e) => {
                            const updated = [...settingsForm.prayerTimes];
                            updated[idx] = { ...updated[idx], iqamah: e.target.value };
                            setSettingsForm({ ...settingsForm, prayerTimes: updated });
                          }}
                          className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums rounded border border-[#DCE5DF] bg-white"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* CRUD Kegiatan */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form
                  onSubmit={handleSaveSchedule}
                  className="lg:col-span-5 bg-white border border-[#DCE5DF] rounded-xl p-6 space-y-4"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-[#DCE5DF]">
                    <h2 className="font-serif text-lg font-bold text-[#0D3B2A]">
                      {editingScheduleId ? 'Edit Jadwal Kegiatan' : 'Tambah Jadwal Kegiatan'}
                    </h2>
                    {editingScheduleId && (
                      <button
                        type="button"
                        onClick={resetScheduleForm}
                        className="text-xs font-semibold text-[#52635A] cursor-pointer"
                      >
                        Batal
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Nama Kegiatan</label>
                    <input
                      type="text"
                      required
                      value={scheduleForm.title}
                      onChange={(e) => setScheduleForm({ ...scheduleForm, title: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Kategori</label>
                      <select
                        value={scheduleForm.category}
                        onChange={(e) =>
                          setScheduleForm({ ...scheduleForm, category: e.target.value as ScheduleCategory })
                        }
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4]"
                      >
                        <option value="pengajian">Pengajian Rutin</option>
                        <option value="jumat">Kegiatan Jumat</option>
                        <option value="ramadan">Kegiatan Ramadan</option>
                        <option value="lainnya">Lainnya</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Hari / Periode</label>
                      <input
                        type="text"
                        required
                        value={scheduleForm.dayOrDate}
                        onChange={(e) => setScheduleForm({ ...scheduleForm, dayOrDate: e.target.value })}
                        placeholder="Setiap Sabtu Subuh"
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Jam</label>
                      <input
                        type="text"
                        required
                        value={scheduleForm.time}
                        onChange={(e) => setScheduleForm({ ...scheduleForm, time: e.target.value })}
                        placeholder="05:00 – 06:15 WITA"
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Pemateri / PJ</label>
                      <input
                        type="text"
                        value={scheduleForm.speakerOrLead}
                        onChange={(e) => setScheduleForm({ ...scheduleForm, speakerOrLead: e.target.value })}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Lokasi</label>
                    <input
                      type="text"
                      value={scheduleForm.location}
                      onChange={(e) => setScheduleForm({ ...scheduleForm, location: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Deskripsi</label>
                    <textarea
                      rows={3}
                      value={scheduleForm.description}
                      onChange={(e) => setScheduleForm({ ...scheduleForm, description: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0D3B2A] hover:bg-[#14533C] text-white text-sm font-semibold cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-[#E5C675]" />
                    <span>{editingScheduleId ? 'Perbarui Jadwal' : 'Tambah Jadwal'}</span>
                  </button>
                </form>

                <div className="lg:col-span-7 bg-white border border-[#DCE5DF] rounded-xl p-6">
                  <h2 className="font-serif text-lg font-bold text-[#0D3B2A] mb-4">
                    Daftar Agenda Kegiatan ({siteData.schedules.length})
                  </h2>
                  <div className="divide-y divide-[#EEF2EF]">
                    {siteData.schedules.map((sch) => (
                      <div key={sch.id} className="py-3.5 flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-[#9B7420]">
                            {sch.dayOrDate} · <span className="font-mono">{sch.time}</span>
                          </p>
                          <p className="text-sm font-bold text-[#0D3B2A] mt-0.5">{sch.title}</p>
                          <p className="text-xs text-[#52635A] mt-0.5">{sch.speakerOrLead}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleEditScheduleClick(sch)}
                            className="p-2 rounded-lg text-[#0D3B2A] hover:bg-[#EBF3EE] cursor-pointer"
                            aria-label="Edit jadwal"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSchedule(sch.id)}
                            className="p-2 rounded-lg text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                            aria-label="Hapus jadwal"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: PROFIL, DONASI & KONTAK */}
          {activeTab === 'profile-contact' && (
            <div className="bg-white border border-[#DCE5DF] rounded-xl p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[#DCE5DF]">
                <div>
                  <h2 className="font-serif text-xl font-bold text-[#0D3B2A]">
                    Informasi Profil, Donasi &amp; Kontak Pengurus
                  </h2>
                  <p className="text-xs text-[#52635A] mt-0.5">
                    Perbarui sejarah, visi, alamat, target dana pembangunan, dan kontak sekretariat.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSaveSettings()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0D3B2A] hover:bg-[#14533C] text-white text-xs font-semibold cursor-pointer shrink-0"
                >
                  <Save className="w-4 h-4 text-[#E5C675]" />
                  <span>Simpan Profil &amp; Kontak</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Sejarah Musholla</label>
                  <textarea
                    rows={4}
                    value={settingsForm.profile.history}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        profile: { ...settingsForm.profile, history: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Visi Musholla</label>
                  <textarea
                    rows={2}
                    value={settingsForm.profile.vision}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        profile: { ...settingsForm.profile, vision: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Alamat Jalan / RT RW</label>
                  <input
                    type="text"
                    value={settingsForm.profile.address}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        profile: { ...settingsForm.profile, address: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Kecamatan / Kota</label>
                  <input
                    type="text"
                    value={settingsForm.profile.city}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        profile: { ...settingsForm.profile, city: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4]"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#DCE5DF] grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">
                    Judul Program Pembangunan &amp; Pemeliharaan
                  </label>
                  <input
                    type="text"
                    value={settingsForm.donation.renovationTitle}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        donation: { ...settingsForm.donation, renovationTitle: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Dana Terkumpul (Rp)</label>
                  <input
                    type="number"
                    value={settingsForm.donation.collectedAmount}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        donation: { ...settingsForm.donation, collectedAmount: Number(e.target.value) || 0 },
                      })
                    }
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-[#DCE5DF] bg-[#FAF8F4]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Target Dana (Rp)</label>
                  <input
                    type="number"
                    value={settingsForm.donation.targetAmount}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        donation: { ...settingsForm.donation, targetAmount: Number(e.target.value) || 0 },
                      })
                    }
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-[#DCE5DF] bg-[#FAF8F4]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Telepon Sekretariat</label>
                  <input
                    type="text"
                    value={settingsForm.contact.phone}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        contact: { ...settingsForm.contact, phone: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Nomor WhatsApp (628...)</label>
                  <input
                    type="text"
                    value={settingsForm.contact.whatsapp}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        contact: { ...settingsForm.contact, whatsapp: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-[#DCE5DF] bg-[#FAF8F4]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Email Resmi</label>
                  <input
                    type="email"
                    value={settingsForm.contact.email}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        contact: { ...settingsForm.contact, email: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0D3B2A] mb-1">Jam Layanan</label>
                  <input
                    type="text"
                    value={settingsForm.contact.officeHours}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        contact: { ...settingsForm.contact, officeHours: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4]"
                  />
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
