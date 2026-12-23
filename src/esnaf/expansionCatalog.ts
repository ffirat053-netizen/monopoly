import { ESNAF_ASSETS } from './catalog';
import { REAL_WORLD_MEDIA } from './realWorldCatalog';
import { RarityTier } from './rarity';
import { BusinessBlueprint } from './types';

// =========================================================================
// 1. EVCİL HAYVANLAR & PATİLER (8 Kategori, 24 Benzersiz Tür/Irk)
// =========================================================================
export type PetCategory =
  | 'Köpekler'
  | 'Kediler'
  | 'Kuşlar'
  | 'Balıklar'
  | 'Tavşanlar'
  | 'Küçük Evcil Hayvanlar'
  | 'Özel Türler'
  | 'Nadir Koleksiyon Hayvanları';

export const PET_CATEGORIES: PetCategory[] = [
  'Köpekler',
  'Kediler',
  'Kuşlar',
  'Balıklar',
  'Tavşanlar',
  'Küçük Evcil Hayvanlar',
  'Özel Türler',
  'Nadir Koleksiyon Hayvanları',
];

export interface PetCatalogItem {
  id: string;
  name: string;
  species: string;
  breed: string;
  category: PetCategory;
  ageMonths: number;
  rarity: RarityTier;
  habitat: string;
  careNeed: string;
  dietNeed: string;
  dailyCareCost: number;
  gamePrice: number;
  collectionValue: number;
  availability: string;
  description: string;
}

export const PET_CATALOG: PetCatalogItem[] = [
  // Köpekler
  { id: 'pet-dog-golden', name: 'Golden Retriever', species: 'Köpek', breed: 'Golden Retriever', category: 'Köpekler', ageMonths: 6, rarity: 'yaygin', habitat: 'Bahçeli Ev / Geniş Daire', careNeed: 'Günlük yürüyüş & tarama', dietNeed: 'Orta-Büyük Irk Kuru Mama', dailyCareCost: 220, gamePrice: 28000, collectionValue: 32000, availability: 'Mevcut', description: 'Sosyal, sadık ve aile dostu popüler köpek ırkı.' },
  { id: 'pet-dog-kangal', name: 'Sivas Kangalı', species: 'Köpek', breed: 'Anadolu Çoban (Kangal)', category: 'Köpekler', ageMonths: 10, rarity: 'nadir', habitat: 'Çiftlik / Geniş Bahçe', careNeed: 'Açık alan & yüksek egzersiz', dietNeed: 'Yüksek Proteinli Büyük Irk Mama', dailyCareCost: 340, gamePrice: 68000, collectionValue: 96000, availability: 'Sınırlı', description: 'Türkiye kökenli güçlü koruma ve çiftlik ırkı.' },
  { id: 'pet-dog-shiba', name: 'Shiba Inu', species: 'Köpek', breed: 'Shiba Inu', category: 'Köpekler', ageMonths: 5, rarity: 'cok_nadir', habitat: 'Daire / Bahçeli Ev', careNeed: 'Düzenli oyun & eğitim', dietNeed: 'Tahılsız Premium Mama', dailyCareCost: 280, gamePrice: 95000, collectionValue: 145000, availability: 'Çok Sınırlı', description: 'Zeki, bağımsız karakterli Japon kökenli koleksiyon ırkı.' },
  // Kediler
  { id: 'pet-cat-tekir', name: 'Anadolu Tekir', species: 'Kedi', breed: 'Tekir', category: 'Kediler', ageMonths: 4, rarity: 'standart', habitat: 'Ev İçi', careNeed: 'Kum bakımı & tırmalama direği', dietNeed: 'Kısırlaştırılmış Kedi Maması', dailyCareCost: 90, gamePrice: 4500, collectionValue: 5200, availability: 'Sınırsız', description: 'Dayanıklı, oyuncu ve uyumlu ev dostu.' },
  { id: 'pet-cat-van', name: 'Van Kedisi', species: 'Kedi', breed: 'Turkish Van', category: 'Kediler', ageMonths: 7, rarity: 'epik', habitat: 'Geniş Ev / Rezidans', careNeed: 'Tüy bakımı & düzenli banyo ilgisi', dietNeed: 'Omega-3 Destekli Mama', dailyCareCost: 190, gamePrice: 125000, collectionValue: 265000, availability: 'Sertifikalı', description: 'Farklı göz rengi ve suya ilgisiyle ünlü yerli değer.' },
  { id: 'pet-cat-scottish', name: 'British Shorthair', species: 'Kedi', breed: 'British Shorthair', category: 'Kediler', ageMonths: 6, rarity: 'nadir', habitat: 'Ev İçi', careNeed: 'Haftalık tarama & veteriner kontrolü', dietNeed: 'Yavru/Yetişkin İç Mekân Maması', dailyCareCost: 150, gamePrice: 42000, collectionValue: 62000, availability: 'Sınırlı', description: 'Sakin mizacıyla apartman yaşamına uyumlu popüler kedi.' },
  // Kuşlar
  { id: 'pet-bird-muhabbet', name: 'Muhabbet Kuşu', species: 'Kuş', breed: 'Budgerigar', category: 'Kuşlar', ageMonths: 3, rarity: 'standart', habitat: 'Geniş Tel Kafes', careNeed: 'Günlük su/yem değişimi', dietNeed: 'Tohum Karışımı & Meyve', dailyCareCost: 35, gamePrice: 1800, collectionValue: 2100, availability: 'Sınırsız', description: 'Neşeli, sosyal ve bakımı kolay ev kuşu.' },
  { id: 'pet-bird-jako', name: 'Afrika Gri Papağanı (Jako)', species: 'Kuş', breed: 'Psittacus erithacus', category: 'Kuşlar', ageMonths: 14, rarity: 'cok_nadir', habitat: 'Büyük Papağan Kafesi', careNeed: 'Zihinsel aktivite & günlük ilgi', dietNeed: 'Pelet Yem & Kuruyemiş', dailyCareCost: 180, gamePrice: 115000, collectionValue: 195000, availability: 'Çok Sınırlı', description: 'Yüksek taklit ve zekâ yeteneğiyle bilinen konuşkan tür.' },
  { id: 'pet-bird-macaw', name: 'Mavi-Sarı Ara Papağanı', species: 'Kuş', breed: 'Ara ararauna', category: 'Kuşlar', ageMonths: 18, rarity: 'efsanevi', habitat: 'Kış Bahçesi / Aviary', careNeed: 'Uzman beslenme & geniş uçuş alanı', dietNeed: 'Tropikal Meyve & Tropik Pelet', dailyCareCost: 360, gamePrice: 340000, collectionValue: 680000, availability: 'Sertifikalı Seri', description: 'Gösterişli tüyleri ve uzun ömrüyle efsanevi papağan.' },
  // Balıklar
  { id: 'pet-fish-betta', name: 'Halfmoon Betta', species: 'Balık', breed: 'Betta splendens', category: 'Balıklar', ageMonths: 5, rarity: 'yaygin', habitat: 'Isıtıcılı 25L Akvaryum', careNeed: 'Haftalık su değişimi', dietNeed: 'Mikro Granül Yem', dailyCareCost: 25, gamePrice: 2200, collectionValue: 2800, availability: 'Bol', description: 'Canlı yüzgeç rengiyle dekoratif masaüstü akvaryum balığı.' },
  { id: 'pet-fish-discus', name: 'Discus Akvaryum Seti', species: 'Balık', breed: 'Symphysodon aequifasciatus', category: 'Balıklar', ageMonths: 8, rarity: 'epik', habitat: '300L Bitkili Akvaryum', careNeed: 'Hassas pH & filtrasyon kontrolü', dietNeed: 'Proteinli Özel Yem', dailyCareCost: 165, gamePrice: 88000, collectionValue: 190000, availability: 'Sezonluk', description: 'Renk harmonisiyle öne çıkan prestijli tatlı su türü.' },
  { id: 'pet-fish-koi', name: 'Japon Kohaku Koi', species: 'Balık', breed: 'Cyprinus rubrofuscus (Kohaku)', category: 'Balıklar', ageMonths: 24, rarity: 'efsanevi', habitat: 'Dış Mekân Koi Havuzu', careNeed: 'Biyolojik filtre & oksijen pompası', dietNeed: 'Mevsimlik Koi Peleti', dailyCareCost: 290, gamePrice: 410000, collectionValue: 820000, availability: 'Sertifikalı', description: 'Villa bahçelerinde sergilenen kırmızı-beyaz desenli ödüllü Koi.' },
  // Tavşanlar
  { id: 'pet-rab-lop', name: 'Holland Lop Tavşan', species: 'Tavşan', breed: 'Holland Lop', category: 'Tavşanlar', ageMonths: 4, rarity: 'yaygin', habitat: 'Geniş Kemirgen Kafesi', careNeed: 'Günlük taze ot & serbest dolaşım', dietNeed: 'Kuru Yonca & Sebze', dailyCareCost: 55, gamePrice: 8500, collectionValue: 10200, availability: 'Bol', description: 'Düşük kulaklı, uysal ve sevimli evcil tavşan.' },
  { id: 'pet-rab-angora', name: 'Ankara Tavşanı (Angora)', species: 'Tavşan', breed: 'Turkish Angora Rabbit', category: 'Tavşanlar', ageMonths: 6, rarity: 'nadir', habitat: 'Serin İç Mekân Bölmesi', careNeed: 'Düzenli tüy bakımı & temiz altlık', dietNeed: 'Lifli Pelet & Taze Ot', dailyCareCost: 85, gamePrice: 29000, collectionValue: 44000, availability: 'Sınırlı', description: 'İpeksi yünü ve tarihi kökeniyle tanınan yerli ırk.' },
  { id: 'pet-rab-flemish', name: 'Flemish Giant', species: 'Tavşan', breed: 'Flemish Giant', category: 'Tavşanlar', ageMonths: 8, rarity: 'cok_nadir', habitat: 'Bahçeli Ahşap Yuva', careNeed: 'Geniş alan & eklem bakımı', dietNeed: 'Yüksek Lifli Çiftlik Rasyonu', dailyCareCost: 110, gamePrice: 54000, collectionValue: 88000, availability: 'Çok Sınırlı', description: 'İri yapısı ve sakin doğasıyla dikkat çeken koleksiyon ırkı.' },
  // Küçük Evcil Hayvanlar
  { id: 'pet-small-hamster', name: 'Suriye Hamsterı', species: 'Kemirgen', breed: 'Mesocricetus auratus', category: 'Küçük Evcil Hayvanlar', ageMonths: 2, rarity: 'standart', habitat: 'Tünel & Çarklı Kafes', careNeed: 'Haftalık talaş yenileme', dietNeed: 'Kemirgen Karışım Yem', dailyCareCost: 20, gamePrice: 1200, collectionValue: 1400, availability: 'Sınırsız', description: 'Küçük alanlara uygun, hareketli gece dostu.' },
  { id: 'pet-small-guinea', name: 'Peruvian Guinea Pig', species: 'Kemirgen', breed: 'Cavia porcellus', category: 'Küçük Evcil Hayvanlar', ageMonths: 4, rarity: 'yaygin', habitat: 'Açık Tabanlı Kafes', careNeed: 'C vitamini takviyesi & tüy tarama', dietNeed: 'Timothy Otu & Yeşillik', dailyCareCost: 45, gamePrice: 6800, collectionValue: 8200, availability: 'Bol', description: 'Uzun tüylü, sosyal ve sakin küçük evcil hayvan.' },
  { id: 'pet-small-chinchilla', name: 'Gri Çinçilla', species: 'Kemirgen', breed: 'Chinchilla lanigera', category: 'Küçük Evcil Hayvanlar', ageMonths: 7, rarity: 'nadir', habitat: 'Çok Katlı Serin Kafes', careNeed: 'Kum banyosu & düşük nem ortamı', dietNeed: 'Özel Çinçilla Peleti', dailyCareCost: 95, gamePrice: 38000, collectionValue: 59000, availability: 'Sınırlı', description: 'İpeksi kürkü ve uzun yaşam süresiyle özel bakım ister.' },
  // Özel Türler
  { id: 'pet-spec-horse', name: 'Arap Yarış Atı (Safkan)', species: 'At', breed: 'Safkan Arap', category: 'Özel Türler', ageMonths: 36, rarity: 'ozel_koleksiyon', habitat: 'Özel Hara / Çiftlik', careNeed: 'Veteriner, nalbant & günlük antrenman', dietNeed: 'Yulaf, Yonca & Vitamin', dailyCareCost: 1450, gamePrice: 1450000, collectionValue: 2950000, availability: 'Tekil Numaralı', description: 'Çiftlik ve malikâne prestijini zirveye taşıyan safkan.' },
  { id: 'pet-spec-alpaca', name: 'Peru Alpakası', species: 'Alpaka', breed: 'Huacaya', category: 'Özel Türler', ageMonths: 18, rarity: 'epik', habitat: 'Dağ / Çiftlik Evi', careNeed: 'Açık mera & yıllık kırkım', dietNeed: 'Doğal Çayır Otu', dailyCareCost: 390, gamePrice: 280000, collectionValue: 560000, availability: 'Sezonluk', description: 'Uysal doğası ve değerli yünüyle çiftlik simgesi.' },
  { id: 'pet-spec-gecko', name: 'Leopard Gecko', species: 'Sürüngen', breed: 'Eublepharis macularius', category: 'Özel Türler', ageMonths: 8, rarity: 'cok_nadir', habitat: 'Isıtmalı Cam Teraryum', careNeed: 'Sıcaklık/nem takibi', dietNeed: 'Kalsiyum Destekli Böcek', dailyCareCost: 65, gamePrice: 31000, collectionValue: 55000, availability: 'Çok Sınırlı', description: 'Sessiz, düzenli ve ilginç desenli teraryum türü.' },
  // Nadir Koleksiyon Hayvanları
  { id: 'pet-rare-arowana', name: 'Asya Altın Arowana', species: 'Balık', breed: 'Scleropages formosus', category: 'Nadir Koleksiyon Hayvanları', ageMonths: 16, rarity: 'premium_koleksiyon', habitat: '800L Özel Gösteri Akvaryumu', careNeed: '24/7 filtre & su kimyası takibi', dietNeed: 'Premium Canlı/Donmuş Yem', dailyCareCost: 580, gamePrice: 2250000, collectionValue: 5200000, availability: 'Müzayede / Çok Nadir', description: 'Çipli ve sertifikalı koleksiyonluk altın pullu efsane tür.' },
  { id: 'pet-rare-friesian', name: 'Siyah Friesian Aygırı', species: 'At', breed: 'Friesian', category: 'Nadir Koleksiyon Hayvanları', ageMonths: 42, rarity: 'premium_koleksiyon', habitat: 'Malikâne Özel At Çiftliği', careNeed: 'Özel seyis & profesyonel bakım', dietNeed: 'Premium Spor At Rasyonu', dailyCareCost: 1950, gamePrice: 3400000, collectionValue: 7400000, availability: 'Tekil Numaralı', description: 'Kusursuz siyah postuyla gösteri dünyasının baş tacı.' },
  { id: 'pet-rare-savannah', name: 'Savannah Kedi (F4 Kayıtlı)', species: 'Kedi', breed: 'Savannah F4', category: 'Nadir Koleksiyon Hayvanları', ageMonths: 11, rarity: 'ozel_koleksiyon', habitat: 'Geniş Villa & Kış Bahçesi', careNeed: 'Yüksek aktivite alanı & uzman beslenme', dietNeed: 'Yüksek Protein Çiğ/Kuru Diyet', dailyCareCost: 440, gamePrice: 760000, collectionValue: 1680000, availability: 'Özel Sipariş', description: 'Evcil statüde belgeli, zarif ve enerjik koleksiyon kedisi.' },
];

export interface PetCareProduct {
  id: string;
  brand: string;
  name: string;
  type: 'Mama' | 'Oyuncak' | 'Kafes' | 'Akvaryum' | 'Aksesuar' | 'Bakım';
  hungerGain: number;
  happinessGain: number;
  healthGain: number;
  price: number;
  rarity: RarityTier;
}

export const PET_CARE_PRODUCTS: PetCareProduct[] = [
  { id: 'pc-1', brand: 'Royal Canin', name: 'Premium Kedi/Köpek Mama (10 kg)', type: 'Mama', hungerGain: 45, happinessGain: 10, healthGain: 12, price: 2450, rarity: 'yaygin' },
  { id: 'pc-2', brand: 'Pro Plan', name: 'Omega-3 Destekli Özel Rasyon', type: 'Mama', hungerGain: 60, happinessGain: 14, healthGain: 20, price: 3200, rarity: 'nadir' },
  { id: 'pc-3', brand: 'Genel', name: 'Taze Meyve & Pelet Kuş Yemi', type: 'Mama', hungerGain: 40, happinessGain: 12, healthGain: 8, price: 650, rarity: 'standart' },
  { id: 'pc-4', brand: 'Tetra', name: 'Renk Geliştirici Akvaryum Yemi', type: 'Mama', hungerGain: 40, happinessGain: 10, healthGain: 14, price: 890, rarity: 'yaygin' },
  { id: 'pc-5', brand: 'KONG', name: 'Dayanıklı İnteraktif Oyun Topu', type: 'Oyuncak', hungerGain: 0, happinessGain: 35, healthGain: 5, price: 1150, rarity: 'yaygin' },
  { id: 'pc-6', brand: 'Trixie', name: 'Çok Katlı Tırmalama & Oyun Kulesi', type: 'Oyuncak', hungerGain: 0, happinessGain: 50, healthGain: 8, price: 4800, rarity: 'nadir' },
  { id: 'pc-7', brand: 'Ferplast', name: 'Geniş Konfor Kafes Seti', type: 'Kafes', hungerGain: 0, happinessGain: 28, healthGain: 18, price: 6500, rarity: 'nadir' },
  { id: 'pc-8', brand: 'Eheim', name: 'Biyolojik Dış Filtreli Akvaryum Kiti', type: 'Akvaryum', hungerGain: 0, happinessGain: 25, healthGain: 35, price: 18500, rarity: 'cok_nadir' },
  { id: 'pc-9', brand: 'Genel', name: 'Deri Tasma & İsimlik Seti', type: 'Aksesuar', hungerGain: 0, happinessGain: 20, healthGain: 5, price: 1450, rarity: 'standart' },
  { id: 'pc-10', brand: 'Furminator', name: 'Profesyonel Tüy Bakım Tarağı', type: 'Bakım', hungerGain: 0, happinessGain: 18, healthGain: 22, price: 1950, rarity: 'yaygin' },
  { id: 'pc-11', brand: 'Beaphar', name: 'Vitamin & Bağışıklık Damlası', type: 'Bakım', hungerGain: 5, happinessGain: 8, healthGain: 40, price: 1250, rarity: 'nadir' },
  { id: 'pc-12', brand: 'VIP Klinik', name: 'Kapsamlı Veteriner Check-Up', type: 'Bakım', hungerGain: 10, happinessGain: 15, healthGain: 100, price: 4500, rarity: 'epik' },
];

// =========================================================================
// 2. ÖZEL KOLEKSİYON & PREMİUM MAĞAZALAR (8 Mağaza, 24 Koleksiyonluk Ürün)
// =========================================================================
export type CollectionStoreType =
  | 'Nadir Otomobil Galerisi'
  | 'Efsanevi Ev Koleksiyonu'
  | 'Özel Villa Koleksiyonu'
  | 'Nadir Evcil Hayvan Koleksiyonu'
  | 'Lüks Saat Koleksiyonu'
  | 'Özel Teknoloji Ürünleri'
  | 'Koleksiyonluk Dekorasyonlar'
  | 'Sınırlı Üretim Ürünler';

export const COLLECTION_STORES: CollectionStoreType[] = [
  'Nadir Otomobil Galerisi',
  'Efsanevi Ev Koleksiyonu',
  'Özel Villa Koleksiyonu',
  'Nadir Evcil Hayvan Koleksiyonu',
  'Lüks Saat Koleksiyonu',
  'Özel Teknoloji Ürünleri',
  'Koleksiyonluk Dekorasyonlar',
  'Sınırlı Üretim Ürünler',
];

export interface CollectionItem {
  id: string;
  store: CollectionStoreType;
  brand: string;
  name: string;
  editionNote: string;
  rarity: RarityTier;
  gamePrice: number;
  collectionValue: number;
  passivePrestigePerMin: number;
  availability: string;
  specs: string;
  description: string;
}

export const SPECIAL_COLLECTIONS: CollectionItem[] = [
  // Nadir Otomobil Galerisi
  { id: 'col-car-f40', store: 'Nadir Otomobil Galerisi', brand: 'Ferrari', name: 'F40 Berlinetta (1990)', editionNote: '1/1.311 üretim arşivi', rarity: 'premium_koleksiyon', gamePrice: 48500000, collectionValue: 74000000, passivePrestigePerMin: 28000, availability: 'Müzayede', specs: '2.9L Twin-Turbo V8 · 478 HP', description: 'Otomobil tarihinin en ikonik analog süper otomobillerinden biri.' },
  { id: 'col-car-gt3rs', store: 'Nadir Otomobil Galerisi', brand: 'Porsche', name: '911 GT3 RS (992)', editionNote: 'Weissach Paketli', rarity: 'ozel_koleksiyon', gamePrice: 18500000, collectionValue: 26800000, passivePrestigePerMin: 12500, availability: 'Tekil Numaralı', specs: '4.0L Atmosferik Flat-6 · 525 HP', description: 'Pist aerodinamiğini yola taşıyan özel üretim Porsche.' },
  { id: 'col-car-sl300', store: 'Nadir Otomobil Galerisi', brand: 'Mercedes-Benz', name: '300 SL Gullwing (W198)', editionNote: 'Klasik Concours Restorasyon', rarity: 'efsanevi', gamePrice: 29000000, collectionValue: 44500000, passivePrestigePerMin: 18000, availability: 'Sertifikalı', specs: '3.0L Sıralı-6 · Martı Kanat Kapı', description: 'Koleksiyon dünyasının vazgeçilmez efsanesi.' },
  // Efsanevi Ev Koleksiyonu
  { id: 'col-home-yali', store: 'Efsanevi Ev Koleksiyonu', brand: 'Boğaz Miras', name: 'Tarihi Ahşap Boğaz Yalısı', editionNote: '2. Derece Koruma Belgeli', rarity: 'premium_koleksiyon', gamePrice: 68000000, collectionValue: 105000000, passivePrestigePerMin: 42000, availability: 'Müzayede', specs: '1.150 m² · Özel Rıhtım · 9+3', description: 'İstanbul Boğaz hattında eşsiz iskeleye sahip tarihi yalı.' },
  { id: 'col-home-penthouse', store: 'Efsanevi Ev Koleksiyonu', brand: 'Skyline', name: '360° Panoramik Sky Penthouse', editionNote: 'Özel Asansör & Helipad', rarity: 'ozel_koleksiyon', gamePrice: 36000000, collectionValue: 54000000, passivePrestigePerMin: 24500, availability: 'Tekil Numaralı', specs: '780 m² · 42. Kat · Infinity Teras', description: 'Şehir silüetine tamamen hâkim çatı rezidansı.' },
  { id: 'col-home-konak', store: 'Efsanevi Ev Koleksiyonu', brand: 'Anadolu Kültür', name: 'Restore Edilmiş Taş Konak', editionNote: 'Özel Avlulu', rarity: 'efsanevi', gamePrice: 16500000, collectionValue: 26000000, passivePrestigePerMin: 11200, availability: 'Sertifikalı', specs: '890 m² · 10 Oda · Tarihi Kemerler', description: 'Taş işçiliği korunmuş, turizme ve özel yaşama uygun konak.' },
  // Özel Villa Koleksiyonu
  { id: 'col-vil-bodrum', store: 'Özel Villa Koleksiyonu', brand: 'Ege Signature', name: 'Yalıkavak Özel Koy Villası', editionNote: 'Özel İskele', rarity: 'ozel_koleksiyon', gamePrice: 32000000, collectionValue: 49000000, passivePrestigePerMin: 21500, availability: 'Tekil Numaralı', specs: '920 m² · 7+2 · 3 Araçlık Garaj', description: 'Gün batımı cepheli, sonsuzluk havuzlu özel mimari villa.' },
  { id: 'col-vil-kas', store: 'Özel Villa Koleksiyonu', brand: 'Akdeniz Art', name: 'Kaş Falez Cam Villa', editionNote: 'Mimari Ödül Adayı', rarity: 'epik', gamePrice: 14500000, collectionValue: 22400000, passivePrestigePerMin: 9800, availability: 'Sezonluk', specs: '560 m² · 5+2 · Deniz Manzaralı', description: 'Akdeniz kayalıklarına entegre minimalist cam villa.' },
  { id: 'col-vil-uludag', store: 'Özel Villa Koleksiyonu', brand: 'Alpin TR', name: 'Uludağ Sedir Dağ Villası', editionNote: 'Şömine & Sauna', rarity: 'cok_nadir', gamePrice: 8800000, collectionValue: 13600000, passivePrestigePerMin: 6100, availability: 'Çok Sınırlı', specs: '410 m² · 4+2 · Kar Manzaralı', description: 'Kış sporları pistlerine yakın dört mevsim lüks dağ evi.' },
  // Nadir Evcil Hayvan Koleksiyonu
  { id: 'col-pet-koi', store: 'Nadir Evcil Hayvan Koleksiyonu', brand: 'Niigata Koi', name: 'Grand Champion Showa Koi', editionNote: 'Soy Kütük Belgeli', rarity: 'efsanevi', gamePrice: 1850000, collectionValue: 3200000, passivePrestigePerMin: 2200, availability: 'Sertifikalı', specs: '78 cm · Üstün Sumi Desen', description: 'Koleksiyon havuzlarının en seçkin Japon Koi örneği.' },
  { id: 'col-pet-falcon', store: 'Nadir Evcil Hayvan Koleksiyonu', brand: 'Arşiv Doğal', name: 'Özel Eğitimli Şahin Maketi & Kulübü', editionNote: 'Sembolik Koleksiyon Belgesi', rarity: 'epik', gamePrice: 640000, collectionValue: 1080000, passivePrestigePerMin: 950, availability: 'Sezonluk', specs: 'Doğa Koruma Bağış Sertifikalı', description: 'Yaban hayatı koruma fonuna destek veren özel koleksiyon üyeliği.' },
  { id: 'col-pet-arowana', store: 'Nadir Evcil Hayvan Koleksiyonu', brand: 'Singapur Akva', name: '24K Crossback Altın Arowana', editionNote: 'Mikroçipli Sertifika', rarity: 'premium_koleksiyon', gamePrice: 3600000, collectionValue: 7200000, passivePrestigePerMin: 3400, availability: 'Müzayede', specs: 'Tam Sırt Altın Pul', description: 'Yüksek prestijli kapalı devre özel akvaryum efsanesi.' },
  // Lüks Saat Koleksiyonu
  { id: 'col-wtc-nautilus', store: 'Lüks Saat Koleksiyonu', brand: 'Patek Philippe', name: 'Nautilus 5711/1A (Arşiv)', editionNote: 'Çelik · Kutu & Evrak Tam', rarity: 'premium_koleksiyon', gamePrice: 9200000, collectionValue: 16500000, passivePrestigePerMin: 6800, availability: 'Müzayede', specs: '40 mm · Otomatik Cal. 26-330 S C', description: 'Modern saatçilik tarihinin en çok aranan koleksiyon referansı.' },
  { id: 'col-wtc-sub', store: 'Lüks Saat Koleksiyonu', brand: 'Rolex', name: 'Submariner Date 126610LN', editionNote: 'Sertifikalı Sıfır Kondisyon', rarity: 'epik', gamePrice: 1450000, collectionValue: 2200000, passivePrestigePerMin: 1600, availability: 'Sezonluk', specs: '41 mm · Oystersteel · 300 m', description: 'Dünyanın en tanınan dalış saati ve güçlü değer koruyucu.' },
  { id: 'col-wtc-ro', store: 'Lüks Saat Koleksiyonu', brand: 'Audemars Piguet', name: 'Royal Oak 15500ST', editionNote: 'Mavi Kadran', rarity: 'ozel_koleksiyon', gamePrice: 3850000, collectionValue: 6100000, passivePrestigePerMin: 3600, availability: 'Tekil Numaralı', specs: '41 mm · Sekizgen Bezel', description: 'İkonik entegre bilezik ve guilloché kadran işçiliği.' },
  // Özel Teknoloji Ürünleri
  { id: 'col-tech-leica', store: 'Özel Teknoloji Ürünleri', brand: 'Leica', name: 'M11-P Rangefinder + Summilux', editionNote: 'İçerik Doğrulama Çipli', rarity: 'cok_nadir', gamePrice: 680000, collectionValue: 1020000, passivePrestigePerMin: 820, availability: 'Çok Sınırlı', specs: '60 MP Tam Kare · El Yapımı', description: 'Alman optik geleneğini taşıyan profesyonel koleksiyon kamerası.' },
  { id: 'col-tech-devialet', store: 'Özel Teknoloji Ürünleri', brand: 'Devialet', name: 'Phantom I 108 dB Gold Pair', editionNote: '22 Ayar Altın Kaplama Yan', rarity: 'epik', gamePrice: 440000, collectionValue: 690000, passivePrestigePerMin: 560, availability: 'Sezonluk', specs: '2× 1100W RMS · Hi-Res', description: 'Malikâne ve ofisler için mimari referans ses sistemi.' },
  { id: 'col-tech-macpro', store: 'Özel Teknoloji Ürünleri', brand: 'Apple', name: 'Mac Pro M2 Ultra İş İstasyonu', editionNote: '192 GB Birleşik Bellek', rarity: 'nadir', gamePrice: 495000, collectionValue: 610000, passivePrestigePerMin: 480, availability: 'Sınırlı', specs: '24 Çekirdek CPU · 76 GPU', description: 'Stüdyo ve kurumsal AR-GE merkezlerinin amiral gemisi.' },
  // Koleksiyonluk Dekorasyonlar
  { id: 'col-dec-iznik', store: 'Koleksiyonluk Dekorasyonlar', brand: 'Usta Atölyesi', name: 'El Yapımı İznik Çini Vazo', editionNote: 'Sıraltı Kuvars Teknik', rarity: 'cok_nadir', gamePrice: 320000, collectionValue: 540000, passivePrestigePerMin: 420, availability: 'Çok Sınırlı', specs: '58 cm · İmzalı Atölye Sertifikası', description: 'Ofis ve konaklarda kültürel değer yaratan özgün el sanatı.' },
  { id: 'col-dec-hereke', store: 'Koleksiyonluk Dekorasyonlar', brand: 'Hereke İpek', name: 'Çift Düğüm İpek Saray Halısı', editionNote: 'El Dokuma 18 Ay İşçilik', rarity: 'efsanevi', gamePrice: 1650000, collectionValue: 2900000, passivePrestigePerMin: 1850, availability: 'Sertifikalı', specs: '300×200 cm · 100/cm² Düğüm', description: 'Nesilden nesile aktarılan Anadolu dokuma şaheseri.' },
  { id: 'col-dec-crystal', store: 'Koleksiyonluk Dekorasyonlar', brand: 'Bohemia Art', name: '24 Kollu El Kesim Kristal Avize', editionNote: 'Malikâne Salon Tipi', rarity: 'nadir', gamePrice: 280000, collectionValue: 410000, passivePrestigePerMin: 350, availability: 'Sınırlı', specs: '140 cm Çap · Pirinç Gövde', description: 'Yüksek tavanlı salonlara ihtişam katan aydınlatma eseri.' },
  // Sınırlı Üretim Ürünler
  { id: 'col-lim-pen', store: 'Sınırlı Üretim Ürünler', brand: 'Montblanc', name: 'Meisterstück Limited 100 Yıl', editionNote: '18K Altın Uç · Numaralı', rarity: 'cok_nadir', gamePrice: 245000, collectionValue: 420000, passivePrestigePerMin: 340, availability: 'Çok Sınırlı', specs: 'Numaralı 047/100 Kutu', description: 'Holding sözleşmelerini imzalamak için koleksiyonluk dolma kalem.' },
  { id: 'col-lim-watch', store: 'Sınırlı Üretim Ürünler', brand: 'Omega', name: 'Speedmaster Apollo Arşiv Seti', editionNote: 'Özel Görev Kutusu', rarity: 'epik', gamePrice: 920000, collectionValue: 1520000, passivePrestigePerMin: 1050, availability: 'Sezonluk', specs: 'Manuel Kurmalı · 42 mm', description: 'Uzay keşif tarihine ithaf edilmiş numaralı koleksiyon seti.' },
  { id: 'col-lim-gold', store: 'Sınırlı Üretim Ürünler', brand: 'Darphane Hatıra', name: 'Osmanlı & Cumhuriyet Altın Hatıra Seti', editionNote: '12 Parça Kadife Sandık', rarity: 'ozel_koleksiyon', gamePrice: 2450000, collectionValue: 4100000, passivePrestigePerMin: 2650, availability: 'Tekil Numaralı', specs: '22 Ayar Sertifikalı Hatıra Serisi', description: 'Kasa güvencesi ve tarihî değeri bir arada tutan set.' },
];

// =========================================================================
// 3. GENİŞLETİLMİŞ GAYRİMENKUL KATALOĞU (14 Alt Kategorinin Tamamı)
// =========================================================================
export type ExtendedRealEstateCategory =
  | 'Stüdyo Daire'
  | '1+1 Daire'
  | '2+1 Daire'
  | '3+1 Daire'
  | 'Lüks Rezidans'
  | 'Penthouse'
  | 'Villa'
  | 'Deniz Manzaralı Villa'
  | 'Dağ Evi'
  | 'Çiftlik Evi'
  | 'Malikâne'
  | 'Tarihi Konak'
  | 'Özel Tasarım Ev'
  | 'Nadir Koleksiyon Evi'
  | 'Satılık Daire'
  | 'Rezidans'
  | 'Dükkân'
  | 'Ofis'
  | 'Depo'
  | 'Fabrika'
  | 'Arsa'
  | 'Otel'
  | 'AVM';

export interface ExtendedPropertyItem {
  id: string;
  title: string;
  category: ExtendedRealEstateCategory;
  rarity: RarityTier;
  city: string;
  district: string;
  sqm: number;
  rooms: string;
  floor: string;
  buildingAge: number;
  view: string;
  interiorStyle: string;
  gardenPool: string;
  garage: string;
  maintenanceCost: number;
  dues: number;
  rentPerMin: number;
  gamePrice: number;
  collectionValue: number;
  features: string[];
  image: string;
}

export const EXPANDED_REAL_ESTATE: ExtendedPropertyItem[] = [
  { id: 're-studio-ist', title: 'Kadıköy Modern Stüdyo', category: 'Stüdyo Daire', rarity: 'standart', city: 'İstanbul', district: 'Kadıköy', sqm: 42, rooms: '1+0', floor: '3. Kat', buildingAge: 4, view: 'Şehir', interiorStyle: 'Minimalist', gardenPool: 'Yok', garage: 'Açık', maintenanceCost: 900, dues: 650, rentPerMin: 2400, gamePrice: 128000, collectionValue: 132000, features: ['Metro Yakını', 'Eşyalı'], image: REAL_WORLD_MEDIA.complex },
  { id: 're-1p1-esk', title: 'Üniversite Bulvarı 1+1', category: '1+1 Daire', rarity: 'standart', city: 'Eskişehir', district: 'Tepebaşı', sqm: 58, rooms: '1+1', floor: '2. Kat', buildingAge: 3, view: 'Bulvar', interiorStyle: 'Modern', gardenPool: 'Yok', garage: 'Açık', maintenanceCost: 800, dues: 550, rentPerMin: 2800, gamePrice: 145000, collectionValue: 152000, features: ['Balkon', 'Doğalgaz'], image: REAL_WORLD_MEDIA.complex },
  { id: 're-2p1-brs', title: 'Nilüfer Aile 2+1 Daire', category: '2+1 Daire', rarity: 'yaygin', city: 'Bursa', district: 'Nilüfer', sqm: 98, rooms: '2+1', floor: '5. Kat', buildingAge: 2, view: 'Park', interiorStyle: 'İskandinav', gardenPool: 'Site Bahçesi', garage: '1 Araç Kapalı', maintenanceCost: 1250, dues: 950, rentPerMin: 3900, gamePrice: 215000, collectionValue: 235000, features: ['Site İçi', 'Asansör', 'Çocuk Parkı'], image: REAL_WORLD_MEDIA.complex },
  { id: 're-3p1-trz', title: 'Boztepe Etekleri 3+1 Daire', category: '3+1 Daire', rarity: 'yaygin', city: 'Trabzon', district: 'Ortahisar', sqm: 148, rooms: '3+1', floor: '6. Kat', buildingAge: 1, view: 'Kısmi Deniz', interiorStyle: 'Modern Klasik', gardenPool: 'Ortak Bahçe', garage: '1 Araç Kapalı', maintenanceCost: 1550, dues: 1100, rentPerMin: 5200, gamePrice: 285000, collectionValue: 325000, features: ['Çift Balkon', 'Ebeveyn Banyosu'], image: REAL_WORLD_MEDIA.complex },
  { id: 're-luxres-ist', title: 'Levent Akıllı Lüks Rezidans', category: 'Lüks Rezidans', rarity: 'nadir', city: 'İstanbul', district: 'Beşiktaş', sqm: 195, rooms: '3+1', floor: '26. Kat', buildingAge: 1, view: 'Panoramik Şehir', interiorStyle: 'Contemporary Luxury', gardenPool: 'Kapalı Havuz & Spa', garage: '2 Araç Kapalı', maintenanceCost: 4800, dues: 4200, rentPerMin: 12800, gamePrice: 920000, collectionValue: 1320000, features: ['Concierge', 'Vale', 'Akıllı Ev'], image: ESNAF_ASSETS.businessComplex },
  { id: 're-pent-izm', title: 'Bayraklı Körfez Penthouse', category: 'Penthouse', rarity: 'cok_nadir', city: 'İzmir', district: 'Bayraklı', sqm: 340, rooms: '5+1', floor: '38. Kat', buildingAge: 1, view: 'Körfez 270°', interiorStyle: 'İtalyan Tasarım', gardenPool: 'Teras Jakuzi', garage: '3 Araç Kapalı', maintenanceCost: 8500, dues: 6200, rentPerMin: 28500, gamePrice: 2450000, collectionValue: 4100000, features: ['Özel Asansör', 'Şarap Odası', 'Geniş Teras'], image: REAL_WORLD_MEDIA.villa },
  { id: 're-seavil-ant', title: 'Kalkan Sonsuzluk Deniz Villası', category: 'Deniz Manzaralı Villa', rarity: 'epik', city: 'Antalya', district: 'Kaş', sqm: 480, rooms: '6+2', floor: '3 Katlı Müstakil', buildingAge: 1, view: 'Kesintisiz Akdeniz', interiorStyle: 'Akdeniz Taş & Cam', gardenPool: 'Infinity Havuz + Bahçe', garage: '3 Araç Kapalı', maintenanceCost: 11200, dues: 3500, rentPerMin: 42000, gamePrice: 4650000, collectionValue: 8800000, features: ['Isıtmalı Havuz', 'Hamam & Sauna', 'Misafir Evi'], image: REAL_WORLD_MEDIA.villa },
  { id: 're-mtn-rize', title: 'Ayder Yaylası Ahşap Dağ Evi', category: 'Dağ Evi', rarity: 'nadir', city: 'Rize', district: 'Çamlıhemşin', sqm: 220, rooms: '4+1', floor: '2 Katlı Müstakil', buildingAge: 2, view: 'Orman & Vadi', interiorStyle: 'Kütük Chalet', gardenPool: '1.200 m² Doğa Bahçesi', garage: '2 Araç Açık', maintenanceCost: 2900, dues: 0, rentPerMin: 14500, gamePrice: 780000, collectionValue: 1180000, features: ['Taş Şömine', 'Veranda', 'Doğal Kaynak Suyu'], image: ESNAF_ASSETS.farm },
  { id: 're-farm-kny', title: 'Organik Tarım & At Çiftlik Evi', category: 'Çiftlik Evi', rarity: 'cok_nadir', city: 'Konya', district: 'Meram', sqm: 390, rooms: '5+2', floor: '2 Katlı + Ahır', buildingAge: 4, view: 'Bozkır & Bağ', interiorStyle: 'Rustik Modern', gardenPool: '18.000 m² Arazi', garage: '4 Araç + Traktör Hangar', maintenanceCost: 6400, dues: 0, rentPerMin: 24000, gamePrice: 1850000, collectionValue: 3250000, features: ['Meyve Bahçesi', 'Güneş Paneli', 'Özel Su Kuyusu'], image: ESNAF_ASSETS.farm },
  { id: 're-mansion-ist', title: 'Beykoz Orman Malikânesi', category: 'Malikâne', rarity: 'efsanevi', city: 'İstanbul', district: 'Beykoz', sqm: 1250, rooms: '10+3', floor: '3 Kat + Bodrum', buildingAge: 3, view: 'Boğaz & Orman', interiorStyle: 'Neoklasik Lüks', gardenPool: 'Olimpik Havuz & Tenis Kortu', garage: '8 Araç Yeraltı', maintenanceCost: 34000, dues: 0, rentPerMin: 95000, gamePrice: 14800000, collectionValue: 32000000, features: ['Sinema Salonu', 'Helipad Hazırlığı', 'Güvenlik Kulübesi'], image: REAL_WORLD_MEDIA.villa },
  { id: 're-konak-sfn', title: 'Safranbolu Tescilli Tarihi Konak', category: 'Tarihi Konak', rarity: 'epik', city: 'Karabük', district: 'Safranbolu', sqm: 620, rooms: '9+2', floor: '3 Kat Tarihi', buildingAge: 140, view: 'Tarihi Çarşı & Vadi', interiorStyle: 'Osmanlı Ahşap Restorasyon', gardenPool: 'Taş Avlu & Şadırvan', garage: '2 Araç Dış', maintenanceCost: 7200, dues: 0, rentPerMin: 34000, gamePrice: 3650000, collectionValue: 7400000, features: ['Kültür Mirası Belgeli', 'Butik Otel İznine Uygun'], image: REAL_WORLD_MEDIA.villa },
  { id: 're-design-mgl', title: 'Bodrum Monolit Özel Tasarım Ev', category: 'Özel Tasarım Ev', rarity: 'ozel_koleksiyon', city: 'Muğla', district: 'Bodrum', sqm: 640, rooms: '6+2', floor: '2 Kat Mimari', buildingAge: 1, view: 'Ege & Ada', interiorStyle: 'Brütalist Minimalist', gardenPool: 'Tuzlu Su Havuzu & Zeytinlik', garage: '4 Araç Kapalı', maintenanceCost: 19500, dues: 0, rentPerMin: 72000, gamePrice: 11500000, collectionValue: 28000000, features: ['Mimari Ödüllü', 'Akustik Stüdyo', 'Solar Enerji'], image: REAL_WORLD_MEDIA.villa },
  { id: 're-rare-yali', title: 'Bebek Koleksiyon Sahil Yalısı', category: 'Nadir Koleksiyon Evi', rarity: 'premium_koleksiyon', city: 'İstanbul', district: 'Beşiktaş', sqm: 1420, rooms: '12+4', floor: '3 Kat Rıhtımlı', buildingAge: 110, view: '1. Sıra Boğaz', interiorStyle: 'Müze Kalitesinde Klasik', gardenPool: 'Özel Yat Rıhtımı + Havuz', garage: '6 Araç + Tekne Bağlama', maintenanceCost: 58000, dues: 0, rentPerMin: 185000, gamePrice: 38000000, collectionValue: 88000000, features: ['Korumalı Anıt Yapı', 'Tekil Koleksiyon Sertifikası'], image: REAL_WORLD_MEDIA.villa },
  { id: 're-rare-kapadokya', title: 'Ürgüp Kaya Oyma Koleksiyon Malikânesi', category: 'Nadir Koleksiyon Evi', rarity: 'efsanevi', city: 'Nevşehir', district: 'Ürgüp', sqm: 780, rooms: '8+2', floor: 'Doğal Kaya Teras', buildingAge: 95, view: 'Peri Bacaları & Balon', interiorStyle: 'Tarihi Taş & Galeri', gardenPool: 'Isıtmalı Mağara Havuzu', garage: '3 Araç', maintenanceCost: 14500, dues: 0, rentPerMin: 58000, gamePrice: 8200000, collectionValue: 19500000, features: ['UNESCO Bölgesi', 'Şarap Mahzeni', 'Teras Lounge'], image: REAL_WORLD_MEDIA.villa },
];

// =========================================================================
// 4. GENİŞLETİLMİŞ GERÇEK ARAÇ KATALOĞU (16 Alt Kategorinin Tamamı)
// =========================================================================
export type ExtendedVehicleCategory =
  | 'Ekonomik'
  | 'Sedan'
  | 'Hatchback'
  | 'SUV'
  | 'Elektrikli'
  | 'Hibrit'
  | 'Spor'
  | 'Süper Otomobil'
  | 'Lüks'
  | 'Pickup'
  | 'Ticari'
  | 'Minibüs'
  | 'Kamyon'
  | 'Klasik'
  | 'Koleksiyon'
  | 'Nadir Özel Üretim';

export interface ExtendedVehicleItem {
  id: string;
  brand: string;
  model: string;
  year: number;
  chassisCode: string;
  powerHp: string;
  color: string;
  categories: ExtendedVehicleCategory[];
  engine: string;
  fuel: 'Benzin' | 'Dizel' | 'Elektrik' | 'Hibrit';
  transmission: 'Otomatik' | 'Manuel';
  km: number;
  trim: string;
  condition: 'Sıfır' | 'İkinci El' | 'Klasik Restorasyon';
  rarity: RarityTier;
  maintenanceCost: number;
  insuranceYearly: number;
  taxYearly: number;
  seller: string;
  city: string;
  gamePrice: number;
  collectionValue: number;
}

export const EXPANDED_VEHICLES: ExtendedVehicleItem[] = [
  { id: 'veh-ren-clio', brand: 'Renault', model: 'Clio Evolution', year: 2024, chassisCode: 'BF (Phase 2)', powerHp: '90 HP', color: 'Mercan Turuncu', categories: ['Ekonomik', 'Hatchback'], engine: '1.0 TCe', fuel: 'Benzin', transmission: 'Otomatik', km: 14200, trim: 'Evolution', condition: 'İkinci El', rarity: 'standart', maintenanceCost: 4200, insuranceYearly: 9500, taxYearly: 3800, seller: 'Şehir Oto', city: 'Bursa', gamePrice: 215000, collectionValue: 218000 },
  { id: 'veh-hyu-i20', brand: 'Hyundai', model: 'i20 Style', year: 2024, chassisCode: 'BC3 FL', powerHp: '100 HP', color: 'Atlas Beyazı', categories: ['Ekonomik', 'Hatchback'], engine: '1.0 T-GDI', fuel: 'Benzin', transmission: 'Otomatik', km: 8500, trim: 'Style', condition: 'İkinci El', rarity: 'standart', maintenanceCost: 4400, insuranceYearly: 9800, taxYearly: 4100, seller: 'Anadolu Plaza', city: 'Kocaeli', gamePrice: 228000, collectionValue: 235000 },
  { id: 'veh-fer-296', brand: 'Ferrari', model: '296 GTB', year: 2025, chassisCode: 'F171', powerHp: '830 HP', color: 'Rosso Corsa', categories: ['Süper Otomobil', 'Spor', 'Hibrit'], engine: '3.0 V6 Twin-Turbo PHEV', fuel: 'Hibrit', transmission: 'Otomatik', km: 0, trim: 'Assetto Fiorano', condition: 'Sıfır', rarity: 'ozel_koleksiyon', maintenanceCost: 95000, insuranceYearly: 245000, taxYearly: 88000, seller: 'Özel İthalat Galeri', city: 'İstanbul', gamePrice: 12800000, collectionValue: 21500000 },
  { id: 'veh-lam-rev', brand: 'Lamborghini', model: 'Revuelto V12', year: 2025, chassisCode: 'LB744', powerHp: '1015 HP', color: 'Arancio Apodis', categories: ['Süper Otomobil', 'Hibrit', 'Nadir Özel Üretim'], engine: '6.5 V12 + Tri-Motor', fuel: 'Hibrit', transmission: 'Otomatik', km: 0, trim: 'Coupé', condition: 'Sıfır', rarity: 'premium_koleksiyon', maintenanceCost: 135000, insuranceYearly: 340000, taxYearly: 120000, seller: 'VIP Koleksiyon', city: 'İstanbul', gamePrice: 22400000, collectionValue: 41000000 },
  { id: 'veh-mb-s580', brand: 'Mercedes-Benz', model: 'S 580 4MATIC', year: 2025, chassisCode: 'W223', powerHp: '503 HP', color: 'Obsidyen Siyah', categories: ['Lüks', 'Sedan', 'Hibrit'], engine: '4.0 V8 Mild-Hybrid', fuel: 'Hibrit', transmission: 'Otomatik', km: 0, trim: 'AMG Line Uzun Şasi', condition: 'Sıfır', rarity: 'epik', maintenanceCost: 48000, insuranceYearly: 118000, taxYearly: 62000, seller: 'Yetkili Showroom', city: 'Ankara', gamePrice: 6450000, collectionValue: 8600000 },
  { id: 'veh-bmw-760', brand: 'BMW', model: 'i7 xDrive60', year: 2025, chassisCode: 'G70', powerHp: '544 HP', color: 'Oxide Grey', categories: ['Lüks', 'Elektrikli', 'Sedan'], engine: 'Çift Elektrik Motoru', fuel: 'Elektrik', transmission: 'Otomatik', km: 0, trim: 'M Excellence', condition: 'Sıfır', rarity: 'epik', maintenanceCost: 22000, insuranceYearly: 112000, taxYearly: 38000, seller: 'Bosphorus EV', city: 'İstanbul', gamePrice: 5900000, collectionValue: 7450000 },
  { id: 'veh-ford-ranger', brand: 'Ford', model: 'Ranger Wildtrak', year: 2025, chassisCode: 'P703', powerHp: '240 HP', color: 'Cyber Orange', categories: ['Pickup', 'Ticari', 'SUV'], engine: '3.0 V6 EcoBlue', fuel: 'Dizel', transmission: 'Otomatik', km: 0, trim: 'Wildtrak 4x4', condition: 'Sıfır', rarity: 'yaygin', maintenanceCost: 11500, insuranceYearly: 24000, taxYearly: 12500, seller: 'Karadeniz Ticari', city: 'Samsun', gamePrice: 1280000, collectionValue: 1380000 },
  { id: 'veh-toy-hilux', brand: 'Toyota', model: 'Hilux Invincible', year: 2024, chassisCode: 'AN120 FL', powerHp: '204 HP', color: 'Koyu Gri Metalik', categories: ['Pickup', 'Ticari'], engine: '2.8 D-4D 4x4', fuel: 'Dizel', transmission: 'Otomatik', km: 12000, trim: 'Invincible', condition: 'İkinci El', rarity: 'yaygin', maintenanceCost: 9800, insuranceYearly: 21000, taxYearly: 11500, seller: 'Doğu Oto', city: 'Trabzon', gamePrice: 1090000, collectionValue: 1180000 },
  { id: 'veh-mb-sprinter', brand: 'Mercedes-Benz', model: 'Sprinter 317 CDI Minibüs', year: 2024, chassisCode: 'W907', powerHp: '170 HP', color: 'Arktik Beyaz', categories: ['Minibüs', 'Ticari'], engine: '2.0 CDI', fuel: 'Dizel', transmission: 'Manuel', km: 28000, trim: '16+1 Servis', condition: 'İkinci El', rarity: 'yaygin', maintenanceCost: 14500, insuranceYearly: 29000, taxYearly: 14200, seller: 'Turizm Filo', city: 'Antalya', gamePrice: 1420000, collectionValue: 1520000 },
  { id: 'veh-vw-caravelle', brand: 'Volkswagen', model: 'Caravelle Highline', year: 2024, chassisCode: 'T6.1', powerHp: '150 HP', color: 'Refleks Gümüş', categories: ['Minibüs', 'Lüks', 'Ticari'], engine: '2.0 TDI DSG', fuel: 'Dizel', transmission: 'Otomatik', km: 16500, trim: 'Uzun Şasi 8+1', condition: 'İkinci El', rarity: 'nadir', maintenanceCost: 13200, insuranceYearly: 26000, taxYearly: 12800, seller: 'VIP Transfer A.Ş.', city: 'İzmir', gamePrice: 1680000, collectionValue: 1920000 },
  { id: 'veh-volvo-fh16', brand: 'Volvo', model: 'FH16 750 Çekici', year: 2025, chassisCode: 'FH5', powerHp: '750 HP', color: 'Buz Mavisi', categories: ['Kamyon', 'Ticari'], engine: '16.1L D16K', fuel: 'Dizel', transmission: 'Otomatik', km: 0, trim: 'Globetrotter XL', condition: 'Sıfır', rarity: 'cok_nadir', maintenanceCost: 42000, insuranceYearly: 68000, taxYearly: 34000, seller: 'Lojistik Filo Merkezi', city: 'Mersin', gamePrice: 4850000, collectionValue: 5900000 },
  { id: 'veh-mb-actros', brand: 'Mercedes-Benz', model: 'Actros 1851 LS Çekici', year: 2024, chassisCode: 'MP5', powerHp: '510 HP', color: 'Grafit Gri', categories: ['Kamyon', 'Ticari'], engine: '12.8L OM471', fuel: 'Dizel', transmission: 'Otomatik', km: 41000, trim: 'GigaSpace', condition: 'İkinci El', rarity: 'nadir', maintenanceCost: 36000, insuranceYearly: 58000, taxYearly: 29500, seller: 'Anadolu Nakliyat', city: 'Konya', gamePrice: 3650000, collectionValue: 4150000 },
  { id: 'veh-cls-mustang', brand: 'Ford', model: 'Mustang Fastback (1967)', year: 1967, chassisCode: '1st Gen', powerHp: '271 HP', color: 'Highland Green', categories: ['Klasik', 'Koleksiyon', 'Spor'], engine: '4.7L 289 V8', fuel: 'Benzin', transmission: 'Manuel', km: 64000, trim: 'GT Fastback', condition: 'Klasik Restorasyon', rarity: 'efsanevi', maintenanceCost: 38000, insuranceYearly: 72000, taxYearly: 4500, seller: 'Klasik Garaj İstanbul', city: 'İstanbul', gamePrice: 5400000, collectionValue: 11200000 },
  { id: 'veh-cls-porsche964', brand: 'Porsche', model: '911 Carrera 2 (1992)', year: 1992, chassisCode: '964', powerHp: '250 HP', color: 'Guards Red', categories: ['Klasik', 'Koleksiyon', 'Spor'], engine: '3.6L Hava Soğutmalı Flat-6', fuel: 'Benzin', transmission: 'Manuel', km: 82000, trim: 'Coupé', condition: 'Klasik Restorasyon', rarity: 'efsanevi', maintenanceCost: 44000, insuranceYearly: 85000, taxYearly: 6200, seller: 'Boztepe Koleksiyon', city: 'Trabzon', gamePrice: 6900000, collectionValue: 14500000 },
  { id: 'veh-rare-gt2rs', brand: 'Porsche', model: '911 GT2 RS Clubsport', year: 2019, chassisCode: '991.2', powerHp: '700 HP', color: 'GT Silver', categories: ['Nadir Özel Üretim', 'Koleksiyon', 'Süper Otomobil'], engine: '3.8L Twin-Turbo Flat-6', fuel: 'Benzin', transmission: 'Otomatik', km: 1400, trim: 'Limited 200', condition: 'İkinci El', rarity: 'premium_koleksiyon', maintenanceCost: 115000, insuranceYearly: 295000, taxYearly: 95000, seller: 'Private Vault', city: 'İstanbul', gamePrice: 28500000, collectionValue: 54000000 },
  { id: 'veh-audi-etrongt', brand: 'Audi', model: 'RS e-tron GT', year: 2025, chassisCode: 'J1 FL', powerHp: '646 HP', color: 'Tactical Green', categories: ['Elektrikli', 'Spor', 'Lüks'], engine: 'Çift Elektrik Motoru', fuel: 'Elektrik', transmission: 'Otomatik', km: 0, trim: 'RS Performans', condition: 'Sıfır', rarity: 'cok_nadir', maintenanceCost: 19500, insuranceYearly: 94000, taxYearly: 34000, seller: 'Ege Prestij', city: 'İzmir', gamePrice: 4650000, collectionValue: 6150000 },
  { id: 'veh-mb-g63', brand: 'Mercedes-Benz', model: 'AMG G 63', year: 2025, chassisCode: 'W465', powerHp: '585 HP', color: 'Matte Graphite', categories: ['SUV', 'Lüks', 'Koleksiyon'], engine: '4.0 V8 Biturbo', fuel: 'Hibrit', transmission: 'Otomatik', km: 0, trim: 'Magno Edition', condition: 'Sıfır', rarity: 'ozel_koleksiyon', maintenanceCost: 62000, insuranceYearly: 165000, taxYearly: 78000, seller: 'Prestij Showroom', city: 'Ankara', gamePrice: 10900000, collectionValue: 18500000 },
  { id: 'veh-togg-t10x', brand: 'Togg', model: 'T10X V2 Uzun Menzil', year: 2025, chassisCode: 'C-SUV', powerHp: '218 HP', color: 'Anadolu Kırmızısı', categories: ['SUV', 'Elektrikli', 'Sedan'], engine: '160 kW Arkadan İtiş', fuel: 'Elektrik', transmission: 'Otomatik', km: 0, trim: 'V2 Uzun Menzil', condition: 'Sıfır', rarity: 'nadir', maintenanceCost: 8500, insuranceYearly: 22000, taxYearly: 12000, seller: 'Yerli Teknoloji Noktası', city: 'Bursa', gamePrice: 1120000, collectionValue: 1380000 },
];

// =========================================================================
// 5. GENİŞLETİLMİŞ MARKET KATEGORİLERİ (12 Kategorinin Tamamı + Tedarikçi)
// =========================================================================
export type ExtendedMarketCategory =
  | 'Gıda'
  | 'İçecek'
  | 'Atıştırmalık'
  | 'Temizlik'
  | 'Kişisel bakım'
  | 'Elektronik'
  | 'Ev ürünleri'
  | 'Giyim'
  | 'Oyuncak'
  | 'Evcil hayvan ürünleri'
  | 'Hırdavat'
  | 'Kırtasiye'
  | 'Teknoloji'
  | 'Moda';

export interface ExpandedMarketProduct {
  id: string;
  brand: string;
  name: string;
  category: ExtendedMarketCategory;
  packInfo: string;
  wholesalePrice: number;
  retailPrice: number;
  stock: number;
  barcodeStatus: string;
  rarity: RarityTier;
  image: string;
}

export const WHOLESALE_SUPPLIERS = [
  { id: 'sup-std', name: 'Ulusal Dağıtım A.Ş.', discountPct: 0, qualityNote: 'Standart stok, hızlı teslimat' },
  { id: 'sup-bulk', name: 'Marmara Mega Toptan', discountPct: 8, qualityNote: '-%8 toptan indirim, yüksek hacim' },
  { id: 'sup-vip', name: 'Global Direkt İthalat', discountPct: 14, qualityNote: '-%14 maliyet avantajı, seçkin marka' },
] as const;

export const EXPANDED_MARKET_PRODUCTS: ExpandedMarketProduct[] = [
  // Temizlik
  { id: 'mx-cl-1', brand: 'Domestos', name: 'Çamaşır Suyu Koli', category: 'Temizlik', packInfo: '12 × 750 ml', wholesalePrice: 480, retailPrice: 710, stock: 120, barcodeStatus: 'Doğrulanmadı (Demo)', rarity: 'standart', image: REAL_WORLD_MEDIA.groceryWholesale },
  { id: 'mx-cl-2', brand: 'Fairy', name: 'Bulaşık Deterjanı Koli', category: 'Temizlik', packInfo: '10 × 650 ml', wholesalePrice: 690, retailPrice: 990, stock: 95, barcodeStatus: 'Doğrulanmadı (Demo)', rarity: 'yaygin', image: REAL_WORLD_MEDIA.groceryWholesale },
  { id: 'mx-cl-3', brand: 'Omo', name: 'Sıvı Çamaşır Deterjanı', category: 'Temizlik', packInfo: '6 × 1.69 L', wholesalePrice: 920, retailPrice: 1340, stock: 75, barcodeStatus: 'Doğrulanmadı (Demo)', rarity: 'yaygin', image: REAL_WORLD_MEDIA.groceryWholesale },
  // Kişisel bakım
  { id: 'mx-pb-1', brand: 'Nivea', name: 'Nemlendirici Bakım Kremi Seti', category: 'Kişisel bakım', packInfo: '12 Adet', wholesalePrice: 1120, retailPrice: 1620, stock: 80, barcodeStatus: 'Doğrulanmadı (Demo)', rarity: 'yaygin', image: REAL_WORLD_MEDIA.groceryWholesale },
  { id: 'mx-pb-2', brand: 'Dove', name: 'Duş Jeli & Sabun Karma Koli', category: 'Kişisel bakım', packInfo: '16 Paket', wholesalePrice: 1280, retailPrice: 1850, stock: 68, barcodeStatus: 'Doğrulanmadı (Demo)', rarity: 'yaygin', image: REAL_WORLD_MEDIA.groceryWholesale },
  { id: 'mx-pb-3', brand: 'Gillette', name: 'Mach3 Yedek Bıçak Seti', category: 'Kişisel bakım', packInfo: '10 Kutu', wholesalePrice: 2450, retailPrice: 3420, stock: 45, barcodeStatus: 'Doğrulanmadı (Demo)', rarity: 'nadir', image: REAL_WORLD_MEDIA.groceryWholesale },
  { id: 'mx-pb-4', brand: 'Colgate', name: 'Diş Macunu & Fırça Paketi', category: 'Kişisel bakım', packInfo: '24 Set', wholesalePrice: 1420, retailPrice: 2050, stock: 110, barcodeStatus: 'Doğrulanmadı (Demo)', rarity: 'standart', image: REAL_WORLD_MEDIA.groceryWholesale },
  // Ev ürünleri
  { id: 'mx-hm-1', brand: 'Karaca', name: 'Porselen Yemek Takımı', category: 'Ev ürünleri', packInfo: '24 Parça · 2 Kutu', wholesalePrice: 4800, retailPrice: 6950, stock: 26, barcodeStatus: 'Doğrulanmadı (Demo)', rarity: 'nadir', image: REAL_WORLD_MEDIA.complex },
  { id: 'mx-hm-2', brand: 'Tefal', name: 'Titanyum Tava Seti', category: 'Ev ürünleri', packInfo: '3lü Set × 4 Koli', wholesalePrice: 6200, retailPrice: 8700, stock: 20, barcodeStatus: 'Doğrulanmadı (Demo)', rarity: 'yaygin', image: REAL_WORLD_MEDIA.complex },
  { id: 'mx-hm-3', brand: 'Paşabahçe', name: 'Borosilikat Çay & Bardak Seti', category: 'Ev ürünleri', packInfo: '12 Kutu', wholesalePrice: 1850, retailPrice: 2680, stock: 64, barcodeStatus: 'Doğrulanmadı (Demo)', rarity: 'standart', image: REAL_WORLD_MEDIA.complex },
  // Giyim
  { id: 'mx-clt-1', brand: 'H&M', name: 'Temel Pamuklu Tişört Lotu', category: 'Giyim', packInfo: '24 Adet Karma', wholesalePrice: 6800, retailPrice: 9800, stock: 42, barcodeStatus: 'Doğrulanmadı (Demo)', rarity: 'standart', image: ESNAF_ASSETS.businessComplex },
  { id: 'mx-clt-2', brand: 'Mavi', name: 'Denim Pantolon Sezon Paketi', category: 'Giyim', packInfo: '12 Adet', wholesalePrice: 11400, retailPrice: 16200, stock: 28, barcodeStatus: 'Doğrulanmadı (Demo)', rarity: 'yaygin', image: ESNAF_ASSETS.businessComplex },
  // Oyuncak
  { id: 'mx-toy-1', brand: 'LEGO', name: 'City & Technic Karma Koli', category: 'Oyuncak', packInfo: '6 Büyük Set', wholesalePrice: 9800, retailPrice: 13800, stock: 18, barcodeStatus: 'Doğrulanmadı (Demo)', rarity: 'nadir', image: REAL_WORLD_MEDIA.electronicsStore },
  { id: 'mx-toy-2', brand: 'Hot Wheels', name: 'Koleksiyon Araç 5li Paketleri', category: 'Oyuncak', packInfo: '12 Set', wholesalePrice: 3600, retailPrice: 5400, stock: 50, barcodeStatus: 'Doğrulanmadı (Demo)', rarity: 'yaygin', image: REAL_WORLD_MEDIA.electronicsStore },
  { id: 'mx-toy-3', brand: 'Fisher-Price', name: 'Eğitici Okul Öncesi Oyuncak Seti', category: 'Oyuncak', packInfo: '8 Kutu', wholesalePrice: 4400, retailPrice: 6300, stock: 30, barcodeStatus: 'Doğrulanmadı (Demo)', rarity: 'standart', image: REAL_WORLD_MEDIA.electronicsStore },
  // Evcil hayvan ürünleri
  { id: 'mx-pt-1', brand: 'Royal Canin', name: 'Kedi & Köpek Mama Paleti', category: 'Evcil hayvan ürünleri', packInfo: '8 Çuval', wholesalePrice: 12800, retailPrice: 17900, stock: 24, barcodeStatus: 'Doğrulanmadı (Demo)', rarity: 'yaygin', image: REAL_WORLD_MEDIA.groceryWholesale },
  { id: 'mx-pt-2', brand: 'Whiskas', name: 'Yaş Kedi Maması Koli', category: 'Evcil hayvan ürünleri', packInfo: '48 Poşet', wholesalePrice: 1420, retailPrice: 2150, stock: 85, barcodeStatus: 'Doğrulanmadı (Demo)', rarity: 'standart', image: REAL_WORLD_MEDIA.groceryWholesale },
  { id: 'mx-pt-3', brand: 'Pedigree', name: 'Ödül Çubuğu & Kuru Mama', category: 'Evcil hayvan ürünleri', packInfo: '18 Paket', wholesalePrice: 2650, retailPrice: 3800, stock: 52, barcodeStatus: 'Doğrulanmadı (Demo)', rarity: 'standart', image: REAL_WORLD_MEDIA.groceryWholesale },
  // Hırdavat
  { id: 'mx-hw-1', brand: 'Bosch', name: 'Akülü Vidalama & Uç Seti', category: 'Hırdavat', packInfo: '4 Kutu', wholesalePrice: 14500, retailPrice: 19800, stock: 16, barcodeStatus: 'Doğrulanmadı (Demo)', rarity: 'nadir', image: REAL_WORLD_MEDIA.cncFactory },
  { id: 'mx-hw-2', brand: 'Stanley', name: 'El Aletleri & Takım Çantası', category: 'Hırdavat', packInfo: '6 Set', wholesalePrice: 8200, retailPrice: 11800, stock: 24, barcodeStatus: 'Doğrulanmadı (Demo)', rarity: 'yaygin', image: REAL_WORLD_MEDIA.cncFactory },
  // Kırtasiye
  { id: 'mx-st-1', brand: 'Faber-Castell', name: 'Ofis & Okul Boya Kalem Seti', category: 'Kırtasiye', packInfo: '24 Paket', wholesalePrice: 2800, retailPrice: 4150, stock: 74, barcodeStatus: 'Doğrulanmadı (Demo)', rarity: 'standart', image: REAL_WORLD_MEDIA.groceryWholesale },
  { id: 'mx-st-2', brand: 'BIC', name: 'Tükenmez Kalem Toptan Kutu', category: 'Kırtasiye', packInfo: '300 Adet', wholesalePrice: 1650, retailPrice: 2600, stock: 120, barcodeStatus: 'Doğrulanmadı (Demo)', rarity: 'standart', image: REAL_WORLD_MEDIA.groceryWholesale },
  // Teknoloji
  { id: 'mx-tk-1', brand: 'JBL', name: 'Taşınabilir Bluetooth Hoparlör', category: 'Teknoloji', packInfo: '4 Adet', wholesalePrice: 15600, retailPrice: 21400, stock: 22, barcodeStatus: 'Doğrulanmadı (Demo)', rarity: 'nadir', image: REAL_WORLD_MEDIA.electronicsStore },
  { id: 'mx-tk-2', brand: 'Logitech', name: 'MX Master Ofis Ekipman Paketi', category: 'Teknoloji', packInfo: '6 Adet', wholesalePrice: 19800, retailPrice: 26800, stock: 15, barcodeStatus: 'Doğrulanmadı (Demo)', rarity: 'cok_nadir', image: REAL_WORLD_MEDIA.electronicsStore },
  { id: 'mx-tk-3', brand: 'Garmin', name: 'Fenix Akıllı Spor Saati', category: 'Teknoloji', packInfo: '2 Adet', wholesalePrice: 36500, retailPrice: 48200, stock: 8, barcodeStatus: 'Doğrulanmadı (Demo)', rarity: 'epik', image: REAL_WORLD_MEDIA.electronicsStore },
];

// =========================================================================
// 6. FABRİKALAR (9 Sektör) & DİĞER İŞLETME KATEGORİLERİ (16 İşletme Türü)
// =========================================================================
export const EXPANDED_BUSINESS_CATALOG: BusinessBlueprint[] = [
  // 9 Fabrika Türü
  { id: 'fac-gida', name: 'Gıda İşleme Fabrikası', category: 'Fabrika', cost: 780000, baseCapacity: 240, staffNeed: 10, dailyExpense: 22000, dailyIncome: 112000, prodDurationSec: 28, prodReward: 56000, unlockLevel: 2, desc: 'Unlu mamul, makarna ve paketli gıda üretim hattı.', image: REAL_WORLD_MEDIA.cncFactory },
  { id: 'fac-icecek', name: 'İçecek Dolum Fabrikası', category: 'Fabrika', cost: 860000, baseCapacity: 320, staffNeed: 12, dailyExpense: 25000, dailyIncome: 128000, prodDurationSec: 30, prodReward: 64000, unlockLevel: 2, desc: 'Gazlı, meyve suyu ve enerji içeceği seri dolum tesisi.', image: REAL_WORLD_MEDIA.cncFactory },
  { id: 'fac-mobilya', name: 'Mobilya & Ağaç İşleri Fabrikası', category: 'Fabrika', cost: 980000, baseCapacity: 140, staffNeed: 14, dailyExpense: 29000, dailyIncome: 142000, prodDurationSec: 34, prodReward: 74000, unlockLevel: 3, desc: 'CNC kesimli ev ve ofis mobilya üretim tesisi.', image: REAL_WORLD_MEDIA.cncFactory },
  { id: 'fac-tekstil', name: 'Tekstil & Konfeksiyon Fabrikası', category: 'Fabrika', cost: 1150000, baseCapacity: 400, staffNeed: 22, dailyExpense: 34000, dailyIncome: 168000, prodDurationSec: 32, prodReward: 84000, unlockLevel: 3, desc: 'İhracat odaklı hazır giyim ve kumaş dokuma tesisi.', image: REAL_WORLD_MEDIA.cncFactory },
  { id: 'fac-elektronik', name: 'Elektronik Montaj Fabrikası', category: 'Fabrika', cost: 1850000, baseCapacity: 190, staffNeed: 18, dailyExpense: 52000, dailyIncome: 245000, prodDurationSec: 38, prodReward: 132000, unlockLevel: 4, desc: 'Kart dizgi, tüketici elektroniği ve test laboratuvarı.', image: REAL_WORLD_MEDIA.electronicsStore },
  { id: 'fac-otomotiv', name: 'Otomotiv Yan Sanayi & Üretim', category: 'Fabrika', cost: 2900000, baseCapacity: 110, staffNeed: 28, dailyExpense: 78000, dailyIncome: 380000, prodDurationSec: 45, prodReward: 215000, unlockLevel: 5, desc: 'Yüksek hassasiyetli şasi, parça ve robotik montaj bandı.', image: REAL_WORLD_MEDIA.heavyMachinery },
  { id: 'fac-plastik', name: 'Plastik Enjeksiyon Fabrikası', category: 'Fabrika', cost: 690000, baseCapacity: 280, staffNeed: 9, dailyExpense: 18500, dailyIncome: 96000, prodDurationSec: 26, prodReward: 48000, unlockLevel: 2, desc: 'Endüstriyel kalıp ve geri dönüştürülebilir polimer üretimi.', image: REAL_WORLD_MEDIA.cncFactory },
  { id: 'fac-ambalaj', name: 'Karton & Ambalaj Fabrikası', category: 'Fabrika', cost: 620000, baseCapacity: 360, staffNeed: 8, dailyExpense: 16500, dailyIncome: 88000, prodDurationSec: 24, prodReward: 42000, unlockLevel: 1, desc: 'E-ticaret kutusu, oluklu mukavva ve lojistik ambalajı.', image: REAL_WORLD_MEDIA.cncFactory },
  { id: 'fac-insaat', name: 'İnşaat Malzemeleri Fabrikası', category: 'Fabrika', cost: 1480000, baseCapacity: 260, staffNeed: 16, dailyExpense: 42000, dailyIncome: 205000, prodDurationSec: 36, prodReward: 108000, unlockLevel: 4, desc: 'Hazır yapı elemanı, yalıtım ve seramik üretimi.', image: REAL_WORLD_MEDIA.heavyMachinery },

  // Diğer İşletme Kategorileri (16 Gelir Kaynağı)
  { id: 'biz-kafe', name: '3. Nesil Kahve & Pastane', category: 'Restoran', cost: 145000, baseCapacity: 55, staffNeed: 4, dailyExpense: 5200, dailyIncome: 26500, prodDurationSec: 16, prodReward: 11200, unlockLevel: 1, desc: 'Nitelikli kahve ve tatlı servisiyle yüksek günlük trafik.', image: ESNAF_ASSETS.businessComplex },
  { id: 'biz-otel', name: 'Şehir Butik Oteli', category: 'Mağaza', cost: 1250000, baseCapacity: 48, staffNeed: 14, dailyExpense: 32000, dailyIncome: 165000, prodDurationSec: 34, prodReward: 82000, unlockLevel: 3, desc: 'Konaklama, spa ve toplantı salonu gelirli otel.', image: REAL_WORLD_MEDIA.villa },
  { id: 'biz-akaryakit', name: 'Akaryakıt & Şarj İstasyonu', category: 'Galeri', cost: 940000, baseCapacity: 150, staffNeed: 8, dailyExpense: 24000, dailyIncome: 128000, prodDurationSec: 28, prodReward: 62000, unlockLevel: 2, desc: 'Yakıt, hızlı elektrik şarj ve 24 saat market cirolu istasyon.', image: ESNAF_ASSETS.heroBanner },
  { id: 'biz-rentacar', name: 'Araç Kiralama (Rent A Car)', category: 'Galeri', cost: 420000, baseCapacity: 28, staffNeed: 4, dailyExpense: 12000, dailyIncome: 62000, prodDurationSec: 22, prodReward: 29000, unlockLevel: 2, desc: 'Günlük ve kurumsal filo kiralama merkezi.', image: ESNAF_ASSETS.luxuryCar },
  { id: 'biz-otoservis', name: 'Özel Oto Servis & Ekspertiz', category: 'Sanayi', cost: 310000, baseCapacity: 40, staffNeed: 5, dailyExpense: 9200, dailyIncome: 46000, prodDurationSec: 20, prodReward: 21500, unlockLevel: 1, desc: 'Periyodik bakım, lastik ve kaporta onarım merkezi.', image: ESNAF_ASSETS.classicCar },
  { id: 'biz-emlakofis', name: 'Kurumsal Emlak Ofisi', category: 'Mağaza', cost: 280000, baseCapacity: 35, staffNeed: 4, dailyExpense: 7800, dailyIncome: 44000, prodDurationSec: 20, prodReward: 21000, unlockLevel: 1, desc: 'Alım-satım ve kiralama aracılık komisyon geliri.', image: ESNAF_ASSETS.businessComplex },
  { id: 'biz-insaat-sirket', name: 'Müteahhitlik & İnşaat Şirketi', category: 'Sanayi', cost: 1650000, baseCapacity: 12, staffNeed: 20, dailyExpense: 48000, dailyIncome: 240000, prodDurationSec: 40, prodReward: 128000, unlockLevel: 4, desc: 'Konut ve ticari plaza geliştirme projeleri.', image: REAL_WORLD_MEDIA.heavyMachinery },
  { id: 'biz-nakliye', name: 'Ulusal Nakliye & Tır Filosu', category: 'Depo', cost: 680000, baseCapacity: 80, staffNeed: 9, dailyExpense: 19000, dailyIncome: 98000, prodDurationSec: 26, prodReward: 47000, unlockLevel: 2, desc: '81 il arası konteyner ve parsiyel yük taşımacılığı.', image: REAL_WORLD_MEDIA.heavyMachinery },
  { id: 'biz-avm', name: 'Bölgesel Alışveriş Merkezi', category: 'Mağaza', cost: 4200000, baseCapacity: 600, staffNeed: 36, dailyExpense: 112000, dailyIncome: 520000, prodDurationSec: 48, prodReward: 295000, unlockLevel: 6, desc: 'Kiracı mağazalar ve eğlence katıyla dev kira getirisi.', image: ESNAF_ASSETS.businessComplex },
  { id: 'biz-spor', name: 'Premium Spor & Wellness Salonu', category: 'Mağaza', cost: 360000, baseCapacity: 180, staffNeed: 6, dailyExpense: 10500, dailyIncome: 54000, prodDurationSec: 22, prodReward: 24500, unlockLevel: 2, desc: 'Aylık abonelik ve kişisel antrenörlük geliri.', image: ESNAF_ASSETS.businessComplex },
  { id: 'biz-eglence', name: 'Eğlence & Bowling Merkezi', category: 'Mağaza', cost: 520000, baseCapacity: 240, staffNeed: 8, dailyExpense: 15500, dailyIncome: 78000, prodDurationSec: 25, prodReward: 36500, unlockLevel: 3, desc: 'Aile ve gençlik odaklı bilet ve kafe gelirli merkez.', image: ESNAF_ASSETS.heroBanner },
  { id: 'biz-tekno', name: 'Teknoloji & Elektronik Mağazası', category: 'Mağaza', cost: 590000, baseCapacity: 85, staffNeed: 7, dailyExpense: 17500, dailyIncome: 89000, prodDurationSec: 24, prodReward: 42000, unlockLevel: 2, desc: 'Telefon, bilgisayar ve aksesuar satış mağazası.', image: REAL_WORLD_MEDIA.electronicsStore },
];
