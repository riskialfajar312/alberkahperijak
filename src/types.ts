export type ScheduleCategory = 'pengajian' | 'jumat' | 'ramadan' | 'lainnya';

export type NewsCategory = 'berita' | 'pengumuman';

export interface PrayerTime {
  name: string;
  time: string;
  iqamah: string;
}

export interface ScheduleItem {
  id: string;
  title: string;
  category: ScheduleCategory;
  dayOrDate: string;
  time: string;
  speakerOrLead: string;
  location: string;
  description: string;
}

export interface NewsItem {
  id: string;
  title: string;
  category: NewsCategory;
  publishedAt: string;
  author: string;
  imageUrl: string;
  excerpt: string;
  content: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  date: string;
  imageUrl: string;
}

export interface BoardMember {
  id: string;
  role: string;
  name: string;
  period: string;
}

export interface DonationAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  purpose: string;
}

export interface SiteImages {
  logoUrl: string;
  heroBannerUrl: string;
  profileHistoryUrl: string;
  profileInteriorUrl: string;
  scheduleBannerUrl: string;
  donationBannerUrl: string;
}

export interface SiteSettings {
  siteName: string;
  siteTagline: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaText: string;
  sectionTitles: {
    profileTitle: string;
    profileSubtitle: string;
    scheduleTitle: string;
    scheduleSubtitle: string;
    newsTitle: string;
    newsSubtitle: string;
    galleryTitle: string;
    gallerySubtitle: string;
    donationTitle: string;
    donationSubtitle: string;
  };
  images: SiteImages;
  profile: {
    establishedYear: string;
    history: string;
    vision: string;
    missions: string[];
    address: string;
    city: string;
    mapNote: string;
    boardMembers: BoardMember[];
  };
  prayerTimes: PrayerTime[];
  donation: {
    renovationTitle: string;
    renovationDescription: string;
    targetAmount: number;
    collectedAmount: number;
    accounts: DonationAccount[];
  };
  contact: {
    phone: string;
    whatsapp: string;
    email: string;
    officeHours: string;
    instagram: string;
    youtube: string;
    facebook: string;
  };
}

export interface SiteData {
  settings: SiteSettings;
  schedules: ScheduleItem[];
  news: NewsItem[];
  gallery: GalleryItem[];
}
