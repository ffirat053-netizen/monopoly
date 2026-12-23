import { useEffect, useMemo, useRef, useState } from 'react';
import { Mic, Volume2, VolumeX } from 'lucide-react';
import type { LogEntry, Player, TurnPhase } from '../game/types';

interface GameCommentatorProps {
  latestLog?: LogEntry;
  currentPlayer?: Player | null;
  phase: TurnPhase;
  dice: [number, number];
  turnCount: number;
}

const VOICE_PREF_KEY = 'emlak_krali_commentator_voice';

function pickVariant(variants: string[], seed: number): string {
  return variants[Math.abs(seed) % variants.length];
}

function buildNaturalCommentary(
  log: LogEntry | undefined,
  player: Player | null | undefined,
  phase: TurnPhase,
  dice: [number, number],
  turnCount: number
): string {
  const actor = player?.name || 'Oyuncu';
  const text = (log?.text || '').trim();
  const seed = (log?.id ?? turnCount) + turnCount;
  const low = text.toLocaleLowerCase('tr-TR');

  if (!text) {
    return `Hoş geldiniz! Masa hazır, ilk zar için sahne ${actor}’da.`;
  }

  if (low.includes('başladı')) {
    return `Büyük Karadeniz yarışı başladı! Herkese bol şans, ${actor} zarları ısıtsın.`;
  }

  if (low.includes('iflas')) {
    return pickVariant(
      [
        `Ayy, bu gerçekten üzdü! ${text} Masa biraz daha heyecanlandı.`,
        `Zor bir el oldu… ${text} Kalanlar için rekabet kızışıyor.`,
      ],
      seed
    );
  }

  if (low.includes('kazandı')) {
    return pickVariant(
      [
        `Tebrikler! ${text} Alkışlar bu güzel oyuna!`,
        `Harika bir final oldu: ${text}`,
      ],
      seed
    );
  }

  if (low.includes('otel')) {
    return pickVariant(
      [
        `Vay be, dev yatırım! ${text} Bundan sonra oraya düşen düşünsün.`,
        `Kıyıya dev otel yükseldi! ${text}`,
      ],
      seed
    );
  }

  if (low.includes('ev kurdu') || low.includes('ev dikti') || low.includes('inşa')) {
    return pickVariant(
      [
        `Akıllıca bir hamle! ${text} Kiralar artmaya başlıyor.`,
        `Tahta şenleniyor: ${text}`,
      ],
      seed
    );
  }

  if (low.includes('satın aldı') || low.includes('aldı.')) {
    return pickVariant(
      [
        `Güzel yatırım! ${text} Hayırlı uğurlu olsun.`,
        `Tapu el değiştirdi: ${text} Portföy güçleniyor.`,
        `Tam isabet! ${text}`,
      ],
      seed
    );
  }

  if (low.includes('kira')) {
    return pickVariant(
      [
        `Eyvah, kasadan çıktı! ${text}`,
        `Tapu sahibinin yüzü güldü: ${text}`,
        `Kira zamanı: ${text} Hesaplar değişiyor.`,
      ],
      seed
    );
  }

  if (low.includes('kodes') || low.includes('hapis')) {
    return pickVariant(
      [
        `Hop! Yol Kodes’e düştü. ${text} Biraz dinlenme vakti.`,
        `Sürpriz gelişme: ${text}`,
      ],
      seed
    );
  }

  if (low.includes('çift')) {
    return pickVariant(
      [
        `Harika! ${text} Çift zar şansı getirdi, bir tur daha var!`,
        `Şans yüzüne güldü: ${text}`,
      ],
      seed
    );
  }

  if (low.includes('zar')) {
    const sum = dice[0] + dice[1];
    if (sum >= 10) {
      return `Büyük zar geldi! ${text}`;
    }
    return pickVariant(
      [
        `${text} Bakalım bu kare neler getirecek.`,
        `Zarlar yuvarlandı: ${text}`,
      ],
      seed
    );
  }

  if (low.includes('açık artırma') || low.includes('teklif')) {
    return `Kıyasıya pazarlık! ${text}`;
  }

  if (low.includes('takas')) {
    return `Masada sıcak pazarlık var: ${text}`;
  }

  if (low.includes('görev tamamlandı')) {
    return `Süpersin! ${text}`;
  }

  if (phase === 'BUY_DECISION') {
    return `${text} Alırsanız uzun vadede güzel kazandırabilir, karar sizin.`;
  }

  if (phase === 'END_TURN') {
    return `${text} Sıra otomatik olarak sonraki oyuncuya geçiyor.`;
  }

  return text;
}

export function GameCommentator({
  latestLog,
  currentPlayer,
  phase,
  dice,
  turnCount,
}: GameCommentatorProps) {
  const [voiceOn, setVoiceOn] = useState<boolean>(() => {
    try {
      return localStorage.getItem(VOICE_PREF_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [speechSupported] = useState<boolean>(
    () => typeof window !== 'undefined' && 'speechSynthesis' in window
  );
  const lastSpokenIdRef = useRef<number | null>(null);

  const message = useMemo(
    () => buildNaturalCommentary(latestLog, currentPlayer, phase, dice, turnCount),
    [latestLog, currentPlayer, phase, dice, turnCount]
  );

  useEffect(() => {
    try {
      localStorage.setItem(VOICE_PREF_KEY, voiceOn ? '1' : '0');
    } catch {
      // ignore storage errors
    }
    if (!voiceOn && speechSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }, [voiceOn, speechSupported]);

  useEffect(() => {
    if (!voiceOn || !speechSupported || !latestLog) return;
    if (lastSpokenIdRef.current === latestLog.id) return;
    lastSpokenIdRef.current = latestLog.id;

    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(message);
      utter.lang = 'tr-TR';
      utter.rate = 1.03;
      utter.pitch = 1.0;
      const voices = window.speechSynthesis.getVoices();
      const trVoice = voices.find((v) => v.lang.toLowerCase().startsWith('tr'));
      if (trVoice) utter.voice = trVoice;
      window.speechSynthesis.speak(utter);
    } catch {
      // gracefully ignore browser speech restrictions
    }
  }, [voiceOn, speechSupported, latestLog, message]);

  useEffect(() => {
    return () => {
      if (speechSupported) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, [speechSupported]);

  return (
    <div className="w-full max-w-[540px] lg:max-w-[760px] rounded-xl bg-[#0e2a1e]/95 border border-[#c9a24b]/35 px-3 py-2 flex items-center gap-2.5 text-[#f4efe2] shadow-md">
      <div className="w-7 h-7 rounded-lg bg-[#1d4b36] border border-[#c9a24b]/35 flex items-center justify-center shrink-0">
        <Mic className="w-3.5 h-3.5 text-[#e6c97c]" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[10px] uppercase tracking-[0.08em] font-semibold text-[#e6c97c]/85 leading-none mb-0.5">
          Canlı Sunucu
        </div>
        <div className="text-[12px] sm:text-[12.5px] leading-snug text-[#f7f3e7] line-clamp-2">
          {message}
        </div>
      </div>
      {speechSupported && (
        <button
          type="button"
          onClick={() => setVoiceOn((v) => !v)}
          className={`shrink-0 inline-flex items-center gap-1 h-7 px-2 rounded-lg text-[10.5px] font-semibold border cursor-pointer transition-colors whitespace-nowrap ${
            voiceOn
              ? 'bg-[#c9a24b] border-[#e6c97c] text-[#0c261b]'
              : 'bg-[#193f2d] border-white/15 text-[#cfe0d5] hover:bg-[#22543d]'
          }`}
          title={voiceOn ? 'Sesli anlatımı kapat' : 'Sesli anlatımı aç (Türkçe)'}
          aria-label={voiceOn ? 'Sesli anlatımı kapat' : 'Sesli anlatımı aç'}
        >
          {voiceOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{voiceOn ? 'Ses Açık' : 'Sesli'}</span>
        </button>
      )}
    </div>
  );
}
