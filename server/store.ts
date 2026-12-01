import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { SiteData } from '../src/types.ts';

const IS_VERCEL = Boolean(process.env.VERCEL);
const BUNDLED_SITE_DATA_FILE = path.resolve(process.cwd(), 'data', 'site-data.json');
const DATA_DIR = IS_VERCEL
  ? path.join('/tmp', 'musholla-al-berkah-data')
  : path.resolve(process.cwd(), 'data');
const SITE_DATA_FILE = path.join(DATA_DIR, 'site-data.json');
const ADMIN_AUTH_FILE = path.join(DATA_DIR, 'admin-auth.json');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

function getKvConfig(): { url: string; token: string } | null {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim();
  const token = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  if (url && token) {
    return { url: url.replace(/\/+$/, ''), token };
  }
  return null;
}

async function kvGet(key: string): Promise<string | null> {
  const cfg = getKvConfig();
  if (!cfg) return null;
  try {
    const res = await fetch(`${cfg.url}/get/${encodeURIComponent(key)}`, {
      headers: { Authorization: `Bearer ${cfg.token}` },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { result?: string | null };
    return typeof json.result === 'string' ? json.result : null;
  } catch {
    return null;
  }
}

async function kvSet(key: string, value: string): Promise<boolean> {
  const cfg = getKvConfig();
  if (!cfg) return false;
  try {
    const res = await fetch(`${cfg.url}/set/${encodeURIComponent(key)}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(value),
    });
    return res.ok;
  } catch {
    return false;
  }
}

const IN_MEMORY_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

interface StoredAdminCredential {
  username: string;
  salt: string;
  hash: string;
  createdAt: string;
}

export interface TokenPayload {
  username: string;
  exp: number;
}

export function ensureDataDirs(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

export function getDefaultSiteData(): SiteData {
  return {
    settings: {
      siteName: 'Musholla Al Berkah',
      siteTagline: 'Pusat Ibadah, Dakwah & Ukhuwah Islamiyah',
      heroTitle: 'Selamat Datang di Website Musholla Al Berkah',
      heroSubtitle: 'Memakmurkan Musholla, Mempererat Ukhuwah, Membangun Generasi Islami',
      heroCtaText: 'Lihat Kegiatan',
      sectionTitles: {
        profileTitle: 'Profil & Sejarah Musholla Al Berkah',
        profileSubtitle: 'Menjaga amanah umat sejak 1998 sebagai rumah ibadah yang nyaman, inklusif, dan penuh keberkahan.',
        scheduleTitle: 'Jadwal Salat & Kegiatan Keagamaan',
        scheduleSubtitle: 'Agenda ibadah harian, pengajian rutin pekanan, kegiatan Jumat, hingga program khusus Ramadan.',
        newsTitle: 'Berita & Pengumuman Terbaru',
        newsSubtitle: 'Informasi resmi takmir, laporan kegiatan jamaah, serta pengumuman penting bagi warga sekitar.',
        galleryTitle: 'Galeri Dokumentasi Kegiatan',
        gallerySubtitle: 'Rekaman momen kebersamaan jamaah dalam ibadah, pendidikan Al-Qur’an, dan aksi sosial.',
        donationTitle: 'Informasi Donasi & Pemeliharaan',
        donationSubtitle: 'Salurkan infaq, sedekah, dan wakaf terbaik Anda untuk kemakmuran serta renovasi Musholla Al Berkah.',
      },
      images: {
        logoUrl: '',
        heroBannerUrl: '/src/assets/images/musholla_hero_banner_1796105430241.jpg',
        profileHistoryUrl: '/src/assets/images/musholla_interior_prayer_1796105430211.jpg',
        profileInteriorUrl: '/src/assets/images/musholla_kajian_jamaah_1796105431797.jpg',
        scheduleBannerUrl: '/src/assets/images/musholla_tpa_anak_1796105431353.jpg',
        donationBannerUrl: '/src/assets/images/musholla_jumat_berkah_1796105431906.jpg',
      },
      profile: {
        establishedYear: '1998',
        history:
          'Musholla Al Berkah berdiri pada tahun 1998 atas prakarsa tokoh masyarakat dan warga RW 05 yang mendambakan tempat ibadah yang teduh, bersih, dan mudah dijangkau. Berawal dari bangunan sederhana berukuran 8x8 meter di atas tanah wakaf H. Abdul Rahman, kini Musholla Al Berkah telah berkembang menjadi pusat pembinaan keagamaan bagi anak-anak, remaja, dan orang tua.\n\nMelalui gotong royong jamaah, fasilitas tempat wudhu, ruang belajar TPA/TPQ, serta pendingin ruangan terus disempurnakan agar setiap warga dapat beribadah dengan khusyuk dan penuh kekeluargaan.',
        vision:
          'Terwujudnya Musholla Al Berkah sebagai pusat ibadah dan pembinaan umat yang makmur, amanah, harmonis, serta melahirkan generasi berakhlakul karimah.',
        missions: [
          'Menyelenggarakan salat fardhu berjamaah lima waktu dengan tertib, bersih, dan nyaman.',
          'Menggiatkan majelis taklim rutin, kajian tafsir, dan pembinaan baca tulis Al-Qur’an (TPA/TPQ) untuk anak-anak.',
          'Mengelola infaq, sedekah, dan wakaf jamaah secara transparan untuk pemeliharaan musholla serta santunan sosial.',
          'Mempererat ukhuwah Islamiyah antarwarga melalui kegiatan Jumat Berkah, gotong royong, dan peringatan hari besar Islam.',
        ],
        address: 'Jl. Kusuma Bangsa No. 24, RT 03 / RW 05, Tanah Grogot',
        city: 'Kecamatan Tanah Grogot, Kabupaten Paser, Kalimantan Timur 76211',
        mapNote: 'Berada di pusat wilayah Tanah Grogot, Kabupaten Paser; akses parkir dan area ramah lansia tersedia.',
        boardMembers: [
          { id: 'bm-1', role: 'Ketua DKM / Takmir', name: 'H. Ahmad Fauzi, S.Ag.', period: '2024 – 2027' },
          { id: 'bm-2', role: 'Wakil Ketua & Dakwah', name: 'Ust. Muhammad Ridwan', period: '2024 – 2027' },
          { id: 'bm-3', role: 'Sekretaris', name: 'Bpk. Hendra Kusuma, S.E.', period: '2024 – 2027' },
          { id: 'bm-4', role: 'Bendahara', name: 'Bpk. H. Suryadi Rahman', period: '2024 – 2027' },
          { id: 'bm-5', role: 'Koordinator TPA & Remaja', name: 'Ustadzah Siti Nurhaliza', period: '2024 – 2027' },
          { id: 'bm-6', role: 'Bidang Sarana & Kebersihan', name: 'Bpk. Rahmat Hidayat', period: '2024 – 2027' },
        ],
      },
      prayerTimes: [
        { name: 'Subuh', time: '04:37', iqamah: '04:47' },
        { name: 'Dzuhur', time: '12:08', iqamah: '12:18' },
        { name: 'Ashar', time: '15:32', iqamah: '15:42' },
        { name: 'Maghrib', time: '18:14', iqamah: '18:22' },
        { name: 'Isya', time: '19:28', iqamah: '19:38' },
      ],
      donation: {
        renovationTitle: 'Program Pemeliharaan & Perluasan Area Wudhu',
        renovationDescription:
          'Saat ini Takmir Musholla Al Berkah membuka kesempatan amal jariyah untuk peremajaan atap serambi, penggantian karpet saf utama, serta penambahan keran wudhu ramah lansia. Setiap rupiah yang diamanahkan dilaporkan secara berkala kepada jamaah.',
        targetAmount: 85000000,
        collectedAmount: 58750000,
        accounts: [
          {
            id: 'acc-1',
            bankName: 'Bank Syariah Indonesia (BSI)',
            accountNumber: '7189452019',
            accountHolder: 'Musholla Al Berkah RW 05',
            purpose: 'Operasional & Pemeliharaan Musholla',
          },
          {
            id: 'acc-2',
            bankName: 'Bank Mandiri Syariah / Livin',
            accountNumber: '1670004829103',
            accountHolder: 'DKM Musholla Al Berkah',
            purpose: 'Wakaf Pembangunan & Karpet Ibadah',
          },
        ],
      },
      contact: {
        phone: '(021) 8894-2710',
        whatsapp: '6281294857321',
        email: 'takmir@mushollaalberkah.or.id',
        officeHours: 'Setiap hari, 08.00 – 20.30 WITA (Sekretariat Takmir)',
        instagram: 'https://instagram.com',
        youtube: 'https://youtube.com',
        facebook: 'https://facebook.com',
      },
    },
    schedules: [
      {
        id: 'sch-1',
        title: 'Kajian Tafsir Al-Qur’an & Hadits Arbain',
        category: 'pengajian',
        dayOrDate: 'Setiap Sabtu Ba’da Subuh',
        time: '05:00 – 06:15 WITA',
        speakerOrLead: 'Ust. Muhammad Ridwan, Lc.',
        location: 'Ruang Utama Musholla Al Berkah',
        description: 'Kajian rutin pekanan membahas tafsir ayat pilihan serta pengamalan adab sehari-hari, dilanjutkan ramah tamah jamaah.',
      },
      {
        id: 'sch-2',
        title: 'Pengajian Ibu-Ibu Majelis Taklim Al Berkah',
        category: 'pengajian',
        dayOrDate: 'Setiap Rabu Siang',
        time: '13:00 – 14:30 WITA',
        speakerOrLead: 'Ustadzah Hj. Mariam Ulfah',
        location: 'Serambi Utama Musholla',
        description: 'Pembacaan Surah Yasin, shalawat, dan kajian fiqih keluarga muslimah bersama jamaah ibu-ibu RW 05.',
      },
      {
        id: 'sch-3',
        title: 'Jumat Berkah & Santunan Makan Siang Jamaah',
        category: 'jumat',
        dayOrDate: 'Setiap Hari Jumat',
        time: '11:30 – 13:00 WITA',
        speakerOrLead: 'Tim Sosial & Remaja Musholla',
        location: 'Halaman Depan Musholla Al Berkah',
        description: 'Pembagian 150 paket nasi kotak dan kurma gratis bagi jamaah, pekerja sekitar, dan warga yang membutuhkan selepas salat.',
      },
      {
        id: 'sch-4',
        title: 'Kajian Pemuda & Yasinan Malam Jumat',
        category: 'jumat',
        dayOrDate: 'Setiap Kamis Malam (Malam Jumat)',
        time: '19:30 – 20:45 WITA',
        speakerOrLead: 'H. Ahmad Fauzi & Remaja Musholla',
        location: 'Ruang Utama Musholla Al Berkah',
        description: 'Pembacaan Surah Al-Kahfi / Yasin bersama, doa untuk ahli kubur warga, serta diskusi keislaman generasi muda.',
      },
      {
        id: 'sch-5',
        title: 'Buka Puasa Bersama, Tarawih & Tadarus Al-Qur’an',
        category: 'ramadan',
        dayOrDate: 'Sepanjang Bulan Suci Ramadan',
        time: '17:30 – 21:15 WITA',
        speakerOrLead: 'Imam & Tim Ramadan Takmir',
        location: 'Seluruh Area Musholla Al Berkah',
        description: 'Menyediakan takjil gratis bagi musafir dan warga, salat Tarawih berjamaah 11/23 rakaat, kultum subuh, dan tadarus.',
      },
      {
        id: 'sch-6',
        title: 'TPA / TPQ Generasi Qur’ani Al Berkah',
        category: 'lainnya',
        dayOrDate: 'Senin, Selasa, Kamis & Jumat',
        time: '16:00 – 17:15 WITA',
        speakerOrLead: 'Ustadzah Siti Nurhaliza & Tim Pengajar',
        location: 'Teras Pendidikan & Ruang Kelas',
        description: 'Bimbingan membaca Iqra dan Al-Qur’an bertajwid, hafalan surat pendek, doa harian, serta praktik ibadah untuk anak usia 5–13 tahun.',
      },
    ],
    news: [
      {
        id: 'news-1',
        title: 'Peresmian Pemasangan Karpet Baru Saf Utama & Pembersihan Menyeluruh',
        category: 'berita',
        publishedAt: '2026-11-24',
        author: 'Sekretariat DKM Al Berkah',
        imageUrl: '/src/assets/images/musholla_interior_prayer_1796105430211.jpg',
        excerpt: 'Alhamdulillah, karpet sajadah berkualitas tinggi sepanjang 48 meter telah terpasang rapi di ruang utama berkat infaq jamaah RW 05.',
        content:
          'Alhamdulillahirobbil’alamin, atas izin Allah SWT dan dukungan infaq tulus dari seluruh jamaah serta donatur Musholla Al Berkah, pengadaan dan pemasangan karpet baru untuk seluruh saf utama telah selesai dilaksanakan pada pekan ini.\n\nKarpet berwarna hijau zamrud dengan garis saf bernuansa emas ini dipilih agar jamaah semakin nyaman saat bersujud dan menjaga kerapian barisan salat berjamaah. Sebelum pemasangan, pengurus bersama remaja musholla turut melaksanakan kerja bakti pembersihan lantai, kaca jendela lengkung, serta pengecekan sistem pendingin udara.\n\nTakmir mengucapkan terima kasih yang sebesar-besarnya kepada seluruh muhsinin. Semoga setiap langkah dan sujud di atasnya menjadi aliran pahala jariyah yang terus mengalir.',
      },
      {
        id: 'news-2',
        title: 'Pengumuman Jadwal Pendaftaran Santri Baru TPA/TPQ Semester Genap',
        category: 'pengumuman',
        publishedAt: '2026-11-20',
        author: 'Koordinator Pendidikan TPA',
        imageUrl: '/src/assets/images/musholla_tpa_anak_1796105431353.jpg',
        excerpt: 'Pendaftaran kelas Iqra, Tahsin, dan Tahfidz Juz 30 dibuka untuk putra-putri warga usia 5 hingga 13 tahun tanpa dipungut biaya pendaftaran.',
        content:
          'Assalamu’alaikum warahmatullahi wabarakatuh.\n\nDiberitahukan kepada seluruh orang tua dan wali murid di lingkungan RW 05 serta sekitarnya bahwa TPA/TPQ Musholla Al Berkah membuka pendaftaran santri baru untuk periode semester mendatang.\n\nProgram pembelajaran meliputi:\n1. Pengenalan huruf hijaiyah dengan metode Iqra.\n2. Perbaikan bacaan Al-Qur’an sesuai kaidah tajwid (Tahsin).\n3. Hafalan surat-surat pendek Juz 30 dan doa harian.\n4. Pembiasaan adab Islami dan praktik salat wajib.\n\nPendaftaran dapat dilakukan langsung setiap sore pukul 16.00 – 17.15 WITA di serambi Musholla Al Berkah atau menghubungi Ustadzah Siti Nurhaliza melalui nomor sekretariat.',
      },
      {
        id: 'news-3',
        title: 'Laporan Program Jumat Berkah: 600 Paket Makanan Tersalurkan Bulan Ini',
        category: 'berita',
        publishedAt: '2026-11-15',
        author: 'Tim Sosial Al Berkah',
        imageUrl: '/src/assets/images/musholla_jumat_berkah_1796105431906.jpg',
        excerpt: 'Sinergi ibu-ibu majelis taklim dan donatur muda kembali menyalurkan ratusan paket makanan sehat setiap Jumat siang.',
        content:
          'Program rutin Jumat Berkah Musholla Al Berkah selama empat pekan terakhir telah menyalurkan sebanyak 600 paket makan siang bergizi dan kurma kepada jamaah, pengemudi ojek daring, petugas kebersihan lingkungan, serta warga lansia sekitar.\n\nSeluruh hidangan disiapkan dengan penuh kehigienisan dan gotong royong oleh ibu-ibu Majelis Taklim sejak pagi hari di dapur umum warga. Bagi jamaah yang ingin berpartisipasi menyumbangkan hidangan atau donasi bahan pokok, dapat berkoordinasi langsung dengan Bendahara DKM.',
      },
      {
        id: 'news-4',
        title: 'Undangan Kerja Bakti Persiapan Menyambut Bulan Suci Ramadan',
        category: 'pengumuman',
        publishedAt: '2026-11-10',
        author: 'Ketua DKM Al Berkah',
        imageUrl: '/src/assets/images/musholla_ramadan_lentera_1796105432909.jpg',
        excerpt: 'Mengajak seluruh bapak, ibu, dan remaja warga untuk bergotong royong membersihkan area musholla dan memasang lentera serambi.',
        content:
          'Dalam rangka menyambut datangnya bulan penuh keberkahan, Takmir Musholla Al Berkah mengundang seluruh jamaah dan warga RT 01–RT 06 untuk hadir dalam kegiatan Kerja Bakti Bersama pada hari Ahad mendatang mulai pukul 07.00 WITA.\n\nAgenda kegiatan meliputi pembersihan area tempat wudhu, penataan rak mukena dan Al-Qur’an, pengecekan tata suara (sound system), serta pemasangan lentera penerangan halaman. Disediakan sarapan pagi bersama selepas kegiatan.',
      },
    ],
    gallery: [
      {
        id: 'gal-1',
        title: 'Tampak Depan Musholla Al Berkah di Sore Hari',
        category: 'Arsitektur',
        date: '2026-11-24',
        imageUrl: '/src/assets/images/musholla_hero_banner_1796105430241.jpg',
      },
      {
        id: 'gal-2',
        title: 'Ruang Utama Ibadah dengan Mihrab Kayu Jati',
        category: 'Fasilitas',
        date: '2026-11-22',
        imageUrl: '/src/assets/images/musholla_interior_prayer_1796105430211.jpg',
      },
      {
        id: 'gal-3',
        title: 'Kajian Rutin Jamaah Ba’da Subuh',
        category: 'Pengajian',
        date: '2026-11-18',
        imageUrl: '/src/assets/images/musholla_kajian_jamaah_1796105431797.jpg',
      },
      {
        id: 'gal-4',
        title: 'Bimbingan Membaca Al-Qur’an Santri TPA',
        category: 'Pendidikan',
        date: '2026-11-14',
        imageUrl: '/src/assets/images/musholla_tpa_anak_1796105431353.jpg',
      },
      {
        id: 'gal-5',
        title: 'Penyiapan Paket Konsumsi Jumat Berkah',
        category: 'Sosial',
        date: '2026-11-08',
        imageUrl: '/src/assets/images/musholla_jumat_berkah_1796105431906.jpg',
      },
      {
        id: 'gal-6',
        title: 'Suasana Senja Ramadan & Lentera Serambi',
        category: 'Ramadan',
        date: '2026-11-02',
        imageUrl: '/src/assets/images/musholla_ramadan_lentera_1796105432909.jpg',
      },
    ],
  };
}

export function loadSiteData(): SiteData {
  ensureDataDirs();
  if (!fs.existsSync(SITE_DATA_FILE)) {
    if (IS_VERCEL && fs.existsSync(BUNDLED_SITE_DATA_FILE)) {
      try {
        const bundledRaw = fs.readFileSync(BUNDLED_SITE_DATA_FILE, 'utf8');
        const bundledParsed = JSON.parse(bundledRaw) as SiteData;
        fs.writeFileSync(SITE_DATA_FILE, JSON.stringify(bundledParsed, null, 2), 'utf8');
        return bundledParsed;
      } catch {
        // fall through to default
      }
    }
    const initial = getDefaultSiteData();
    fs.writeFileSync(SITE_DATA_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(SITE_DATA_FILE, 'utf8');
    let migratedRaw = raw;
    let shouldSave = false;
    if (migratedRaw.includes('Al Barkah') || migratedRaw.includes('albarkah')) {
      migratedRaw = migratedRaw.replaceAll('Al Barkah', 'Al Berkah').replaceAll('albarkah', 'alberkah');
      shouldSave = true;
    }
    const parsed = JSON.parse(migratedRaw) as SiteData;
    const isOldDefaultBekasi =
      parsed?.settings?.profile?.city?.includes('Bekasi') ||
      (parsed?.settings?.prayerTimes?.[0]?.time === '04:28' &&
        parsed?.settings?.prayerTimes?.[1]?.time === '11:55');

    if (isOldDefaultBekasi) {
      const defaults = getDefaultSiteData();
      parsed.settings.prayerTimes = defaults.settings.prayerTimes;
      if (parsed.settings.profile.city.includes('Bekasi')) {
        parsed.settings.profile.city = defaults.settings.profile.city;
        parsed.settings.profile.address = defaults.settings.profile.address;
        parsed.settings.profile.mapNote = defaults.settings.profile.mapNote;
      }
      parsed.settings.contact.officeHours = parsed.settings.contact.officeHours.replace('WIB', 'WITA');
      parsed.schedules = parsed.schedules.map((sch) => ({
        ...sch,
        time: sch.time.replace('WIB', 'WITA'),
      }));
      shouldSave = true;
    }
    if (shouldSave) {
      saveSiteData(parsed);
    }
    return parsed;
  } catch {
    const initial = getDefaultSiteData();
    fs.writeFileSync(SITE_DATA_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
}

export function saveSiteData(data: SiteData): void {
  ensureDataDirs();
  const tmpFile = `${SITE_DATA_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, SITE_DATA_FILE);
}

export async function loadSiteDataAsync(): Promise<SiteData> {
  if (getKvConfig()) {
    const remote = await kvGet('musholla:site-data');
    if (remote) {
      try {
        return JSON.parse(remote) as SiteData;
      } catch {
        // fall through
      }
    }
    const initial = loadSiteData();
    await kvSet('musholla:site-data', JSON.stringify(initial));
    return initial;
  }
  return loadSiteData();
}

export async function saveSiteDataAsync(data: SiteData): Promise<void> {
  if (getKvConfig()) {
    await kvSet('musholla:site-data', JSON.stringify(data));
  }
  saveSiteData(data);
}

export async function saveUploadAsync(filename: string, buffer: Buffer, mimeType: string): Promise<void> {
  ensureDataDirs();
  const targetPath = path.resolve(UPLOADS_DIR, filename);
  if (targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    fs.writeFileSync(targetPath, buffer);
  }
  if (getKvConfig()) {
    await kvSet(
      `musholla:upload:${filename}`,
      JSON.stringify({ mimeType, data: buffer.toString('base64') })
    );
  }
}

export async function loadUploadAsync(
  filename: string
): Promise<{ buffer: Buffer; mimeType: string } | { filePath: string } | null> {
  const resolvedPath = path.resolve(UPLOADS_DIR, filename);
  if (resolvedPath.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(resolvedPath)) {
    return { filePath: resolvedPath };
  }
  if (getKvConfig()) {
    const remote = await kvGet(`musholla:upload:${filename}`);
    if (remote) {
      try {
        const parsed = JSON.parse(remote) as { mimeType: string; data: string };
        return { buffer: Buffer.from(parsed.data, 'base64'), mimeType: parsed.mimeType };
      } catch {
        return null;
      }
    }
  }
  return null;
}

function getSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  return envSecret && envSecret.length >= 16 ? envSecret : IN_MEMORY_SESSION_SECRET;
}

export function isEnvAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0);
}

async function loadClaimedAdminAsync(): Promise<StoredAdminCredential | null> {
  if (getKvConfig()) {
    const remote = await kvGet('musholla:admin-auth');
    if (remote) {
      try {
        const parsed = JSON.parse(remote) as StoredAdminCredential;
        if (parsed && parsed.username && parsed.salt && parsed.hash) {
          return parsed;
        }
      } catch {
        // fall through
      }
    }
  }
  ensureDataDirs();
  if (!fs.existsSync(ADMIN_AUTH_FILE)) {
    return null;
  }
  try {
    const raw = fs.readFileSync(ADMIN_AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as StoredAdminCredential;
    if (parsed && parsed.username && parsed.salt && parsed.hash) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export async function getAuthStatusAsync(): Promise<{ needsSetup: boolean; envConfigured: boolean }> {
  const envConfigured = isEnvAdminConfigured();
  if (envConfigured) {
    return { needsSetup: false, envConfigured: true };
  }
  const claimed = await loadClaimedAdminAsync();
  return { needsSetup: !claimed, envConfigured: false };
}

export async function claimInitialAdminAsync(
  username: string,
  password: string
): Promise<{ ok: boolean; error?: string }> {
  if (isEnvAdminConfigured() || (await loadClaimedAdminAsync())) {
    return { ok: false, error: 'Akun admin sudah diaktivasi.' };
  }
  const cleanUsername = username.trim();
  if (!/^[a-zA-Z0-9_.-]{3,32}$/.test(cleanUsername)) {
    return { ok: false, error: 'Username harus 3-32 karakter (huruf, angka, titik, atau garis bawah).' };
  }
  if (password.length < 6 || password.length > 128) {
    return { ok: false, error: 'Password minimal 6 karakter.' };
  }

  ensureDataDirs();
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  const record: StoredAdminCredential = {
    username: cleanUsername,
    salt,
    hash,
    createdAt: new Date().toISOString(),
  };

  if (getKvConfig()) {
    const saved = await kvSet('musholla:admin-auth', JSON.stringify(record));
    if (!saved) {
      return { ok: false, error: 'Gagal menyimpan akun admin ke penyimpanan.' };
    }
  }

  try {
    fs.writeFileSync(ADMIN_AUTH_FILE, JSON.stringify(record, null, 2), { encoding: 'utf8', flag: 'wx' });
    return { ok: true };
  } catch {
    if (getKvConfig()) return { ok: true };
    return { ok: false, error: 'Akun admin sudah diaktivasi.' };
  }
}

function safeEqualString(a: string, b: string): boolean {
  const aBuf = Buffer.from(a, 'utf8');
  const bBuf = Buffer.from(b, 'utf8');
  if (aBuf.length !== bBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(aBuf, bBuf);
}

export async function verifyAdminLoginAsync(
  username: string,
  password: string
): Promise<{ ok: boolean; username?: string }> {
  const cleanUsername = username.trim();
  if (!cleanUsername || !password) {
    return { ok: false };
  }

  if (isEnvAdminConfigured()) {
    const expectedUser = (process.env.ADMIN_USERNAME || 'admin').trim();
    const expectedPass = process.env.ADMIN_PASSWORD!.trim();
    if (safeEqualString(cleanUsername, expectedUser) && safeEqualString(password, expectedPass)) {
      return { ok: true, username: expectedUser };
    }
    return { ok: false };
  }

  const stored = await loadClaimedAdminAsync();
  if (!stored) {
    return { ok: false };
  }
  if (!safeEqualString(cleanUsername, stored.username)) {
    return { ok: false };
  }
  const derivedHex = crypto.scryptSync(password, stored.salt, 64).toString('hex');
  const expectedBuf = Buffer.from(stored.hash, 'hex');
  const actualBuf = Buffer.from(derivedHex, 'hex');
  if (expectedBuf.length !== actualBuf.length) {
    return { ok: false };
  }
  if (crypto.timingSafeEqual(expectedBuf, actualBuf)) {
    return { ok: true, username: stored.username };
  }
  return { ok: false };
}

export function signToken(username: string): string {
  const payload: TokenPayload = {
    username,
    exp: Date.now() + 24 * 60 * 60 * 1000,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

export function verifyToken(token: string): TokenPayload | null {
  if (!token || !token.includes('.')) {
    return null;
  }
  const parts = token.split('.');
  if (parts.length !== 2) {
    return null;
  }
  const [encodedPayload, signature] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');

  if (!safeEqualString(signature, expectedSig)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as TokenPayload;
    if (!decoded || typeof decoded.username !== 'string' || typeof decoded.exp !== 'number') {
      return null;
    }
    if (decoded.exp < Date.now()) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function isValidSafeImageUrl(url: string): boolean {
  if (!url) return true;
  const trimmed = url.trim();
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/uploads/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
