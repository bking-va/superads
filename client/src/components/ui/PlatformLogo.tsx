import React from 'react';
import type { Platform } from '../../types';

interface PlatformLogoProps {
  platform: Platform;
  size?: number;
  className?: string;
}

const META_LOGO = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="#1877F2" d="M32 16c0-8.837-7.163-16-16-16S0 7.163 0 16c0 7.986 5.851 14.605 13.5 15.806V20.625H9.437V16H13.5v-3.552c0-4.008 2.387-6.22 6.04-6.22 1.75 0 3.581.312 3.581.312v3.937h-2.017c-1.987 0-2.604 1.233-2.604 2.497V16h4.437l-.709 4.625H18.5v11.181C26.149 30.605 32 23.986 32 16z"/></svg>')}`;

const TIKTOK_LOGO = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#000"/><path fill="white" d="M21.5 7h-3.2v12.5c0 1.5-1.2 2.8-2.8 2.8s-2.8-1.2-2.8-2.8 1.2-2.8 2.8-2.8c.3 0 .6.05.9.13V13.5c-.3-.05-.6-.07-.9-.07-3.3 0-6 2.7-6 6s2.7 6 6 6 6-2.7 6-6V13.2c1.1.8 2.4 1.3 3.8 1.3v-3.2c-2-.05-3.8-1.9-3.8-4.3z"/></svg>')}`;

const LINKEDIN_LOGO = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#0A66C2"/><path fill="white" d="M8 12h3.5v11.5H8V12zm1.75-5.5c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm5.25 5.5H18.3v1.6h.05c.7-1.2 2-1.95 3.35-1.9 3.6 0 4.3 2.4 4.3 5.5v6.3h-3.5v-5.6c0-1.35 0-3.1-1.9-3.1s-2.1 1.5-2.1 3v5.7H15V12z"/></svg>')}`;

const GOOGLE_LOGO = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#fff" stroke="#e5e7eb"/><path fill="#4285F4" d="M16 7.5c2.4 0 4.1.9 5.2 1.9l2.6-2.6C22.1 4.7 19.4 3 16 3 10.6 3 6 6.4 4.3 11.2l3.1 2.4C8.1 10.2 11.8 7.5 16 7.5z"/><path fill="#34A853" d="M16 28.5c3.4 0 6.2-1.1 8.3-3l-3-2.4c-1.1.8-2.5 1.4-5.3 1.4-4.2 0-7.8-2.8-9.1-6.7l-3.1 2.4C4.1 25 9.7 28.5 16 28.5z"/><path fill="#FBBC05" d="M4.9 19.8C4.5 18.6 4.3 17.3 4.3 16s.2-2.6.7-3.8L1.9 9.8C.7 12.2 0 14.9 0 17.8c0 2.9.7 5.6 1.9 8l3-2.4-.0-.0 0 .4z"/><path fill="#EA4335" d="M28.9 16c0-.9-.1-1.7-.3-2.5H16v5h7.3c-.3 1.5-1.2 2.8-2.5 3.7l3 2.4C25.7 22.7 28.9 19.8 28.9 16z"/></svg>')}`;

const logos: Record<Platform, string> = {
  meta: META_LOGO,
  tiktok: TIKTOK_LOGO,
  linkedin: LINKEDIN_LOGO,
  google: GOOGLE_LOGO,
};

const labels: Record<Platform, string> = {
  meta: 'Meta',
  tiktok: 'TikTok',
  linkedin: 'LinkedIn',
  google: 'Google',
};

export function PlatformLogo({ platform, size = 20, className = '' }: PlatformLogoProps) {
  return (
    <img
      src={logos[platform]}
      alt={labels[platform]}
      width={size}
      height={size}
      className={`rounded object-contain ${className}`}
    />
  );
}

export function PlatformBadge({ platform }: { platform: Platform }) {
  const colors: Record<Platform, string> = {
    meta: 'bg-blue-100 text-blue-700',
    tiktok: 'bg-gray-900 text-white',
    linkedin: 'bg-blue-100 text-blue-800',
    google: 'bg-red-100 text-red-700',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${colors[platform]}`}>
      <PlatformLogo platform={platform} size={12} />
      {labels[platform]}
    </span>
  );
}
