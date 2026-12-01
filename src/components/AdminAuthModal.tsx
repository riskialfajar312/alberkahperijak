import { useEffect, useState } from 'react';
import { Lock, ShieldCheck, User, X, Loader2, KeyRound } from 'lucide-react';
import { MushollaLogo } from './IslamicOrnament.tsx';

interface AdminAuthModalProps {
  siteName: string;
  logoUrl: string;
  onClose: () => void;
  onAuthenticated: (token: string, username: string) => void;
}

export function AdminAuthModal({ siteName, logoUrl, onClose, onAuthenticated }: AdminAuthModalProps) {
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/status')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setNeedsSetup(Boolean(data.needsSetup));
        if (!data.needsSetup) {
          setUsername('');
        }
      })
      .catch(() => {
        if (active) setError('Gagal memeriksa status autentikasi server.');
      })
      .finally(() => {
        if (active) setCheckingStatus(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (needsSetup) {
      if (password.length < 6) {
        setError('Password minimal 6 karakter.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Konfirmasi password tidak cocok.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const endpoint = needsSetup ? '/api/auth/setup' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Autentikasi gagal.');
      }
      onAuthenticated(data.token, data.username);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat masuk.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-auth-title"
    >
      <div className="w-full max-w-md bg-white border border-[#DCE5DF] rounded-xl overflow-hidden shadow-xl">
        <div className="bg-[#0D3B2A] px-6 py-5 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <MushollaLogo logoUrl={logoUrl} siteName={siteName} size="sm" light />
            <div>
              <h2 id="admin-auth-title" className="font-serif text-lg font-bold text-white">
                {needsSetup ? 'Aktivasi Akun Admin' : 'Login Pengurus Admin'}
              </h2>
              <p className="text-xs text-[#E5C675]">{siteName}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-white/75 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Tutup form login"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {checkingStatus ? (
            <div className="py-10 flex flex-col items-center justify-center gap-2 text-sm text-[#52635A]">
              <Loader2 className="w-5 h-5 animate-spin text-[#0D3B2A]" />
              <span>Memeriksa status akses admin...</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {needsSetup ? (
                <div className="p-3.5 rounded-lg bg-[#FBF5E6] border border-[#C59B38]/40 text-xs text-[#6B4F11] leading-relaxed flex items-start gap-2.5">
                  <KeyRound className="w-4 h-4 shrink-0 mt-0.5 text-[#9B7420]" />
                  <span>
                    Akses admin belum diklaim. Buat username dan password pengurus untuk mengaktifkan Dashboard Admin secara permanen.
                  </span>
                </div>
              ) : (
                <p className="text-xs text-[#52635A] leading-relaxed">
                  Masukkan username dan password pengurus untuk mengelola berita, galeri foto, banner, jadwal, dan seluruh konten website.
                </p>
              )}

              <div>
                <label htmlFor="admin-username" className="block text-xs font-semibold text-[#0D3B2A] mb-1.5">
                  Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#52635A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-username"
                    type="text"
                    required
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Masukkan username admin"
                    className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4] text-[#17261F] focus:outline-none focus:ring-2 focus:ring-[#0D3B2A]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-xs font-semibold text-[#0D3B2A] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#52635A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-password"
                    type="password"
                    required
                    autoComplete={needsSetup ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={needsSetup ? 'Minimal 6 karakter' : 'Masukkan password'}
                    className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4] text-[#17261F] focus:outline-none focus:ring-2 focus:ring-[#0D3B2A]"
                  />
                </div>
              </div>

              {needsSetup && (
                <div>
                  <label htmlFor="admin-confirm-password" className="block text-xs font-semibold text-[#0D3B2A] mb-1.5">
                    Konfirmasi Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#52635A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-confirm-password"
                      type="password"
                      required
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ulangi password"
                      className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-[#DCE5DF] bg-[#FAF8F4] text-[#17261F] focus:outline-none focus:ring-2 focus:ring-[#0D3B2A]"
                    />
                  </div>
                </div>
              )}

              {error && (
                <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#DC2626]">
                  {error}
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-lg border border-[#DCE5DF] text-xs font-semibold text-[#3A4D43] hover:bg-[#FAF8F4] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0D3B2A] hover:bg-[#14533C] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="w-4 h-4 text-[#E5C675]" />
                  )}
                  <span>{needsSetup ? 'Aktifkan & Masuk' : 'Masuk Dashboard'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
