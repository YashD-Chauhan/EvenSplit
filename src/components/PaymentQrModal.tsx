import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Pencil,
  QrCode,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { CurrencyCode, Friend, Transfer } from '../types/trip';
import { formatCents } from '../utils/ledger';
import {
  buildPaymentQrPayload,
  compressQrImageFile,
  hasPaymentQr,
  isUpiUri,
} from '../utils/payment';

interface PaymentQrModalProps {
  open: boolean;
  friend: Friend | null;
  tripName: string;
  currency: CurrencyCode;
  qrDarkColor?: string;
  transfer?: Transfer | null;
  initialMode?: 'pay' | 'edit';
  onClose: () => void;
  onSavePaymentInfo: (
    friendId: string,
    info: { paymentId?: string; paymentQrImage?: string }
  ) => void;
  onMarkSettled?: (transfer: Transfer) => void;
}

export function PaymentQrModal({
  open,
  friend,
  tripName,
  currency,
  qrDarkColor = '#14261E',
  transfer,
  initialMode = 'pay',
  onClose,
  onSavePaymentInfo,
  onMarkSettled,
}: PaymentQrModalProps) {
  const [mode, setMode] = useState<'pay' | 'edit'>('pay');
  const [paymentIdDraft, setPaymentIdDraft] = useState('');
  const [qrImageDraft, setQrImageDraft] = useState<string | undefined>(undefined);
  const [activeSource, setActiveSource] = useState<'uploaded' | 'generated'>('uploaded');
  const [generatedQrUrl, setGeneratedQrUrl] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open || !friend) return;
    const saved = hasPaymentQr(friend);
    setPaymentIdDraft(friend.paymentId ?? '');
    setQrImageDraft(friend.paymentQrImage);
    setUploadError(null);
    setCopiedId(false);

    if (initialMode === 'edit' || !saved) {
      setMode('edit');
    } else {
      setMode('pay');
    }

    if (friend.paymentQrImage) {
      setActiveSource('uploaded');
    } else {
      setActiveSource('generated');
    }
  }, [open, friend, initialMode]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const effectivePaymentId = mode === 'edit' ? paymentIdDraft : friend?.paymentId ?? '';

  const qrPayload = useMemo(() => {
    if (!friend) return null;
    return buildPaymentQrPayload({
      recipientName: friend.name,
      paymentId: effectivePaymentId,
      amountCents: transfer?.amountCents,
      currency,
      note: `${tripName} split`,
    });
  }, [friend, effectivePaymentId, transfer?.amountCents, currency, tripName]);

  useEffect(() => {
    let cancelled = false;
    if (!open || !qrPayload) {
      setGeneratedQrUrl(null);
      return;
    }

    QRCode.toDataURL(qrPayload, {
      width: 260,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: qrDarkColor,
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (!cancelled) setGeneratedQrUrl(url);
      })
      .catch(() => {
        if (!cancelled) setGeneratedQrUrl(null);
      });

    return () => {
      cancelled = true;
    };
  }, [open, qrPayload, qrDarkColor]);

  if (!open || !friend) return null;

  const savedUploaded = friend.paymentQrImage;
  const savedPaymentId = friend.paymentId?.trim();
  const hasBothSaved = Boolean(savedUploaded && savedPaymentId && generatedQrUrl);
  const showingUploaded =
    activeSource === 'uploaded' && Boolean(savedUploaded)
      ? true
      : !generatedQrUrl && Boolean(savedUploaded);
  const upiLink = isUpiUri(qrPayload) ? qrPayload : null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const compressed = await compressQrImageFile(file);
      setQrImageDraft(compressed);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Failed to process QR code image.'
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedId = paymentIdDraft.trim() || undefined;
    const cleanedImage = qrImageDraft || undefined;

    onSavePaymentInfo(friend.id, {
      paymentId: cleanedId,
      paymentQrImage: cleanedImage,
    });

    if (cleanedId || cleanedImage) {
      setActiveSource(cleanedImage ? 'uploaded' : 'generated');
      setMode('pay');
    } else {
      onClose();
    }
  };

  const handleCopyPaymentId = async () => {
    if (!savedPaymentId) return;
    try {
      await navigator.clipboard.writeText(savedPaymentId);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = savedPaymentId;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedId(true);
    window.setTimeout(() => setCopiedId(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[var(--t-backdrop)] backdrop-blur-[1px] overflow-y-auto"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-qr-modal-title"
        className="w-full max-w-md bg-[var(--t-surface)] border border-[var(--t-border)] rounded-xl shadow-xl overflow-hidden my-auto"
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[var(--t-border-subtle)] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="payment-qr-modal-title"
              className="font-display text-lg sm:text-xl font-bold text-[var(--t-heading)] tracking-tight truncate"
            >
              {mode === 'edit'
                ? `${friend.name}'s Payment QR`
                : transfer
                ? `Pay ${friend.name}`
                : `${friend.name}'s Payment QR`}
            </h2>
            {transfer && (
              <p className="text-xs text-[var(--t-text-muted)] flex items-center gap-1.5 mt-0.5">
                <span className="font-medium text-[var(--t-text)]">{transfer.fromName}</span>
                <ArrowRight className="w-3 h-3 text-[var(--t-text-muted)]" aria-hidden="true" />
                <span className="font-medium text-[var(--t-text)]">{transfer.toName}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums font-semibold text-[var(--t-heading)]">
                  {formatCents(transfer.amountCents, currency)}
                </span>
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment QR modal"
            className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg text-[var(--t-text-muted)] hover:text-[var(--t-heading)] hover:bg-[var(--t-surface-hover)] transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {mode === 'pay' ? (
          <div className="p-4 sm:p-6 space-y-4">
            {transfer && (
              <div className="bg-[var(--t-surface-alt)] border border-[var(--t-border)] rounded-lg px-3.5 py-2.5 flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-[var(--t-text-secondary)]">
                  Amount to Pay
                </span>
                <span className="font-display tabular-nums text-xl font-bold text-[var(--t-heading)]">
                  {formatCents(transfer.amountCents, currency)}
                </span>
              </div>
            )}

            {hasBothSaved && (
              <div
                role="group"
                aria-label="Choose QR display source"
                className="grid grid-cols-2 gap-1 p-1 bg-[var(--t-surface-alt)] border border-[var(--t-border)] rounded-lg"
              >
                <button
                  type="button"
                  onClick={() => setActiveSource('uploaded')}
                  aria-pressed={showingUploaded}
                  className={`h-8 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    showingUploaded
                      ? 'bg-[var(--t-primary)] text-[var(--t-primary-fg)] shadow-xs'
                      : 'text-[var(--t-text-secondary)] hover:text-[var(--t-heading)]'
                  }`}
                >
                  Uploaded QR
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSource('generated')}
                  aria-pressed={!showingUploaded}
                  className={`h-8 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    !showingUploaded
                      ? 'bg-[var(--t-primary)] text-[var(--t-primary-fg)] shadow-xs'
                      : 'text-[var(--t-text-secondary)] hover:text-[var(--t-heading)]'
                  }`}
                >
                  {transfer && currency === 'INR' ? 'UPI QR (Exact Amount)' : 'UPI QR'}
                </button>
              </div>
            )}

            {/* QR Code Display — Always crisp white quiet-zone for camera scanning */}
            <div className="flex flex-col items-center">
              <div className="bg-white border border-[var(--t-border)] rounded-xl p-3.5 shadow-sm">
                {showingUploaded && savedUploaded ? (
                  <img
                    src={savedUploaded}
                    alt={`Uploaded payment QR code for ${friend.name}`}
                    referrerPolicy="no-referrer"
                    className="w-52 h-52 sm:w-56 sm:h-56 object-contain rounded-md"
                  />
                ) : generatedQrUrl ? (
                  <img
                    src={generatedQrUrl}
                    alt={`Generated payment QR code for ${friend.name}`}
                    referrerPolicy="no-referrer"
                    className="w-52 h-52 sm:w-56 sm:h-56 object-contain rounded-md"
                  />
                ) : (
                  <div className="w-52 h-52 flex flex-col items-center justify-center text-center text-xs text-neutral-600 gap-2">
                    <QrCode className="w-8 h-8 text-neutral-400" />
                    <span>No QR code saved yet.</span>
                  </div>
                )}
              </div>

              <p className="mt-2.5 text-xs text-[var(--t-text-muted)] text-center">
                {showingUploaded
                  ? `Scan ${friend.name}'s QR code with any UPI or payment app.`
                  : transfer && upiLink
                  ? `Scan with GPay, PhonePe, Paytm, or BHIM — ${formatCents(transfer.amountCents, currency)} is pre-filled.`
                  : `Scan to pay ${friend.name}.`}
              </p>
            </div>

            {/* Saved UPI ID / Payment Link row */}
            {savedPaymentId && (
              <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[var(--t-surface-alt)] border border-[var(--t-border)] rounded-lg">
                <div className="min-w-0">
                  <span className="block text-[10px] font-semibold tracking-[0.06em] uppercase text-[var(--t-text-muted)]">
                    UPI ID / Payment Link
                  </span>
                  <span className="block font-mono text-xs font-medium text-[var(--t-heading)] truncate">
                    {savedPaymentId}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopyPaymentId}
                    className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-[var(--t-border-input)] bg-[var(--t-surface)] text-xs font-semibold text-[var(--t-text)] hover:bg-[var(--t-surface-hover)] transition-colors whitespace-nowrap"
                  >
                    {copiedId ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[var(--t-positive)]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[var(--t-text-muted)]" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                  {upiLink && (
                    <a
                      href={upiLink}
                      className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-[var(--t-soft-bg)] text-xs font-semibold text-[var(--t-soft-fg)] hover:opacity-85 transition-colors whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>UPI App</span>
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="pt-3 border-t border-[var(--t-border-subtle)] flex items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => setMode('edit')}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[var(--t-border-input)] bg-[var(--t-surface)] text-xs sm:text-sm font-semibold text-[var(--t-text)] hover:bg-[var(--t-surface-hover)] transition-colors whitespace-nowrap"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit QR</span>
              </button>

              <div className="flex items-center gap-2">
                {transfer && onMarkSettled ? (
                  <button
                    type="button"
                    onClick={() => {
                      onMarkSettled(transfer);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[var(--t-primary)] text-[var(--t-primary-fg)] text-xs sm:text-sm font-semibold hover:bg-[var(--t-primary-hover)] transition-colors whitespace-nowrap"
                  >
                    <Check className="w-4 h-4" />
                    <span>Mark as Settled</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onClose}
                    className="h-9 px-4 rounded-lg bg-[var(--t-primary)] text-[var(--t-primary-fg)] text-xs sm:text-sm font-semibold hover:bg-[var(--t-primary-hover)] transition-colors whitespace-nowrap"
                  >
                    Done
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="p-4 sm:p-6 space-y-4 max-h-[82vh] overflow-y-auto">
            <p className="text-xs text-[var(--t-text-muted)] leading-relaxed">
              Upload {friend.name}&apos;s QR code photo (GPay, PhonePe, Paytm, etc.) or enter their UPI ID to generate a scannable payment QR automatically.
            </p>

            {/* Upload QR Image */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-[var(--t-text-secondary)]">
                QR Code Photo (optional)
              </span>

              <input
                ref={fileInputRef}
                id="qr-image-upload"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />

              {qrImageDraft ? (
                <div className="flex items-center gap-3 p-3 bg-[var(--t-surface-alt)] border border-[var(--t-border)] rounded-xl">
                  <img
                    src={qrImageDraft}
                    alt={`Preview QR code for ${friend.name}`}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 object-contain bg-white border border-[var(--t-border)] rounded-lg p-1 shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <p className="text-xs font-semibold text-[var(--t-heading)]">
                      QR image attached
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md border border-[var(--t-border-input)] bg-[var(--t-surface)] text-xs font-medium text-[var(--t-text)] hover:bg-[var(--t-surface-hover)] transition-colors"
                      >
                        <Upload className="w-3 h-3" />
                        <span>Replace</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setQrImageDraft(undefined)}
                        className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md border border-[var(--t-negative)]/40 bg-[var(--t-surface)] text-xs font-medium text-[var(--t-negative)] hover:bg-[var(--t-negative-bg)] transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-4 px-4 rounded-xl border border-dashed border-[var(--t-border-input)] bg-[var(--t-surface-alt)] hover:bg-[var(--t-surface-hover)] hover:border-[var(--t-secondary)] transition-colors flex flex-col items-center justify-center gap-1.5 text-center"
                >
                  <Upload className="w-4 h-4 text-[var(--t-secondary)]" />
                  <span className="text-xs font-semibold text-[var(--t-heading)]">
                    {uploading ? 'Processing image...' : 'Upload QR code screenshot or photo'}
                  </span>
                  <span className="text-[11px] text-[var(--t-text-muted)]">
                    PNG, JPG, or WebP from your gallery
                  </span>
                </button>
              )}

              {uploadError && (
                <p role="alert" className="text-xs text-[var(--t-negative)]">
                  {uploadError}
                </p>
              )}
            </div>

            {/* UPI ID / Payment Link */}
            <div className="space-y-1.5">
              <label
                htmlFor="friend-payment-id"
                className="block text-xs font-semibold text-[var(--t-text-secondary)]"
              >
                UPI ID or Payment Link (optional)
              </label>
              <input
                id="friend-payment-id"
                type="text"
                value={paymentIdDraft}
                onChange={(e) => setPaymentIdDraft(e.target.value)}
                placeholder="e.g. name@okaxis, 9876543210@ybl, or payment URL"
                className="w-full h-10 px-3 text-sm font-mono bg-[var(--t-input)] border border-[var(--t-border-input)] rounded-lg text-[var(--t-text)] placeholder:font-sans placeholder:text-[var(--t-placeholder)] focus:outline-none focus:border-[var(--t-secondary)] focus:ring-2 focus:ring-[var(--t-soft-border)] transition-colors"
              />
              <p className="text-[11px] text-[var(--t-text-muted)]">
                Entering a UPI ID automatically creates a scannable QR with the exact settlement amount pre-filled.
              </p>
            </div>

            {/* Live Generated QR Preview */}
            {generatedQrUrl && (
              <div className="flex items-center gap-3 p-3 bg-[var(--t-surface-alt)] border border-[var(--t-border)] rounded-xl">
                <img
                  src={generatedQrUrl}
                  alt={`Live generated QR preview for ${friend.name}`}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 object-contain bg-white border border-[var(--t-border)] rounded-lg p-1 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--t-positive)]">
                    Scannable QR ready
                  </p>
                  <p className="text-[11px] text-[var(--t-text-muted)] mt-0.5 leading-snug">
                    {isUpiUri(qrPayload)
                      ? 'UPI payment QR generated for instant scan.'
                      : 'Payment link QR generated for instant scan.'}
                  </p>
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="pt-3 border-t border-[var(--t-border-subtle)] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  if (hasPaymentQr(friend) && initialMode === 'pay') {
                    setMode('pay');
                  } else {
                    onClose();
                  }
                }}
                className="h-9 sm:h-10 px-3.5 sm:px-4 rounded-lg border border-[var(--t-border-input)] bg-[var(--t-surface)] text-xs sm:text-sm font-semibold text-[var(--t-text)] hover:bg-[var(--t-surface-hover)] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 sm:h-10 px-4 sm:px-5 rounded-lg bg-[var(--t-primary)] text-[var(--t-primary-fg)] text-xs sm:text-sm font-semibold hover:bg-[var(--t-primary-hover)] transition-colors"
              >
                Save Payment QR
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
