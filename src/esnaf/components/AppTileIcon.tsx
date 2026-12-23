import {
  Anchor,
  BadgeDollarSign,
  Bell,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  Camera,
  Car,
  ClipboardList,
  Coins,
  Compass,
  Dice5,
  Factory,
  Flame,
  FlaskConical,
  Gavel,
  Gem,
  Hammer,
  Headphones,
  Heart,
  Home,
  KeyRound,
  Landmark,
  Mail,
  MessageCircle,
  Mic,
  Newspaper,
  Package,
  PawPrint,
  RotateCw,
  Scale,
  Settings,
  Shield,
  ShieldAlert,
  Store,
  TrendingUp,
  Trophy,
  Truck,
  UserX,
  Warehouse,
} from 'lucide-react';
import { ESNAF_ASSETS } from '../catalog';
import { EsnafAppId } from '../types';

interface AppTileIconProps {
  appId: EsnafAppId;
  size?: 'sm' | 'md' | 'mini';
}

/** Premium 3D-feel app tile icon tuned for Midnight Navy / Emerald / Champagne Gold UI */
export function AppTileIcon({ appId, size = 'md' }: AppTileIconProps) {
  const dim =
    size === 'mini' ? 'w-5 h-5' : size === 'sm' ? 'w-10 h-10' : 'w-12 h-12 sm:w-13 sm:h-13';
  const iconSize = size === 'mini' ? 'w-3 h-3' : size === 'sm' ? 'w-5 h-5' : 'w-6 h-6';

  if (appId === 'dukkanim' || appId === 'magaza' || appId === 'sirketim') {
    return (
      <div className={`${dim} rounded-xl overflow-hidden border border-[#D5AD63]/35 shadow-md shrink-0 bg-[#101B2D]`}>
        <img
          src={ESNAF_ASSETS.businessComplex}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover select-none pointer-events-none"
        />
      </div>
    );
  }
  if (appId === 'ciftlik') {
    return (
      <div className={`${dim} rounded-xl overflow-hidden border border-[#0D9972]/40 shadow-md shrink-0`}>
        <img
          src={ESNAF_ASSETS.farm}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover select-none pointer-events-none"
        />
      </div>
    );
  }
  if (appId === 'hurdalar') {
    return (
      <div className={`${dim} rounded-xl overflow-hidden border border-[#D5AD63]/35 shadow-md shrink-0`}>
        <img
          src={ESNAF_ASSETS.classicCar}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover select-none pointer-events-none"
        />
      </div>
    );
  }
  if (appId === 'tezgah' || appId === 'emlak') {
    return (
      <div className={`${dim} rounded-xl overflow-hidden border border-[#D5AD63]/45 shadow-md shrink-0`}>
        <img
          src={ESNAF_ASSETS.villa}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover select-none pointer-events-none"
        />
      </div>
    );
  }
  if (appId === 'bayi' || appId === 'nadir') {
    return (
      <div className={`${dim} rounded-xl overflow-hidden border border-[#0D9972]/45 shadow-md shrink-0`}>
        <img
          src={ESNAF_ASSETS.luxuryCar}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover select-none pointer-events-none"
        />
      </div>
    );
  }

  // Bespoke miniature classic Monopoly board icon inside Oyunlar
  if (appId === 'monopoly') {
    return (
      <div
        className={`${dim} rounded-xl bg-[#cde6d0] border-[1.5px] border-[#D5AD63] relative overflow-hidden flex items-center justify-center shadow-md shrink-0`}
        aria-hidden="true"
      >
        <span className="absolute top-0 inset-x-0 h-[14%] flex">
          <span className="flex-1 bg-[#ed1b24]" />
          <span className="flex-1 bg-[#fef200]" />
          <span className="flex-1 bg-[#1fb25a]" />
        </span>
        <span className="absolute bottom-0 inset-x-0 h-[14%] flex">
          <span className="flex-1 bg-[#aae0fa]" />
          <span className="flex-1 bg-[#955436]" />
        </span>
        <span className="absolute left-0 inset-y-[14%] w-[14%] bg-[#f7941d]" />
        <span className="absolute right-0 inset-y-[14%] w-[14%] bg-[#0072bb]" />
        <span className="-rotate-45 bg-[#ed1b24] border border-[#111] px-1 py-[1px] text-[6px] sm:text-[7px] font-black text-white leading-none">
          {size === 'mini' ? 'M' : 'MNP'}
        </span>
      </div>
    );
  }

  const map: Partial<Record<EsnafAppId, { Icon: typeof Car; grad: string; fg: string }>> = {
    depo_savaslari: { Icon: Warehouse, grad: 'linear-gradient(145deg,#2563EB,#1E3A8A)', fg: '#FFFFFF' },
    mesajlasma: { Icon: MessageCircle, grad: 'linear-gradient(145deg,#10B981,#047857)', fg: '#FFFFFF' },
    kariyer: { Icon: Briefcase, grad: 'linear-gradient(145deg,#D5AD63,#8F6B28)', fg: '#101B2D' },
    gorevler: { Icon: ClipboardList, grad: 'linear-gradient(145deg,#F59E0B,#B45309)', fg: '#FFFFFF' },
    is_ilanlari: { Icon: Newspaper, grad: 'linear-gradient(145deg,#475569,#1E293B)', fg: '#F8FAFC' },
    ocakbasi: { Icon: Flame, grad: 'linear-gradient(145deg,#EF4444,#991B1B)', fg: '#FEF08A' },
    yazi_tura: { Icon: Coins, grad: 'linear-gradient(145deg,#D5AD63,#9A7124)', fg: '#101B2D' },
    zar_tahmini: { Icon: Dice5, grad: 'linear-gradient(145deg,#3B82F6,#1D4ED8)', fg: '#FFFFFF' },
    carkifelek: { Icon: RotateCw, grad: 'linear-gradient(145deg,#A855F7,#6B21A8)', fg: '#FFFFFF' },
    sanayi: { Icon: Factory, grad: 'linear-gradient(145deg,#64748B,#334155)', fg: '#FFFFFF' },
    depo: { Icon: Package, grad: 'linear-gradient(145deg,#D97706,#92400E)', fg: '#FFFFFF' },
    ihale: { Icon: Gavel, grad: 'linear-gradient(145deg,#0D9972,#065F46)', fg: '#FDE68A' },
    arge: { Icon: FlaskConical, grad: 'linear-gradient(145deg,#10B981,#064E3B)', fg: '#ECFDF5' },
    ekipman: { Icon: Shield, grad: 'linear-gradient(145deg,#B45309,#78350F)', fg: '#FDE68A' },
    isgram: { Icon: Camera, grad: 'linear-gradient(145deg,#475569,#1E293B)', fg: '#F8FAFC' },
    sesli_oda: { Icon: Mic, grad: 'linear-gradient(145deg,#0D9972,#115E59)', fg: '#FFFFFF' },
    odalar: { Icon: KeyRound, grad: 'linear-gradient(145deg,#D5AD63,#7C5D1E)', fg: '#101B2D' },
    etkinlikler: { Icon: Calendar, grad: 'linear-gradient(145deg,#F59E0B,#B45309)', fg: '#FFFFFF' },
    liderler: { Icon: Trophy, grad: 'linear-gradient(145deg,#F5D07E,#B98C36)', fg: '#101B2D' },
    haberler: { Icon: Newspaper, grad: 'linear-gradient(145deg,#334155,#0F172A)', fg: '#E2E8F0' },
    davet_et: { Icon: Mail, grad: 'linear-gradient(145deg,#F43F5E,#9F1239)', fg: '#FFFFFF' },
    arac_isleri: { Icon: Truck, grad: 'linear-gradient(145deg,#475569,#1E293B)', fg: '#FFFFFF' },
    taksi: { Icon: Car, grad: 'linear-gradient(145deg,#FACC15,#CA8A04)', fg: '#101B2D' },
    liman: { Icon: Anchor, grad: 'linear-gradient(145deg,#0284C7,#075985)', fg: '#FFFFFF' },
    piyasa: { Icon: TrendingUp, grad: 'linear-gradient(145deg,#0D9972,#0F766E)', fg: '#FFFFFF' },
    siparisler: { Icon: ClipboardList, grad: 'linear-gradient(145deg,#EA580C,#9A3412)', fg: '#FFFFFF' },
    vergi: { Icon: Landmark, grad: 'linear-gradient(145deg,#B98C36,#785719)', fg: '#FFFFFF' },
    banka: { Icon: Landmark, grad: 'linear-gradient(145deg,#2563EB,#1E3A5F)', fg: '#F5E1A4' },
    borsa: { Icon: TrendingUp, grad: 'linear-gradient(145deg,#0D9972,#064E3B)', fg: '#A7F3D0' },
    yatirim: { Icon: BadgeDollarSign, grad: 'linear-gradient(145deg,#10B981,#065F46)', fg: '#FEF08A' },
    insaat: { Icon: Hammer, grad: 'linear-gradient(145deg,#EAB308,#A16207)', fg: '#101B2D' },
    kira: { Icon: Home, grad: 'linear-gradient(145deg,#EA580C,#9A3412)', fg: '#FFFFFF' },
    noter: { Icon: Scale, grad: 'linear-gradient(145deg,#DC2626,#7F1D1D)', fg: '#FFFFFF' },
    kuyumcu: { Icon: Gem, grad: 'linear-gradient(145deg,#F2C97D,#A16207)', fg: '#101B2D' },
    patiler: { Icon: PawPrint, grad: 'linear-gradient(145deg,#F59E0B,#B45309)', fg: '#FFFFFF' },
    gangster: { Icon: UserX, grad: 'linear-gradient(145deg,#3F3F46,#18181B)', fg: '#E4E4E7' },
    suc: { Icon: ShieldAlert, grad: 'linear-gradient(145deg,#991B1B,#450A0A)', fg: '#FCA5A5' },
    polis: { Icon: Shield, grad: 'linear-gradient(145deg,#2563EB,#1E3A8A)', fg: '#FFFFFF' },
    bildirimler: { Icon: Bell, grad: 'linear-gradient(145deg,#D5AD63,#7C5D1E)', fg: '#101B2D' },
    ayarlar: { Icon: Settings, grad: 'linear-gradient(145deg,#64748B,#334155)', fg: '#FFFFFF' },
    kilavuz: { Icon: BookOpen, grad: 'linear-gradient(145deg,#C2410C,#7C2D12)', fg: '#FFFFFF' },
    destek: { Icon: Headphones, grad: 'linear-gradient(145deg,#3B82F6,#1D4ED8)', fg: '#FFFFFF' },
    sehirlerarasi: { Icon: Compass, grad: 'linear-gradient(145deg,#0EA5E9,#1E3A8A)', fg: '#FFFFFF' },
    hayirseverlik: { Icon: Heart, grad: 'linear-gradient(145deg,#EC4899,#9D174D)', fg: '#FFFFFF' },
  };

  const entry = map[appId] ?? { Icon: Store, grad: 'linear-gradient(145deg,#334155,#1E293B)', fg: '#FFFFFF' };
  const Icon = entry.Icon;

  return (
    <div
      className={`${dim} rounded-xl flex items-center justify-center shadow-[0_6px_14px_rgba(0,0,0,0.28)] ring-1 ring-white/15 shrink-0`}
      style={{ background: entry.grad, color: entry.fg }}
      aria-hidden="true"
    >
      <Icon className={iconSize} strokeWidth={2.1} />
    </div>
  );
}
