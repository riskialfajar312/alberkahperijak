import { useState } from 'react';

interface LogoProps {
  logoUrl?: string;
  siteName: string;
  size?: 'sm' | 'md' | 'lg';
  light?: boolean;
}

export function MushollaLogo({ logoUrl, siteName, size = 'md', light = false }: LogoProps) {
  const [imgError, setImgError] = useState(false);

  const dim = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-10 h-10';

  if (logoUrl && !imgError) {
    return (
      <img
        src={logoUrl}
        alt={`Logo ${siteName}`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${dim} rounded-lg object-cover border ${light ? 'border-white/25' : 'border-[#DCE5DF]'} shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${dim} rounded-lg flex items-center justify-center shrink-0 border ${
        light
          ? 'bg-white/10 border-[#C59B38]/50 text-[#E5C675]'
          : 'bg-[#0D3B2A] border-[#C59B38]/40 text-[#E5C675]'
      }`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 40 40" className="w-6 h-6" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* 8-pointed Islamic geometric star frame */}
        <path
          d="M20 3L24.5 11.5L33 11.5L28.5 20L33 28.5L24.5 28.5L20 37L15.5 28.5L7 28.5L11.5 20L7 11.5L15.5 11.5L20 3Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {/* Mosque Dome & Crescent */}
        <path
          d="M14 25V20.5C14 17.2 16.7 14.5 20 14.5C23.3 14.5 26 17.2 26 20.5V25H14Z"
          fill="currentColor"
          fillOpacity="0.22"
          stroke="currentColor"
          strokeWidth="1.3"
        />
        <path d="M18 25V21.5C18 20.4 18.9 19.5 20 19.5C21.1 19.5 22 20.4 22 21.5V25" stroke="currentColor" strokeWidth="1.3" />
        <path d="M20 11.5V14.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export function IslamicDivider({ light = false }: { light?: boolean }) {
  const strokeColor = light ? 'rgba(229, 198, 117, 0.45)' : 'rgba(197, 155, 56, 0.55)';
  const lineColor = light ? 'bg-white/15' : 'bg-[#DCE5DF]';

  return (
    <div className="flex items-center justify-center gap-4 my-4" aria-hidden="true">
      <div className={`h-px flex-1 max-w-28 ${lineColor}`} />
      <svg width="26" height="26" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M14 2L17.2 8.8L24 12L17.2 15.2L14 22L10.8 15.2L4 12L10.8 8.8L14 2Z"
          stroke={strokeColor}
          strokeWidth="1.4"
        />
        <circle cx="14" cy="12" r="2.2" fill={strokeColor} />
      </svg>
      <div className={`h-px flex-1 max-w-28 ${lineColor}`} />
    </div>
  );
}

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({ src, alt, className = '', fallbackTitle }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0D3B2A] via-[#14533C] to-[#0A2C20] text-[#E5C675] p-6 text-center ${className}`}
      >
        <svg viewBox="0 0 48 48" className="w-10 h-10 mb-2 opacity-80" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M24 6L29 16L40 16L34 25L40 34L29 34L24 44L19 34L8 34L14 25L8 16L19 16L24 6Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle cx="24" cy="25" r="4.5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <span className="text-xs font-medium text-white/85 max-w-[200px] leading-snug">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
