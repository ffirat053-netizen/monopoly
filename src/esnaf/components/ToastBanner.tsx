import { CheckCircle2, Info, XCircle } from 'lucide-react';

export interface ToastNotice {
  id: number;
  text: string;
  tone: 'ok' | 'err' | 'gold';
}

export function ToastBanner({ toast }: { toast: ToastNotice | null }) {
  if (!toast) return null;
  const bg =
    toast.tone === 'ok'
      ? 'bg-[#0D9972] text-white border-[#34D399]/50'
      : toast.tone === 'gold'
      ? 'bg-[#182536] text-[#F7E4BA] border-[#D5AD63]/70'
      : 'bg-[#991B1B] text-white border-[#FCA5A5]/50';
  const Icon = toast.tone === 'err' ? XCircle : toast.tone === 'gold' ? Info : CheckCircle2;

  return (
    <div
      key={toast.id}
      role="status"
      aria-live="polite"
      className={`fixed top-3 left-1/2 z-[70] es-toast-in pointer-events-none flex items-center gap-2 px-4 py-2.5 rounded-2xl border shadow-2xl text-[13px] font-bold max-w-[92vw] ${bg}`}
    >
      <Icon className="w-4 h-4 shrink-0" />
      <span className="truncate">{toast.text}</span>
    </div>
  );
}
