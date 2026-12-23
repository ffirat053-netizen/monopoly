export type TabooCategory =
  | 'Doğa ve Hayvanlar'
  | 'Okul ve Bilim'
  | 'Yemek ve Mutfak'
  | 'Meslekler ve Şehir'
  | 'Spor ve Oyun'
  | 'Ev ve Aile';

export interface TabooCard {
  id: string;
  word: string;
  category: TabooCategory;
  forbidden: [string, string, string, string, string];
  isCustom?: boolean;
}

export const TABOO_CATEGORIES: TabooCategory[] = [
  'Doğa ve Hayvanlar',
  'Okul ve Bilim',
  'Yemek ve Mutfak',
  'Meslekler ve Şehir',
  'Spor ve Oyun',
  'Ev ve Aile',
];

export const FAMILY_TABOO_CARDS: TabooCard[] = [
  // Doğa ve Hayvanlar
  { id: 't-01', word: 'Kelebek', category: 'Doğa ve Hayvanlar', forbidden: ['Tırtıl', 'Kanat', 'Çiçek', 'Renkli', 'Uçmak'] },
  { id: 't-02', word: 'Kutup Ayısı', category: 'Doğa ve Hayvanlar', forbidden: ['Beyaz', 'Buz', 'Kar', 'Soğuk', 'Hayvan'] },
  { id: 't-03', word: 'Gökkuşağı', category: 'Doğa ve Hayvanlar', forbidden: ['Yağmur', 'Güneş', 'Renk', 'Gökyüzü', 'Yedi'] },
  { id: 't-04', word: 'Zürafa', category: 'Doğa ve Hayvanlar', forbidden: ['Boyun', 'Uzun', 'Afrika', 'Ağaç', 'Sarı'] },
  { id: 't-05', word: 'Deniz Feneri', category: 'Doğa ve Hayvanlar', forbidden: ['Gemi', 'Işık', 'Kıyı', 'Kule', 'Deniz'] },
  { id: 't-06', word: 'Yunus', category: 'Doğa ve Hayvanlar', forbidden: ['Deniz', 'Balık', 'Yüzmek', 'Zeki', 'Gösteri'] },
  { id: 't-07', word: 'Papatya', category: 'Doğa ve Hayvanlar', forbidden: ['Çiçek', 'Beyaz', 'Sarı', 'Yaprak', 'Bahar'] },
  { id: 't-08', word: 'Sincap', category: 'Doğa ve Hayvanlar', forbidden: ['Fındık', 'Kuyruk', 'Ağaç', 'Orman', 'Küçük'] },
  { id: 't-09', word: 'Şelale', category: 'Doğa ve Hayvanlar', forbidden: ['Su', 'Nehir', 'Yüksek', 'Dökülmek', 'Doğa'] },
  { id: 't-10', word: 'Kaplumbağa', category: 'Doğa ve Hayvanlar', forbidden: ['Kabuk', 'Yavaş', 'Tavşan', 'Yeşil', 'Yürümek'] },
  // Okul ve Bilim
  { id: 't-11', word: 'Teleskop', category: 'Okul ve Bilim', forbidden: ['Yıldız', 'Uzay', 'Bakmak', 'Gezegen', 'Mercek'] },
  { id: 't-12', word: 'Sözlük', category: 'Okul ve Bilim', forbidden: ['Kelime', 'Anlam', 'Kitap', 'Harf', 'Aramak'] },
  { id: 't-13', word: 'Mikroskop', category: 'Okul ve Bilim', forbidden: ['Küçük', 'Laboratuvar', 'Hücre', 'Büyütmek', 'Fen'] },
  { id: 't-14', word: 'Pusula', category: 'Okul ve Bilim', forbidden: ['Kuzey', 'Yön', 'Harita', 'İbre', 'Kamp'] },
  { id: 't-15', word: 'Astronot', category: 'Okul ve Bilim', forbidden: ['Uzay', 'Ay', 'Roket', 'Kıyafet', 'Uçmak'] },
  { id: 't-16', word: 'Kütüphane', category: 'Okul ve Bilim', forbidden: ['Kitap', 'Sessiz', 'Okumak', 'Raf', 'Ödünç'] },
  { id: 't-17', word: 'Harita', category: 'Okul ve Bilim', forbidden: ['Ülke', 'Şehir', 'Atlas', 'Yol', 'Dünya'] },
  { id: 't-18', word: 'Cetvel', category: 'Okul ve Bilim', forbidden: ['Ölçmek', 'Çizgi', 'Santimetre', 'Okul', 'Düz'] },
  { id: 't-19', word: 'Deney', category: 'Okul ve Bilim', forbidden: ['Bilim', 'Laboratuvar', 'Tüp', 'Sonuç', 'Araştırma'] },
  { id: 't-20', word: 'Mıknatıs', category: 'Okul ve Bilim', forbidden: ['Demir', 'Çekmek', 'Kutup', 'Metal', 'Yapışmak'] },
  // Yemek ve Mutfak
  { id: 't-21', word: 'Mantı', category: 'Yemek ve Mutfak', forbidden: ['Hamur', 'Yoğurt', 'Kayseri', 'Kaşık', 'Sarımsak'] },
  { id: 't-22', word: 'Simit', category: 'Yemek ve Mutfak', forbidden: ['Susam', 'Çay', 'Fırın', 'Kahvaltı', 'Yuvarlak'] },
  { id: 't-23', word: 'Dondurma', category: 'Yemek ve Mutfak', forbidden: ['Soğuk', 'Yaz', 'Külah', 'Tatlı', 'Maraş'] },
  { id: 't-24', word: 'Limonata', category: 'Yemek ve Mutfak', forbidden: ['Sarı', 'Ekşi', 'Şeker', 'Yaz', 'İçecek'] },
  { id: 't-25', word: 'Karpuz', category: 'Yemek ve Mutfak', forbidden: ['Kırmızı', 'Çekirdek', 'Yaz', 'Meyve', 'Yeşil'] },
  { id: 't-26', word: 'Menemen', category: 'Yemek ve Mutfak', forbidden: ['Yumurta', 'Domates', 'Biber', 'Kahvaltı', 'Tava'] },
  { id: 't-27', word: 'Baklava', category: 'Yemek ve Mutfak', forbidden: ['Tatlı', 'Fıstık', 'Şerbet', 'Bayram', 'Yufka'] },
  { id: 't-28', word: 'Tost', category: 'Yemek ve Mutfak', forbidden: ['Ekmek', 'Peynir', 'Makine', 'Sıcak', 'Kahvaltı'] },
  { id: 't-29', word: 'Sütlaç', category: 'Yemek ve Mutfak', forbidden: ['Pirinç', 'Süt', 'Fırın', 'Tatlı', 'Tarçın'] },
  { id: 't-30', word: 'Börek', category: 'Yemek ve Mutfak', forbidden: ['Yufka', 'Peynir', 'Fırın', 'Su', 'Ispanak'] },
  // Meslekler ve Şehir
  { id: 't-31', word: 'Fırıncı', category: 'Meslekler ve Şehir', forbidden: ['Ekmek', 'Hamur', 'Un', 'Sıcak', 'Poğaça'] },
  { id: 't-32', word: 'Mimar', category: 'Meslekler ve Şehir', forbidden: ['Bina', 'Çizmek', 'Proje', 'Ev', 'Tasarım'] },
  { id: 't-33', word: 'İtfaiyeci', category: 'Meslekler ve Şehir', forbidden: ['Yangın', 'Su', 'Hortum', 'Kırmızı', 'Kurtarmak'] },
  { id: 't-34', word: 'Pilot', category: 'Meslekler ve Şehir', forbidden: ['Uçak', 'Gökyüzü', 'Uçmak', 'Havalimanı', 'Kokpit'] },
  { id: 't-35', word: 'Veteriner', category: 'Meslekler ve Şehir', forbidden: ['Hayvan', 'Doktor', 'Kedi', 'Köpek', 'Klinik'] },
  { id: 't-36', word: 'Vapur', category: 'Meslekler ve Şehir', forbidden: ['Deniz', 'İstanbul', 'İskele', 'Martı', 'Çay'] },
  { id: 't-37', word: 'Tramvay', category: 'Meslekler ve Şehir', forbidden: ['Ray', 'Şehir', 'İstiklal', 'Ulaşım', 'Elektrik'] },
  { id: 't-38', word: 'Pastane', category: 'Meslekler ve Şehir', forbidden: ['Pasta', 'Tatlı', 'Kurabiye', 'Doğum günü', 'Dükkân'] },
  { id: 't-39', word: 'Çiçekçi', category: 'Meslekler ve Şehir', forbidden: ['Gül', 'Buket', 'Saksı', 'Bahçe', 'Satmak'] },
  { id: 't-40', word: 'Kaptan', category: 'Meslekler ve Şehir', forbidden: ['Gemi', 'Deniz', 'Dümen', 'Liman', 'Takım'] },
  // Spor ve Oyun
  { id: 't-41', word: 'Satranç', category: 'Spor ve Oyun', forbidden: ['Şah', 'Vezir', 'Taş', 'Mat', 'Tahta'] },
  { id: 't-42', word: 'Bowling', category: 'Spor ve Oyun', forbidden: ['Lobut', 'Top', 'Strike', 'Salon', 'Atmak'] },
  { id: 't-43', word: 'Voleybol', category: 'Spor ve Oyun', forbidden: ['File', 'Top', 'Altı', 'Smaç', 'El'] },
  { id: 't-44', word: 'Bisiklet', category: 'Spor ve Oyun', forbidden: ['Tekerlek', 'Pedal', 'Kask', 'Sürmek', 'Zincir'] },
  { id: 't-45', word: 'Uçurtma', category: 'Spor ve Oyun', forbidden: ['Rüzgâr', 'İp', 'Gökyüzü', 'Kuyruk', 'Uçurmak'] },
  { id: 't-46', word: 'Kaykay', category: 'Spor ve Oyun', forbidden: ['Tekerlek', 'Tahta', 'Park', 'Denge', 'Sürmek'] },
  { id: 't-47', word: 'Basketbol', category: 'Spor ve Oyun', forbidden: ['Pota', 'Top', 'Sayı', 'Turnike', 'Saha'] },
  { id: 't-48', word: 'Saklambaç', category: 'Spor ve Oyun', forbidden: ['Ebe', 'Saymak', 'Bulmak', 'Oyun', 'Gizlenmek'] },
  { id: 't-49', word: 'Masa Tenisi', category: 'Spor ve Oyun', forbidden: ['Raket', 'Pinpon', 'File', 'Küçük', 'Top'] },
  { id: 't-50', word: 'Bilardo', category: 'Spor ve Oyun', forbidden: ['Istaka', 'Top', 'Delik', 'Masa', 'Yeşil'] },
  // Ev ve Aile
  { id: 't-51', word: 'Piknik', category: 'Ev ve Aile', forbidden: ['Park', 'Sepet', 'Örtü', 'Çimen', 'Aile'] },
  { id: 't-52', word: 'Battaniye', category: 'Ev ve Aile', forbidden: ['Yatak', 'Soğuk', 'Sıcak', 'Örtmek', 'Kış'] },
  { id: 't-53', word: 'Çaydanlık', category: 'Ev ve Aile', forbidden: ['Su', 'Çay', 'Demlik', 'Ocak', 'Kaynamak'] },
  { id: 't-54', word: 'Albüm', category: 'Ev ve Aile', forbidden: ['Fotoğraf', 'Anı', 'Resim', 'Sayfa', 'Müzik'] },
  { id: 't-55', word: 'Saksı', category: 'Ev ve Aile', forbidden: ['Çiçek', 'Toprak', 'Balkon', 'Bitki', 'Su'] },
  { id: 't-56', word: 'Şemsiye', category: 'Ev ve Aile', forbidden: ['Yağmur', 'Islanmak', 'Açmak', 'Güneş', 'Tutup'] },
  { id: 't-57', word: 'Hamak', category: 'Ev ve Aile', forbidden: ['Ağaç', 'Sallanmak', 'Uyumak', 'Bahçe', 'Tatil'] },
  { id: 't-58', word: 'Fener', category: 'Ev ve Aile', forbidden: ['Işık', 'Pil', 'Karanlık', 'Kamp', 'El'] },
  { id: 't-59', word: 'Kahvaltı', category: 'Ev ve Aile', forbidden: ['Sabah', 'Peynir', 'Zeytin', 'Çay', 'Ekmek'] },
  { id: 't-60', word: 'Çadır', category: 'Ev ve Aile', forbidden: ['Kamp', 'Doğa', 'Uyumak', 'Orman', 'Kurmak'] },
];

export function shuffleTabooDeck(cards: TabooCard[]): TabooCard[] {
  const arr = cards.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
