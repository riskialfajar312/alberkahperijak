import { useRef, useState } from 'react';
import { Upload, Link2, Loader2 } from 'lucide-react';
import { SafeImage } from './IslamicOrnament.tsx';

interface ImageFieldProps {
  label: string;
  helperText?: string;
  value: string;
  onChange: (nextUrl: string) => void;
  authToken: string;
  previewAspect?: 'video' | 'square';
}

export function ImageField({
  label,
  helperText,
  value,
  onChange,
  authToken,
  previewAspect = 'video',
}: ImageFieldProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setUploadError('Format gambar harus JPG, PNG, atau WEBP.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Ukuran gambar maksimal 5 MB.');
      return;
    }

    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ dataUrl }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal mengunggah gambar.');
      }
      onChange(data.url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Gagal mengunggah gambar.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-semibold text-[#0D3B2A]">{label}</label>
        {helperText && <span className="text-[11px] text-[#52635A]">{helperText}</span>}
      </div>

      <div
        className={`relative rounded-lg overflow-hidden border border-[#DCE5DF] bg-[#FAF8F4] ${
          previewAspect === 'square' ? 'w-28 h-28' : 'w-full h-40'
        }`}
      >
        <SafeImage
          src={value}
          alt={label}
          fallbackTitle={value ? 'Pratinjau Gambar' : 'Belum ada gambar'}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Link2 className="w-4 h-4 text-[#52635A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/uploads/... atau https://..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#DCE5DF] bg-white text-[#17261F] focus:outline-none focus:ring-2 focus:ring-[#0D3B2A]"
          />
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EBF3EE] hover:bg-[#DCEAE1] text-[#0D3B2A] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
        >
          {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
          <span>{uploading ? 'Mengunggah...' : 'Upload Foto'}</span>
        </button>
      </div>

      {uploadError && <p className="text-xs text-[#DC2626]">{uploadError}</p>}
    </div>
  );
}
