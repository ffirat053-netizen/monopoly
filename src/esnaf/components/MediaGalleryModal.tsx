import { useEffect, useRef, useState } from 'react';
import {
  CameraOff,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Maximize2,
  Minimize2,
  ShieldCheck,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  MediaSlot,
  REAL_ESTATE_SLOTS,
  VEHICLE_SLOTS,
  VerifiedPhotoRecord,
  getVerifiedPhoto,
} from '../verifiedMedia';

interface MediaGalleryModalProps {
  entityType: 'vehicle' | 'property';
  entityId: string;
  title: string;
  subtitle: string;
  specs: Array<[string, string]>;
  priceLabel: string;
  buyLabel: string;
  canBuy: boolean;
  mediaMap: Record<string, VerifiedPhotoRecord>;
  onBuy: () => void;
  onClose: () => void;
}

export function MediaGalleryModal({
  entityType,
  entityId,
  title,
  subtitle,
  specs,
  priceLabel,
  buyLabel,
  canBuy,
  mediaMap,
  onBuy,
  onClose,
}: MediaGalleryModalProps) {
  const slots = entityType === 'vehicle' ? VEHICLE_SLOTS : REAL_ESTATE_SLOTS;
  const [slotIdx, setSlotIdx] = useState(0);
  const [zoom, setZoom] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const activeSlot = slots[slotIdx];
  const record = getVerifiedPhoto(mediaMap, entityType, entityId, activeSlot.id as MediaSlot);
  const verifiedCount = slots.filter((s) => getVerifiedPhoto(mediaMap, entityType, entityId, s.id as MediaSlot)).length;

  useEffect(() => {
    setZoom(1);
  }, [slotIdx]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setSlotIdx((i) => (i + 1) % slots.length);
      if (e.key === 'ArrowLeft') setSlotIdx((i) => (i - 1 + slots.length) % slots.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, slots.length]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current?.requestFullscreen) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      } else {
        setIsFullscreen((v) => !v);
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        ref={containerRef}
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${
          isFullscreen ? 'h-full max-w-none rounded-none' : 'max-w-2xl max-h-[92dvh] rounded-3xl'
        } es-card-gold flex flex-col overflow-hidden bg-[#101B2D] text-[#F2F4F7]`}
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-[#D5AD63] truncate">{subtitle}</div>
            <h2 className="text-[16px] sm:text-[18px] font-bold truncate">{title}</h2>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleFullscreen}
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/15 flex items-center justify-center cursor-pointer"
              aria-label="Tam ekran"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/15 flex items-center justify-center cursor-pointer"
              aria-label="Kapat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
          {/* Main Photo Stage */}
          <div className="relative rounded-2xl overflow-hidden bg-[#0B1422] border border-white/10 h-[230px] sm:h-[320px] flex items-center justify-center">
            {record ? (
              <img
                src={record.url}
                alt={`${title} - ${activeSlot.label}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain transition-transform duration-200 select-none"
                style={{ transform: `scale(${zoom})` }}
              />
            ) : (
              <div className="px-6 text-center space-y-2 max-w-md">
                <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 mx-auto flex items-center justify-center text-[#D5AD63]">
                  <CameraOff className="w-6 h-6" />
                </div>
                <div className="text-[14px] font-bold text-[#F2F4F7]">
                  Gerçek fotoğraf bulunamadı
                </div>
                <div className="text-[11.5px] text-[#94A3B8] leading-relaxed">
                  <b>{title}</b> ({activeSlot.label}) için lisans doğrulaması yapılmış gerçek fotoğraf henüz eklenmedi. Yanlış model veya yapay zekâ temsili görsel gösterilmez.
                </div>
                <div className="text-[10.5px] text-[#D5AD63]/85 font-mono">
                  Yönetici paneli → Fotoğraf Doğrulama sekmesinden eklenebilir
                </div>
              </div>
            )}

            {/* Prev / Next arrows */}
            <button
              type="button"
              onClick={() => setSlotIdx((i) => (i - 1 + slots.length) % slots.length)}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center cursor-pointer"
              aria-label="Önceki açı"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setSlotIdx((i) => (i + 1) % slots.length)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center cursor-pointer"
              aria-label="Sonraki açı"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Zoom controls (only active when real photo exists) */}
            {record && (
              <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1 bg-black/65 backdrop-blur rounded-xl p-1">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(2))))}
                  className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center cursor-pointer"
                  aria-label="Uzaklaştır"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-[11px] font-mono px-1.5 tabular-nums">{Math.round(zoom * 100)}%</span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.5).toFixed(2))))}
                  className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center cursor-pointer"
                  aria-label="Yakınlaştır"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-black/65 text-[10.5px] font-semibold">
              {activeSlot.label} · {slotIdx + 1}/{slots.length}
            </div>
          </div>

          {/* Slot Switcher */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {slots.map((s, idx) => {
              const hasReal = Boolean(getVerifiedPhoto(mediaMap, entityType, entityId, s.id as MediaSlot));
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSlotIdx(idx)}
                  className={`shrink-0 px-3 py-2 rounded-xl text-[11.5px] font-bold cursor-pointer whitespace-nowrap border transition-colors ${
                    idx === slotIdx
                      ? 'bg-[#D5AD63] border-[#D5AD63] text-[#101B2D]'
                      : 'bg-white/5 border-white/10 text-[#CBD5E1] hover:border-[#D5AD63]/45'
                  }`}
                >
                  {s.label} {hasReal ? '✓' : ''}
                </button>
              );
            })}
          </div>

          {/* Source & License Verification Strip */}
          <div className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck
                className={`w-4 h-4 shrink-0 ${record ? 'text-[#0D9972]' : 'text-[#94A3B8]'}`}
              />
              <span className="text-[#CBD5E1] truncate">
                {record
                  ? `Doğrulandı · ${record.sourceName} · ${record.licenseType} (${record.updatedAt})`
                  : `Doğrulanan açı: ${verifiedCount}/${slots.length} · Lisanslı gerçek kaynak bekleniyor`}
              </span>
            </div>
            {record?.sourceUrl && (
              <a
                href={record.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#D5AD63] hover:underline inline-flex items-center gap-1 shrink-0"
              >
                Kaynak <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          {/* Specs Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[12px]">
            {specs.map(([k, v]) => (
              <div key={k} className="rounded-xl bg-white/5 border border-white/8 p-2.5">
                <div className="text-[10px] text-[#94A3B8]">{k}</div>
                <div className="font-semibold truncate mt-0.5">{v}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Sticky CTA */}
        <div className="px-4 py-3 border-t border-white/10 flex items-center justify-between gap-3 shrink-0 bg-[#0D1626]">
          <div>
            <div className="text-[10px] text-[#94A3B8]">Oyun İçi Fiyat</div>
            <div className="text-[16px] font-extrabold font-mono text-[#0D9972] tabular-nums">{priceLabel}</div>
          </div>
          <button
            type="button"
            disabled={!canBuy}
            onClick={onBuy}
            className="min-h-[44px] px-5 rounded-xl bg-[#0D9972] hover:bg-[#0B8361] disabled:opacity-45 text-white text-[13.5px] font-bold cursor-pointer whitespace-nowrap"
          >
            {buyLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
