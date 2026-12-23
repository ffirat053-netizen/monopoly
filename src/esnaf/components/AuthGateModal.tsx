import { ShieldCheck, X } from 'lucide-react';
import { User } from 'firebase/auth';
import { ADMIN_EMAIL, isAdminEmail } from '../../firebase/config';

interface AuthGateModalProps {
  authUser: User | null;
  busy: boolean;
  errorMsg: string | null;
  onGoogleLogin: () => void;
  onAppleLogin: () => void;
  onGuestLogin: () => void;
  onSignOut: () => void;
  onClose: () => void;
}

export function AuthGateModal({
  authUser,
  busy,
  errorMsg,
  onGoogleLogin,
  onAppleLogin,
  onGuestLogin,
  onSignOut,
  onClose,
}: AuthGateModalProps) {
  const admin = isAdminEmail(authUser?.email);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-[3px] p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Hesap ve Giriş"
    >
      <div
        className="w-full max-w-sm rounded-3xl es-card-gold p-5 shadow-2xl flex flex-col gap-3.5 es-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2
              className="text-[19px] font-bold"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Esnaf Hesabı
            </h2>
            <p className="text-[12px] text-[var(--es-muted)]">
              Google veya Apple hesabınla giriş yap
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[var(--es-surface-2)] flex items-center justify-center cursor-pointer"
            aria-label="Kapat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {authUser ? (
          <div className="rounded-2xl bg-[var(--es-surface-2)] border border-[var(--es-border-subtle)] p-3.5 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[14px] font-bold truncate">
                  {authUser.displayName || (authUser.isAnonymous ? 'Misafir Esnaf' : 'Oyuncu')}
                </div>
                <div className="text-[11.5px] text-[var(--es-muted)] truncate">
                  {authUser.email || 'Anonim oturum'}
                </div>
              </div>
              {admin && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0D9972] text-white text-[10.5px] font-bold shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Yönetici
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={onSignOut}
              disabled={busy}
              className="min-h-[40px] rounded-xl bg-[var(--es-danger-soft)] text-[var(--es-danger)] text-[12.5px] font-bold cursor-pointer"
            >
              Çıkış Yap
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onGoogleLogin}
              disabled={busy}
              className="w-full min-h-[46px] px-4 rounded-xl bg-white hover:bg-[#F2F4F7] border border-[#D1D5DB] text-[#101B2D] text-[13.5px] font-bold shadow-sm flex items-center justify-center gap-2.5 disabled:opacity-50 cursor-pointer"
            >
              <span className="w-5 h-5 rounded-full bg-[#EA4335] text-white text-[12px] font-black flex items-center justify-center">
                G
              </span>
              <span>Google ile Giriş Yap</span>
            </button>

            <button
              type="button"
              onClick={onAppleLogin}
              disabled={busy}
              className="w-full min-h-[46px] px-4 rounded-xl bg-[#0B0F19] hover:bg-[#1C2333] border border-white/15 text-white text-[13.5px] font-bold shadow-sm flex items-center justify-center gap-2.5 disabled:opacity-50 cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
              </svg>
              <span>Apple ile Giriş Yap</span>
            </button>

            <button
              type="button"
              onClick={onGuestLogin}
              disabled={busy}
              className="w-full min-h-[42px] px-4 rounded-xl bg-[var(--es-surface-2)] hover:opacity-90 border border-[var(--es-border-subtle)] text-[12.5px] font-semibold disabled:opacity-50 cursor-pointer"
            >
              Misafir Olarak Devam Et
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl bg-[var(--es-danger-soft)] border border-[var(--es-danger)]/40 px-3 py-2 text-[12px] text-[var(--es-danger)] leading-snug">
            {errorMsg}
          </div>
        )}

        <p className="text-[11px] text-[var(--es-muted)] text-center">
          Yönetici hesabı: <span className="font-mono text-[var(--es-gold)]">{ADMIN_EMAIL}</span>
        </p>
      </div>
    </div>
  );
}
