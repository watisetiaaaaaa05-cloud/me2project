import { useEffect, useState } from 'react';
import { CouplePhotoFocus, GiftAccountItem } from '../types/invitation';

const MONTH_MAP: Record<string, number> = {
  // Indonesian
  januari: 0,
  februari: 1,
  maret: 2,
  april: 3,
  mei: 4,
  juni: 5,
  juli: 6,
  agustus: 7,
  september: 8,
  oktober: 9,
  november: 10,
  desember: 11,
  // English / short variants
  january: 0,
  jan: 0,
  february: 1,
  feb: 1,
  march: 2,
  mar: 2,
  apr: 3,
  may: 4,
  june: 5,
  jun: 5,
  july: 6,
  jul: 6,
  august: 7,
  aug: 7,
  sep: 8,
  sept: 8,
  october: 9,
  oct: 9,
  okt: 9,
  nov: 10,
  december: 11,
  dec: 11,
  des: 11,
};

const parseHourMinute = (timeText?: string): { hour: number; minute: number } => {
  if (!timeText) return { hour: 8, minute: 0 };
  const match = timeText.match(/(\d{1,2})[:.](\d{2})/);
  if (match) {
    const h = Math.min(23, Math.max(0, Number(match[1])));
    const m = Math.min(59, Math.max(0, Number(match[2])));
    return { hour: h, minute: m };
  }
  return { hour: 8, minute: 0 };
};

export const parseInvitationTargetMs = (
  dateText?: string,
  timeText?: string,
  isoDateText?: string
): number => {
  const { hour, minute } = parseHourMinute(timeText);

  // 1) Explicit ISO date string YYYY-MM-DD takes precedence when valid
  if (isoDateText) {
    const isoMatch = isoDateText.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (isoMatch) {
      const year = Number(isoMatch[1]);
      const month = Number(isoMatch[2]) - 1;
      const day = Number(isoMatch[3]);
      const d = new Date(year, month, day, hour, minute, 0, 0);
      if (!Number.isNaN(d.getTime())) {
        return d.getTime();
      }
    }
  }

  // 2) Indonesian or English textual date e.g. "Kamis, 31 Desember 2026" or "December 31, 2026"
  if (dateText) {
    const clean = dateText.replace(/,/g, ' ').trim();
    const idMatch = clean.match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
    if (idMatch) {
      const day = Number(idMatch[1]);
      const monthName = idMatch[2].toLowerCase();
      const year = Number(idMatch[3]);
      const monthIdx = MONTH_MAP[monthName];
      if (monthIdx !== undefined) {
        return new Date(year, monthIdx, day, hour, minute, 0, 0).getTime();
      }
    }

    const enMatch = clean.match(/([A-Za-z]+)\s+(\d{1,2})\s+(\d{4})/);
    if (enMatch) {
      const monthName = enMatch[1].toLowerCase();
      const day = Number(enMatch[2]);
      const year = Number(enMatch[3]);
      const monthIdx = MONTH_MAP[monthName];
      if (monthIdx !== undefined) {
        return new Date(year, monthIdx, day, hour, minute, 0, 0).getTime();
      }
    }

    const isoInsideText = clean.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (isoInsideText) {
      return new Date(
        Number(isoInsideText[1]),
        Number(isoInsideText[2]) - 1,
        Number(isoInsideText[3]),
        hour,
        minute,
        0,
        0
      ).getTime();
    }
  }

  // Fallback: 31 Desember 2026 08:00 local time
  return new Date(2026, 11, 31, hour, minute, 0, 0).getTime();
};

export const extractIsoDateFromText = (dateText?: string): string => {
  if (!dateText || !dateText.trim()) return '';
  const clean = dateText.replace(/,/g, ' ').trim();

  const pad = (n: number) => String(n).padStart(2, '0');

  const isoInsideText = clean.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoInsideText) {
    const y = Number(isoInsideText[1]);
    const m = Number(isoInsideText[2]);
    const d = Number(isoInsideText[3]);
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return `${y}-${pad(m)}-${pad(d)}`;
    }
  }

  const idMatch = clean.match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  if (idMatch) {
    const day = Number(idMatch[1]);
    const monthName = idMatch[2].toLowerCase();
    const year = Number(idMatch[3]);
    const monthIdx = MONTH_MAP[monthName];
    if (monthIdx !== undefined && day >= 1 && day <= 31) {
      return `${year}-${pad(monthIdx + 1)}-${pad(day)}`;
    }
  }

  const enMatch = clean.match(/([A-Za-z]+)\s+(\d{1,2})\s+(\d{4})/);
  if (enMatch) {
    const monthName = enMatch[1].toLowerCase();
    const day = Number(enMatch[2]);
    const year = Number(enMatch[3]);
    const monthIdx = MONTH_MAP[monthName];
    if (monthIdx !== undefined && day >= 1 && day <= 31) {
      return `${year}-${pad(monthIdx + 1)}-${pad(day)}`;
    }
  }

  return '';
};

export interface CountdownParts {
  totalSeconds: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export const computeCountdownParts = (targetMs: number): CountdownParts => {
  const diffSec = Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
  return {
    totalSeconds: diffSec,
    days: Math.floor(diffSec / 86400),
    hours: Math.floor((diffSec % 86400) / 3600),
    minutes: Math.floor((diffSec % 3600) / 60),
    seconds: diffSec % 60,
  };
};

export const useLiveCountdown = (
  dateText?: string,
  timeText?: string,
  isoDateText?: string
): CountdownParts => {
  const targetMs = parseInvitationTargetMs(dateText, timeText, isoDateText);
  const [parts, setParts] = useState<CountdownParts>(() =>
    computeCountdownParts(targetMs)
  );

  useEffect(() => {
    setParts(computeCountdownParts(targetMs));
    const timer = window.setInterval(() => {
      setParts(computeCountdownParts(targetMs));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [targetMs]);

  return parts;
};

export const normalizeExternalUrl = (raw?: string): string => {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

export const normalizeInstagramLink = (
  raw?: string
): { href: string; label: string } | null => {
  const trimmed = (raw || '').trim();
  if (!trimmed) return null;

  if (/^https?:\/\//i.test(trimmed) || /instagram\.com\//i.test(trimmed)) {
    const href = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
      const parsed = new URL(href);
      const pathPart = parsed.pathname.replace(/^\/+|\/+$/g, '').split('/')[0];
      const label = pathPart ? `@${pathPart.replace(/^@/, '')}` : trimmed;
      return { href, label };
    } catch {
      return { href, label: trimmed };
    }
  }

  const handle = trimmed.replace(/^@+/, '').split('/')[0].trim();
  if (!handle) return null;
  return {
    href: `https://instagram.com/${encodeURIComponent(handle)}`,
    label: `@${handle}`,
  };
};

export const DEFAULT_BRIDE_COUPLE_FOCUS: CouplePhotoFocus = {
  x: 66,
  y: 28,
  zoom: 1.65,
};

export const DEFAULT_GROOM_COUPLE_FOCUS: CouplePhotoFocus = {
  x: 34,
  y: 26,
  zoom: 1.65,
};

export const DEFAULT_SOLO_FOCUS: CouplePhotoFocus = {
  x: 50,
  y: 16,
  zoom: 1,
};

export const serializeGiftAccountsToText = (accounts: GiftAccountItem[]): string => {
  return accounts
    .filter((acc) => acc.provider.trim() || acc.accountNumber.trim())
    .map((acc) => {
      const holder = acc.accountHolder.trim() ? ` a.n. ${acc.accountHolder.trim()}` : '';
      const num = acc.accountNumber.trim();
      return `${acc.provider.trim() || 'Bank'}${holder} [${num}]`;
    })
    .join('\n');
};

export const parseGiftAccountsFromText = (raw?: string): GiftAccountItem[] => {
  if (!raw || !raw.trim()) return [];
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const bracketMatch = line.match(/\[([^\]]+)\]/);
      const accountNumber = bracketMatch
        ? bracketMatch[1].trim()
        : line.match(/(\d[\d\s-]{4,}\d)/)?.[1]?.trim() || '';
      const cleaned = line
        .replace(/\[[^\]]+\]/g, '')
        .replace(accountNumber, '')
        .replace(/·/g, ' ')
        .trim();
      const holderSplit = cleaned.split(/\ba\.n\.?\s*/i);
      const provider = (holderSplit[0] || 'Bank')
        .replace(/^rekening\s*/i, '')
        .replace(/[-–:·]+$/g, '')
        .trim();
      const accountHolder = (holderSplit[1] || '').trim();
      return {
        id: `gift-acc-${index + 1}`,
        provider: provider || 'Bank',
        accountNumber,
        accountHolder,
      };
    })
    .filter((item) => item.accountNumber || item.provider);
};
