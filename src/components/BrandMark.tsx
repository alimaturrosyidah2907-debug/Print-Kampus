import React, { useState } from 'react';
import {
  Award,
  Banknote,
  Book,
  BookMarked,
  BookOpen,
  Building2,
  File,
  FileText,
  GraduationCap,
  Landmark,
  Layers,
  Palette,
  Paperclip,
  Printer,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import type {
  BindingType,
  ColorType,
  PaymentMethod,
  ServiceCategory,
  UserRole,
} from '../types/printkampus';

const BRAND_LOGO_URL = `${import.meta.env.BASE_URL}assets/aistudio/image_cb6bfae3.png`;

interface BrandMarkProps {
  className?: string;
}

/**
 * Vector fallback & emblem matching the graduation-cap + printer PRINT KAMPUS mark.
 */
export const PrintKampusMarkVector: React.FC<BrandMarkProps> = ({ className = 'w-8 h-8' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={`shrink-0 ${className}`}
  >
    <rect width="64" height="64" rx="16" fill="#FFFFFF" />
    <rect x="1" y="1" width="62" height="62" rx="15" stroke="#E2E8F0" strokeWidth="2" />
    <path
      d="M32 10L53 19.2C54.2 19.7 54.2 21.3 53 21.8L32 30.8L11 21.8C9.8 21.3 9.8 19.7 11 19.2L32 10Z"
      fill="#082567"
    />
    <rect x="49" y="21.5" width="2.2" height="7.5" rx="1.1" fill="#082567" />
    <path
      d="M47.8 29.2C47.8 28.4 48.4 27.8 49.2 27.8H51C51.8 27.8 52.4 28.4 52.4 29.2L53 33.4C53.1 34.4 52.3 35.2 51.3 35.2H48.9C47.9 35.2 47.1 34.4 47.2 33.4L47.8 29.2Z"
      fill="#082567"
    />
    <path d="M20 26.8L32 32L44 26.8V32.3L32 37.5L20 32.3V26.8Z" fill="#0284C7" />
    <path
      d="M12.5 36.5C12.5 34.6 14.1 33 16 33H20.2L32 38.2L43.8 33H48C49.9 33 51.5 34.6 51.5 36.5V44.2C51.5 47 49.2 49.2 46.5 49.2H45.2V42.4C45.2 41 44 39.8 42.6 39.8H21.4C20 39.8 18.8 41 18.8 42.4V49.2H17.5C14.8 49.2 12.5 47 12.5 44.2V36.5Z"
      fill="#082567"
    />
    <circle cx="42.5" cy="36.2" r="1.5" fill="#F8FAFC" />
    <circle cx="46.8" cy="36.2" r="1.5" fill="#0284C7" />
    <path
      d="M21.2 43.2H42.8L45.4 53.4C45.6 54.4 44.9 55.4 43.8 55.4H20.2C19.1 55.4 18.4 54.4 18.6 53.4L21.2 43.2Z"
      fill="#F8FAFC"
      stroke="#082567"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <rect x="24" y="46.2" width="16" height="2" rx="1" fill="#94A3B8" />
    <rect x="23" y="49.5" width="18" height="2" rx="1" fill="#94A3B8" />
    <rect x="22" y="52.7" width="15" height="1.8" rx="0.9" fill="#CBD5E1" />
  </svg>
);

/**
 * Primary PRINT KAMPUS brand emblem using the user-provided image with seamless vector fallback.
 */
export const PrintKampusMarkSvg: React.FC<BrandMarkProps> = ({ className = 'w-9 h-9' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return <PrintKampusMarkVector className={className} />;
  }

  return (
    <span
      className={`inline-flex items-center justify-center rounded-xl bg-white p-0.5 ring-1 ring-slate-200/90 dark:ring-slate-700 overflow-hidden shrink-0 shadow-xs ${className}`}
    >
      <img
        src={BRAND_LOGO_URL}
        alt="Logo PRINT KAMPUS"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-contain"
      />
    </span>
  );
};

interface PrintKampusLogoProps {
  size?: 'sm' | 'md' | 'lg';
  portalRole?: UserRole;
  inverse?: boolean;
  showWordmark?: boolean;
}

const SIZE_MAP = {
  sm: { icon: 'w-8 h-8', text: 'text-base sm:text-lg' },
  md: { icon: 'w-9 h-9', text: 'text-lg sm:text-xl' },
  lg: { icon: 'w-12 h-12', text: 'text-xl sm:text-2xl' },
};

const ROLE_TEXT: Record<UserRole, { label: string; colorClass: string }> = {
  user: { label: 'User', colorClass: 'text-sky-600 dark:text-sky-400' },
  mitra: { label: 'Mitra', colorClass: 'text-emerald-600 dark:text-emerald-400' },
  admin: { label: 'Admin', colorClass: 'text-amber-600 dark:text-amber-400' },
};

export const PrintKampusLogo: React.FC<PrintKampusLogoProps> = ({
  size = 'sm',
  portalRole,
  inverse = false,
  showWordmark = true,
}) => {
  const s = SIZE_MAP[size];
  const roleMeta = portalRole ? ROLE_TEXT[portalRole] : null;

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <PrintKampusMarkSvg className={s.icon} />
      {showWordmark && (
        <span
          className={`font-extrabold tracking-tight ${s.text} ${
            inverse ? 'text-white' : 'text-[#082567] dark:text-white'
          }`}
        >
          PRINT KAMPUS
          {roleMeta && (
            <span className={`ml-1.5 text-xs font-semibold ${roleMeta.colorClass}`}>
              · {roleMeta.label}
            </span>
          )}
        </span>
      )}
    </span>
  );
};

export type IconTypeName =
  | UserRole
  | ServiceCategory
  | ColorType
  | BindingType
  | PaymentMethod
  | 'printer';

const ICON_TYPE_MAP: Record<
  IconTypeName,
  { Icon: React.FC<{ className?: string }>; colorClass: string }
> = {
  user: { Icon: GraduationCap, colorClass: 'text-[#082567] dark:text-sky-400' },
  mitra: { Icon: Building2, colorClass: 'text-emerald-600 dark:text-emerald-400' },
  admin: { Icon: ShieldCheck, colorClass: 'text-amber-600 dark:text-amber-400' },
  kertas: { Icon: FileText, colorClass: 'text-slate-700 dark:text-slate-300' },
  warna: { Icon: Palette, colorClass: 'text-sky-600 dark:text-sky-400' },
  jilid: { Icon: BookOpen, colorClass: 'text-emerald-600 dark:text-emerald-400' },
  finishing: { Icon: Sparkles, colorClass: 'text-amber-600 dark:text-amber-400' },
  bw: { Icon: FileText, colorClass: 'text-slate-700 dark:text-slate-300' },
  color: { Icon: Palette, colorClass: 'text-sky-600 dark:text-sky-400' },
  mixed: { Icon: Layers, colorClass: 'text-indigo-600 dark:text-indigo-400' },
  none: { Icon: File, colorClass: 'text-slate-500 dark:text-slate-400' },
  staples: { Icon: Paperclip, colorClass: 'text-slate-600 dark:text-slate-300' },
  lakban: { Icon: Book, colorClass: 'text-[#082567] dark:text-sky-400' },
  spiral_plastik: { Icon: BookOpen, colorClass: 'text-sky-600 dark:text-sky-400' },
  spiral_kawat: { Icon: BookMarked, colorClass: 'text-emerald-600 dark:text-emerald-400' },
  hardcover: { Icon: Award, colorClass: 'text-amber-600 dark:text-amber-400' },
  QRIS: { Icon: QrCode, colorClass: 'text-[#082567] dark:text-sky-400' },
  GoPay: { Icon: Smartphone, colorClass: 'text-sky-600 dark:text-sky-400' },
  DANA: { Icon: Smartphone, colorClass: 'text-blue-600 dark:text-blue-400' },
  ShopeePay: { Icon: Smartphone, colorClass: 'text-orange-600 dark:text-orange-400' },
  'Transfer VA': { Icon: Landmark, colorClass: 'text-emerald-600 dark:text-emerald-400' },
  COD: { Icon: Banknote, colorClass: 'text-amber-600 dark:text-amber-400' },
  printer: { Icon: Printer, colorClass: 'text-[#082567] dark:text-sky-400' },
};

interface PrintTypeIconProps {
  iconType: IconTypeName;
  className?: string;
}

export const PrintTypeIcon: React.FC<PrintTypeIconProps> = ({
  iconType,
  className = 'w-4 h-4',
}) => {
  const entry = ICON_TYPE_MAP[iconType] ?? ICON_TYPE_MAP.printer;
  const Icon = entry.Icon;
  return <Icon className={`shrink-0 ${entry.colorClass} ${className}`} />;
};
