import type { CurrencyCode, Friend } from '../types/trip';
import { CURRENCIES } from './ledger';

export interface PaymentQrPayloadInput {
  recipientName: string;
  paymentId?: string;
  amountCents?: number;
  currency?: CurrencyCode;
  note?: string;
}

const UPI_VPA_PATTERN = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9.-]{2,}$/;

export function hasPaymentQr(friend?: Pick<Friend, 'paymentId' | 'paymentQrImage'> | null): boolean {
  if (!friend) return false;
  return Boolean(friend.paymentQrImage || (friend.paymentId && friend.paymentId.trim().length > 0));
}

export function isUpiUri(value: string | null | undefined): boolean {
  if (!value) return false;
  return value.trim().toLowerCase().startsWith('upi://');
}

/**
 * Convert a saved UPI ID, UPI URI, or payment URL/string into a QR-ready payload.
 * When paying a specific INR amount to a UPI ID, embeds the exact amount so UPI apps
 * (GPay, PhonePe, Paytm, BHIM) pre-fill the transfer amount automatically on scan.
 */
export function buildPaymentQrPayload(input: PaymentQrPayloadInput): string | null {
  const raw = input.paymentId?.trim();
  if (!raw) return null;

  const currency = input.currency ?? 'INR';
  const decimals = CURRENCIES[currency]?.decimals ?? 2;
  const amountMajor =
    input.amountCents && input.amountCents > 0
      ? decimals === 0
        ? String(Math.round(input.amountCents / 100))
        : (input.amountCents / 100).toFixed(decimals)
      : null;

  const lower = raw.toLowerCase();

  if (lower.startsWith('upi://pay')) {
    try {
      const url = new URL(raw);
      if (amountMajor && currency === 'INR' && !url.searchParams.has('am')) {
        url.searchParams.set('am', amountMajor);
      }
      if (!url.searchParams.has('cu') && currency === 'INR') {
        url.searchParams.set('cu', 'INR');
      }
      if (input.note && !url.searchParams.has('tn')) {
        url.searchParams.set('tn', input.note.slice(0, 60));
      }
      return url.toString();
    } catch {
      return raw;
    }
  }

  if (lower.startsWith('http://') || lower.startsWith('https://') || lower.startsWith('upi://')) {
    return raw;
  }

  // Standard Indian UPI ID (e.g. aarav@okaxis, 9876543210@ybl)
  if (UPI_VPA_PATTERN.test(raw) && !raw.includes(' ')) {
    const params = new URLSearchParams();
    params.set('pa', raw);
    if (input.recipientName.trim()) {
      params.set('pn', input.recipientName.trim());
    }
    if (amountMajor && currency === 'INR') {
      params.set('am', amountMajor);
    }
    if (currency === 'INR') {
      params.set('cu', 'INR');
    }
    if (input.note?.trim()) {
      params.set('tn', input.note.trim().slice(0, 60));
    }
    return `upi://pay?${params.toString()}`;
  }

  return raw;
}

/**
 * Resize and compress an uploaded QR code image onto a white background so it stays
 * sharp and scannable while fitting safely within browser localStorage limits.
 */
export function compressQrImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (PNG, JPG, or WebP).'));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      reject(new Error('Image is too large. Please choose a file under 10 MB.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        reject(new Error('Could not load the selected image file.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        const maxDim = 480;
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }

        // Fill white behind transparent QR PNGs so scanners always read high contrast
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);

        // Prefer crisp JPEG at high quality for compact localStorage footprint
        const compressed = canvas.toDataURL('image/jpeg', 0.88);
        resolve(compressed);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
