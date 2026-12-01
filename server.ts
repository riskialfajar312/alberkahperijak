import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import 'dotenv/config';
import {
  UPLOADS_DIR,
  claimInitialAdmin,
  ensureDataDirs,
  getAuthStatus,
  isValidSafeImageUrl,
  loadSiteData,
  saveSiteData,
  signToken,
  verifyAdminLogin,
  verifyToken,
} from './server/store.ts';
import { buildProjectZip } from './server/zip.ts';
import type { GalleryItem, NewsItem, ScheduleItem, SiteSettings } from './src/types.ts';

const PORT = 3000;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

interface AuthenticatedRequest extends Request {
  adminUser?: string;
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Sesi admin tidak valid atau belum login.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Sesi admin telah berakhir. Silakan login kembali.' });
    return;
  }
  req.adminUser = payload.username;
  next();
}

function detectImageExtension(buffer: Buffer, mimeType: string): string | null {
  if (buffer.length < 12) return null;

  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng =
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47;
  const isWebp =
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';

  if ((mimeType === 'image/jpeg' || mimeType === 'image/jpg') && isJpeg) return 'jpg';
  if (mimeType === 'image/png' && isPng) return 'png';
  if (mimeType === 'image/webp' && isWebp) return 'webp';
  return null;
}

async function startServer(): Promise<void> {
  ensureDataDirs();
  loadSiteData();

  const app = express();
  app.use(express.json({ limit: '8mb' }));

  // Serve uploaded images safely with path confinement
  app.get('/uploads/:filename', (req: Request, res: Response) => {
    const filename = String(req.params.filename || '');
    if (!/^[a-zA-Z0-9_-]+\.(jpg|png|webp)$/.test(filename)) {
      res.status(400).json({ error: 'Nama file tidak valid.' });
      return;
    }
    const resolvedPath = path.resolve(UPLOADS_DIR, filename);
    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(403).json({ error: 'Akses ditolak.' });
      return;
    }
    if (!fs.existsSync(resolvedPath)) {
      res.status(404).json({ error: 'Gambar tidak ditemukan.' });
      return;
    }
    res.sendFile(resolvedPath);
  });

  // Public site data endpoint
  app.get('/api/site', (_req: Request, res: Response) => {
    const data = loadSiteData();
    res.json(data);
  });

  // Auth status & login/setup endpoints
  app.get('/api/auth/status', (_req: Request, res: Response) => {
    res.json(getAuthStatus());
  });

  app.post('/api/auth/setup', (req: Request, res: Response) => {
    const username = typeof req.body?.username === 'string' ? req.body.username : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const result = claimInitialAdmin(username, password);
    if (!result.ok) {
      res.status(403).json({ error: result.error || 'Setup tidak tersedia.' });
      return;
    }
    const token = signToken(username.trim());
    res.status(201).json({ token, username: username.trim() });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const username = typeof req.body?.username === 'string' ? req.body.username : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const result = verifyAdminLogin(username, password);
    if (!result.ok || !result.username) {
      res.status(401).json({ error: 'Username atau password salah.' });
      return;
    }
    const token = signToken(result.username);
    res.json({ token, username: result.username });
  });

  app.get('/api/auth/me', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    res.json({ username: req.adminUser });
  });

  // Upload image endpoint (base64 data URL)
  app.post('/api/admin/upload', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Format gambar harus JPG, PNG, atau WEBP.' });
      return;
    }
    const mimeType = match[1];
    const base64Data = match[2];
    const buffer = Buffer.from(base64Data, 'base64');
    if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
      res.status(400).json({ error: 'Ukuran file gambar maksimal 5 MB.' });
      return;
    }
    const ext = detectImageExtension(buffer, mimeType);
    if (!ext) {
      res.status(400).json({ error: 'Isi file gambar tidak valid atau rusak.' });
      return;
    }

    ensureDataDirs();
    const filename = `${crypto.randomUUID()}.${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(403).json({ error: 'Jalur penyimpanan tidak valid.' });
      return;
    }
    fs.writeFileSync(targetPath, buffer);
    res.status(201).json({ url: `/uploads/${filename}` });
  });

  // Update settings (titles, banner, all website images, profile, prayer times, donation, contact)
  app.put('/api/admin/settings', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const incoming = req.body as Partial<SiteSettings>;
    if (!incoming || typeof incoming !== 'object') {
      res.status(400).json({ error: 'Payload pengaturan tidak valid.' });
      return;
    }

    const data = loadSiteData();
    const nextSettings: SiteSettings = {
      ...data.settings,
      ...incoming,
      sectionTitles: {
        ...data.settings.sectionTitles,
        ...(incoming.sectionTitles || {}),
      },
      images: {
        ...data.settings.images,
        ...(incoming.images || {}),
      },
      profile: {
        ...data.settings.profile,
        ...(incoming.profile || {}),
      },
      donation: {
        ...data.settings.donation,
        ...(incoming.donation || {}),
      },
      contact: {
        ...data.settings.contact,
        ...(incoming.contact || {}),
      },
    };

    const imageValues = Object.values(nextSettings.images);
    for (const url of imageValues) {
      if (typeof url !== 'string' || !isValidSafeImageUrl(url)) {
        res.status(400).json({ error: 'URL gambar harus berupa http/https atau path aset yang sah.' });
        return;
      }
    }

    data.settings = nextSettings;
    saveSiteData(data);
    res.json(data);
  });

  // Sync prayer times for Tanah Grogot, Kabupaten Paser (WITA, Kemenag RI)
  app.post('/api/admin/sync-prayer-times', requireAdmin, async (_req: AuthenticatedRequest, res: Response) => {
    const addMinutes = (hhmm: string, delta: number): string => {
      const [h, m] = hhmm.split(':').map(Number);
      if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
      const total = (h * 60 + m + delta) % (24 * 60);
      const nh = String(Math.floor(total / 60)).padStart(2, '0');
      const nm = String(total % 60).padStart(2, '0');
      return `${nh}:${nm}`;
    };

    const data = loadSiteData();
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const response = await fetch(
        'https://api.aladhan.com/v1/timings?latitude=-1.9089&longitude=116.1950&method=20&timezonestring=Asia/Makassar',
        { signal: controller.signal }
      );
      clearTimeout(timeout);

      if (!response.ok) throw new Error('HTTP error');
      const json = (await response.json()) as {
        data?: { timings?: Record<string, string> };
      };
      const t = json?.data?.timings;
      if (!t?.Fajr || !t?.Dhuhr || !t?.Asr || !t?.Maghrib || !t?.Isha) {
        throw new Error('Incomplete timings');
      }
      const clean = (val: string) => val.slice(0, 5);
      const subuh = clean(t.Fajr);
      const dzuhur = clean(t.Dhuhr);
      const ashar = clean(t.Asr);
      const maghrib = clean(t.Maghrib);
      const isya = clean(t.Isha);

      data.settings.prayerTimes = [
        { name: 'Subuh', time: subuh, iqamah: addMinutes(subuh, 10) },
        { name: 'Dzuhur', time: dzuhur, iqamah: addMinutes(dzuhur, 10) },
        { name: 'Ashar', time: ashar, iqamah: addMinutes(ashar, 10) },
        { name: 'Maghrib', time: maghrib, iqamah: addMinutes(maghrib, 8) },
        { name: 'Isya', time: isya, iqamah: addMinutes(isya, 10) },
      ];
    } catch {
      // Fallback to verified Tanah Grogot, Kabupaten Paser Kemenag baseline
      data.settings.prayerTimes = [
        { name: 'Subuh', time: '04:37', iqamah: '04:47' },
        { name: 'Dzuhur', time: '12:08', iqamah: '12:18' },
        { name: 'Ashar', time: '15:32', iqamah: '15:42' },
        { name: 'Maghrib', time: '18:14', iqamah: '18:22' },
        { name: 'Isya', time: '19:28', iqamah: '19:38' },
      ];
    }

    saveSiteData(data);
    res.json(data);
  });

  // News & Announcements CRUD
  app.post('/api/admin/news', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const body = req.body as Partial<NewsItem>;
    if (!body.title?.trim() || !body.content?.trim()) {
      res.status(400).json({ error: 'Judul dan isi berita wajib diisi.' });
      return;
    }
    const imageUrl = (body.imageUrl || '/src/assets/images/musholla_kajian_jamaah_1796105431797.jpg').trim();
    if (!isValidSafeImageUrl(imageUrl)) {
      res.status(400).json({ error: 'URL gambar berita tidak valid.' });
      return;
    }

    const data = loadSiteData();
    const newItem: NewsItem = {
      id: `news-${crypto.randomUUID().slice(0, 8)}`,
      title: body.title.trim(),
      category: body.category === 'pengumuman' ? 'pengumuman' : 'berita',
      publishedAt: body.publishedAt?.trim() || new Date().toISOString().slice(0, 10),
      author: body.author?.trim() || 'Takmir Musholla Al Berkah',
      imageUrl,
      excerpt:
        body.excerpt?.trim() ||
        body.content.trim().replace(/\s+/g, ' ').slice(0, 150) + (body.content.length > 150 ? '...' : ''),
      content: body.content.trim(),
    };
    data.news = [newItem, ...data.news];
    saveSiteData(data);
    res.status(201).json(data);
  });

  app.put('/api/admin/news/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = String(req.params.id || '');
    const body = req.body as Partial<NewsItem>;
    const data = loadSiteData();
    const idx = data.news.findIndex((item) => item.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Berita tidak ditemukan.' });
      return;
    }
    if (body.imageUrl !== undefined && !isValidSafeImageUrl(body.imageUrl)) {
      res.status(400).json({ error: 'URL gambar berita tidak valid.' });
      return;
    }
    const existing = data.news[idx];
    data.news[idx] = {
      ...existing,
      title: body.title?.trim() ?? existing.title,
      category: body.category === 'pengumuman' || body.category === 'berita' ? body.category : existing.category,
      publishedAt: body.publishedAt?.trim() ?? existing.publishedAt,
      author: body.author?.trim() ?? existing.author,
      imageUrl: body.imageUrl?.trim() ?? existing.imageUrl,
      excerpt: body.excerpt?.trim() ?? existing.excerpt,
      content: body.content?.trim() ?? existing.content,
    };
    saveSiteData(data);
    res.json(data);
  });

  app.delete('/api/admin/news/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = String(req.params.id || '');
    const data = loadSiteData();
    data.news = data.news.filter((item) => item.id !== id);
    saveSiteData(data);
    res.json(data);
  });

  // Gallery CRUD
  app.post('/api/admin/gallery', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const body = req.body as Partial<GalleryItem>;
    if (!body.title?.trim() || !body.imageUrl?.trim()) {
      res.status(400).json({ error: 'Judul dan foto galeri wajib diisi.' });
      return;
    }
    if (!isValidSafeImageUrl(body.imageUrl)) {
      res.status(400).json({ error: 'URL foto galeri tidak valid.' });
      return;
    }
    const data = loadSiteData();
    const newPhoto: GalleryItem = {
      id: `gal-${crypto.randomUUID().slice(0, 8)}`,
      title: body.title.trim(),
      category: body.category?.trim() || 'Kegiatan',
      date: body.date?.trim() || new Date().toISOString().slice(0, 10),
      imageUrl: body.imageUrl.trim(),
    };
    data.gallery = [newPhoto, ...data.gallery];
    saveSiteData(data);
    res.status(201).json(data);
  });

  app.delete('/api/admin/gallery/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = String(req.params.id || '');
    const data = loadSiteData();
    data.gallery = data.gallery.filter((item) => item.id !== id);
    saveSiteData(data);
    res.json(data);
  });

  // Schedules CRUD
  app.post('/api/admin/schedules', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const body = req.body as Partial<ScheduleItem>;
    if (!body.title?.trim() || !body.dayOrDate?.trim() || !body.time?.trim()) {
      res.status(400).json({ error: 'Nama kegiatan, hari/tanggal, dan waktu wajib diisi.' });
      return;
    }
    const validCategories = ['pengajian', 'jumat', 'ramadan', 'lainnya'];
    const category = validCategories.includes(body.category || '') ? body.category! : 'lainnya';
    const data = loadSiteData();
    const item: ScheduleItem = {
      id: `sch-${crypto.randomUUID().slice(0, 8)}`,
      title: body.title.trim(),
      category,
      dayOrDate: body.dayOrDate.trim(),
      time: body.time.trim(),
      speakerOrLead: body.speakerOrLead?.trim() || 'Takmir Musholla',
      location: body.location?.trim() || 'Ruang Utama Musholla',
      description: body.description?.trim() || '',
    };
    data.schedules = [...data.schedules, item];
    saveSiteData(data);
    res.status(201).json(data);
  });

  app.put('/api/admin/schedules/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = String(req.params.id || '');
    const body = req.body as Partial<ScheduleItem>;
    const data = loadSiteData();
    const idx = data.schedules.findIndex((item) => item.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Jadwal tidak ditemukan.' });
      return;
    }
    const existing = data.schedules[idx];
    const validCategories = ['pengajian', 'jumat', 'ramadan', 'lainnya'];
    data.schedules[idx] = {
      ...existing,
      title: body.title?.trim() ?? existing.title,
      category: validCategories.includes(body.category || '') ? body.category! : existing.category,
      dayOrDate: body.dayOrDate?.trim() ?? existing.dayOrDate,
      time: body.time?.trim() ?? existing.time,
      speakerOrLead: body.speakerOrLead?.trim() ?? existing.speakerOrLead,
      location: body.location?.trim() ?? existing.location,
      description: body.description?.trim() ?? existing.description,
    };
    saveSiteData(data);
    res.json(data);
  });

  app.delete('/api/admin/schedules/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = String(req.params.id || '');
    const data = loadSiteData();
    data.schedules = data.schedules.filter((item) => item.id !== id);
    saveSiteData(data);
    res.json(data);
  });

  // Export clean project files as ZIP for GitHub upload
  app.get('/api/admin/export-project', requireAdmin, (_req: AuthenticatedRequest, res: Response) => {
    try {
      const zipBuffer = buildProjectZip(process.cwd());
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="musholla-al-berkah-github.zip"');
      res.setHeader('Content-Length', String(zipBuffer.length));
      res.send(zipBuffer);
    } catch {
      res.status(500).json({ error: 'Gagal membuat arsip ZIP proyek.' });
    }
  });

  // Vite middleware in development or static dist in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Musholla Al Berkah server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
