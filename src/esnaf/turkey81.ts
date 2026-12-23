export type TurkeyRegion =
  | 'Akdeniz'
  | 'Doğu Anadolu'
  | 'Ege'
  | 'Güneydoğu Anadolu'
  | 'İç Anadolu'
  | 'Karadeniz'
  | 'Marmara';

export type ProvinceZoneType = 'Market' | 'Fabrika' | 'Galeri' | 'Depo' | 'Gayrimenkul';

export interface TurkeyProvince {
  plate: number; // 1..81
  id: string;
  name: string;
  region: TurkeyRegion;
  lat: number;
  lng: number;
  populationK: number; // bin cinsinden yaklaşık nüfus
  rentIdx: number; // 0.55 - 1.85
  demandIdx: number; // 0.70 - 1.55
  competitionIdx: number; // 0.45 - 1.50
  logisticsIdx: number; // 0.65 - 1.50
  hasPort: boolean;
  hasRail: boolean;
  hasAirport: boolean;
  zones: ProvinceZoneType[];
  districts: string[];
  focusSector: string;
}

type RawProvinceRow = [
  number, // plate
  string, // name
  TurkeyRegion,
  number, // lat
  number, // lng
  number, // popK
  number, // flags bitmask: 1=port, 2=rail, 4=airport
  string, // focusSector
  string[] // real districts
];

const RAW_PROVINCES: RawProvinceRow[] = [
  [1, 'Adana', 'Akdeniz', 37.0, 35.3213, 2270, 6, 'Tarım, Tekstil & Kimya', ['Seyhan', 'Çukurova', 'Yüreğir', 'Sarıçam', 'Ceyhan', 'Kozan', 'İmamoğlu', 'Karataş', 'Pozantı']],
  [2, 'Adıyaman', 'Güneydoğu Anadolu', 37.7648, 38.2786, 604, 4, 'Enerji, Tarım & Tekstil', ['Merkez', 'Kahta', 'Besni', 'Gölbaşı', 'Gerger', 'Sincik', 'Çelikhan', 'Tut']],
  [3, 'Afyonkarahisar', 'Ege', 38.7507, 30.5567, 751, 6, 'Termal, Mermer & Gıda', ['Merkez', 'Sandıklı', 'Dinar', 'Bolvadin', 'Emirdağ', 'Şuhut', 'Çay', 'İscehisar']],
  [4, 'Ağrı', 'Doğu Anadolu', 39.7191, 43.0503, 511, 4, 'Hayvancılık & Sınır Ticareti', ['Merkez', 'Doğubayazıt', 'Patnos', 'Diyadin', 'Eleşkirt', 'Tutak', 'Taşlıçay', 'Hamur']],
  [5, 'Amasya', 'Karadeniz', 40.6499, 35.8353, 339, 6, 'Tarım, Gıda & Turizm', ['Merkez', 'Merzifon', 'Suluova', 'Taşova', 'Gümüşhacıköy', 'Göynücek', 'Hamamözü']],
  [6, 'Ankara', 'İç Anadolu', 39.9334, 32.8597, 5803, 6, 'Savunma, Sanayi & Finans', ['Çankaya', 'Keçiören', 'Yenimahalle', 'Mamak', 'Etimesgut', 'Sincan', 'Altındağ', 'Gölbaşı', 'Polatlı', 'Pursaklar', 'OSTİM']],
  [7, 'Antalya', 'Akdeniz', 36.8969, 30.7133, 2696, 5, 'Turizm, Sera & Perakende', ['Muratpaşa', 'Kepez', 'Konyaaltı', 'Alanya', 'Manavgat', 'Serik', 'Kemer', 'Kumluca', 'Kaş', 'Finike']],
  [8, 'Artvin', 'Karadeniz', 41.1828, 41.8183, 172, 1, 'Çay, Orman & Sınır Kapısı', ['Merkez', 'Hopa', 'Arhavi', 'Borçka', 'Yusufeli', 'Şavşat', 'Ardanuç', 'Kemalpaşa']],
  [9, 'Aydın', 'Ege', 37.856, 27.8416, 1161, 7, 'Turizm, İncir & Zeytinyağı', ['Efeler', 'Nazilli', 'Kuşadası', 'Söke', 'Didim', 'Çine', 'Germencik', 'İncirliova', 'Bozdoğan']],
  [10, 'Balıkesir', 'Marmara', 39.6484, 27.8826, 1273, 7, 'Gıda, Liman & Turizm', ['Altıeylül', 'Karesi', 'Bandırma', 'Edremit', 'Ayvalık', 'Burhaniye', 'Gönen', 'Susurluk', 'Erdek']],
  [11, 'Bilecik', 'Marmara', 40.1501, 29.9792, 228, 2, 'Seramik, Mermer & Lojistik', ['Merkez', 'Bozüyük', 'Osmaneli', 'Söğüt', 'Gölpazarı', 'Pazaryeri', 'İnhisar']],
  [12, 'Bingöl', 'Doğu Anadolu', 38.8855, 40.4983, 285, 6, 'Hayvancılık & Arıcılık', ['Merkez', 'Genç', 'Solhan', 'Karlıova', 'Adaklı', 'Kiğı', 'Yayladere']],
  [13, 'Bitlis', 'Doğu Anadolu', 38.4006, 42.1095, 359, 2, 'Tarım & Turizm', ['Merkez', 'Tatvan', 'Ahlat', 'Güroymak', 'Adilcevaz', 'Hizan', 'Mutki']],
  [14, 'Bolu', 'Karadeniz', 40.7392, 31.6089, 324, 0, 'Gıda, Orman & Otoyol Lojistik', ['Merkez', 'Gerede', 'Mengen', 'Mudurnu', 'Göynük', 'Yeniçağa', 'Dörtdivan']],
  [15, 'Burdur', 'Akdeniz', 37.7205, 30.2908, 277, 2, 'Süt, Mermer & Tarım', ['Merkez', 'Bucak', 'Gölhisar', 'Yeşilova', 'Tefenni', 'Ağlasun', 'Çavdır']],
  [16, 'Bursa', 'Marmara', 40.1885, 29.061, 3214, 5, 'Otomotiv, Tekstil & Makine', ['Osmangazi', 'Nilüfer', 'Yıldırım', 'İnegöl', 'Gemlik', 'Mudanya', 'Gürsu', 'Kestel', 'Mustafakemalpaşa']],
  [17, 'Çanakkale', 'Marmara', 40.1553, 26.4142, 570, 5, 'Denizcilik, Gıda & Turizm', ['Merkez', 'Biga', 'Çan', 'Gelibolu', 'Ayvacık', 'Ezine', 'Lapseki', 'Bozcaada', 'Gökçeada']],
  [18, 'Çankırı', 'İç Anadolu', 40.6013, 33.6134, 205, 2, 'Tuz, Otomotiv Parça & Tarım', ['Merkez', 'Çerkeş', 'Ilgaz', 'Şabanözü', 'Kurşunlu', 'Orta', 'Eldivan']],
  [19, 'Çorum', 'Karadeniz', 40.5506, 34.9556, 528, 0, 'Makine, Gıda & Tuğla', ['Merkez', 'Sungurlu', 'Osmancık', 'İskilip', 'Alaca', 'Kargı', 'Mecitözü']],
  [20, 'Denizli', 'Ege', 37.7765, 29.0864, 1059, 6, 'Tekstil, Kablo & Mermer', ['Pamukkale', 'Merkezefendi', 'Çivril', 'Acıpayam', 'Tavas', 'Sarayköy', 'Honaz', 'Buldan']],
  [21, 'Diyarbakır', 'Güneydoğu Anadolu', 37.9144, 40.2306, 1818, 6, 'Tarım, Ticaret & Turizm', ['Kayapınar', 'Bağlar', 'Yenişehir', 'Sur', 'Ergani', 'Bismil', 'Silvan', 'Çınar', 'Dicle']],
  [22, 'Edirne', 'Marmara', 41.6818, 26.5623, 419, 2, 'Sınır Ticareti & Tarım', ['Merkez', 'Keşan', 'Uzunköprü', 'İpsala', 'Havsa', 'Meriç', 'Enez', 'Lalapaşa']],
  [23, 'Elazığ', 'Doğu Anadolu', 38.681, 39.2264, 604, 6, 'Mermer, Enerji & Maden', ['Merkez', 'Kovancılar', 'Karakoçan', 'Palu', 'Maden', 'Baskil', 'Sivrice', 'Keban']],
  [24, 'Erzincan', 'Doğu Anadolu', 39.75, 39.5, 243, 6, 'Tarım, Gıda & Lojistik', ['Merkez', 'Tercan', 'Üzümlü', 'Refahiye', 'Çayırlı', 'İliç', 'Kemaliye']],
  [25, 'Erzurum', 'Doğu Anadolu', 39.9, 41.27, 749, 6, 'Kış Turizmi & Hayvancılık', ['Yakutiye', 'Palandöken', 'Aziziye', 'Oltu', 'Horasan', 'Pasinler', 'İspir', 'Hınıs']],
  [26, 'Eskişehir', 'İç Anadolu', 39.7767, 30.5206, 915, 6, 'Havacılık, Raylı Sistem & Seramik', ['Odunpazarı', 'Tepebaşı', 'Sivrihisar', 'Çifteler', 'Seyitgazi', 'Alpu', 'Mahmudiye']],
  [27, 'Gaziantep', 'Güneydoğu Anadolu', 37.0662, 37.3833, 2164, 6, 'İhracat, Gıda & Tekstil OSB', ['Şahinbey', 'Şehitkamil', 'Nizip', 'İslahiye', 'Nurdağı', 'Oğuzeli', 'Araban', 'Yavuzeli']],
  [28, 'Giresun', 'Karadeniz', 40.9128, 38.3895, 461, 1, 'Fındık, Balıkçılık & Liman', ['Merkez', 'Bulancak', 'Espiye', 'Görele', 'Tirebolu', 'Keşap', 'Şebinkarahisar', 'Dereli']],
  [29, 'Gümüşhane', 'Karadeniz', 40.4386, 39.5086, 148, 0, 'Madencilik & Doğal Gıda', ['Merkez', 'Kelkit', 'Şiran', 'Kürtün', 'Torul', 'Köse']],
  [30, 'Hakkâri', 'Doğu Anadolu', 37.5833, 43.7333, 287, 4, 'Sınır Ticareti & Hayvancılık', ['Merkez', 'Yüksekova', 'Şemdinli', 'Çukurca', 'Derecik']],
  [31, 'Hatay', 'Akdeniz', 36.4018, 36.3498, 1544, 7, 'Demir-Çelik, Liman & Tarım', ['Antakya', 'Defne', 'İskenderun', 'Dörtyol', 'Arsuz', 'Samandağ', 'Kırıkhan', 'Reyhanlı', 'Erzin']],
  [32, 'Isparta', 'Akdeniz', 37.7648, 30.5566, 449, 6, 'Gül, Elma & Mobilya', ['Merkez', 'Yalvaç', 'Eğirdir', 'Şarkikaraağaç', 'Senirkent', 'Keçiborlu', 'Uluborlu']],
  [33, 'Mersin', 'Akdeniz', 36.8, 34.6333, 1938, 7, 'Konteyner Limanı & Serbest Bölge', ['Yenişehir', 'Toroslar', 'Akdeniz', 'Mezitli', 'Tarsus', 'Erdemli', 'Silifke', 'Anamur', 'Mut']],
  [34, 'İstanbul', 'Marmara', 41.0082, 28.9784, 15655, 7, 'Finans, Dış Ticaret & Teknoloji', ['Kadıköy', 'Beşiktaş', 'Şişli', 'Üsküdar', 'Ümraniye', 'Ataşehir', 'Bakırköy', 'Başakşehir', 'Beylikdüzü', 'Pendik', 'Kartal', 'Maltepe', 'Sarıyer', 'Fatih', 'Tuzla', 'Esenyurt', 'Zeytinburnu', 'İkitelli OSB']],
  [35, 'İzmir', 'Ege', 38.4237, 27.1428, 4479, 7, 'Liman, Sanayi & İhracat', ['Konak', 'Bornova', 'Karşıyaka', 'Buca', 'Çiğli', 'Bayraklı', 'Gaziemir', 'Aliağa', 'Torbalı', 'Çeşme', 'Urla', 'Menemen', 'Kemalpaşa']],
  [36, 'Kars', 'Doğu Anadolu', 40.6167, 43.1, 278, 6, 'Hayvancılık, Peynir & Doğu Ekspres', ['Merkez', 'Sarıkamış', 'Kağızman', 'Selim', 'Digor', 'Akyaka', 'Arpaçay']],
  [37, 'Kastamonu', 'Karadeniz', 41.3887, 33.7827, 388, 5, 'Orman, Maden & Turizm', ['Merkez', 'Tosya', 'Taşköprü', 'İnebolu', 'Cide', 'Araç', 'Devrekani', 'Abana']],
  [38, 'Kayseri', 'İç Anadolu', 38.7312, 35.4787, 1445, 6, 'Mobilya, Kablo & Çelik OSB', ['Melikgazi', 'Kocasinan', 'Talas', 'Develi', 'Yahyalı', 'Bünyan', 'İncesu', 'Hacılar']],
  [39, 'Kırklareli', 'Marmara', 41.7333, 27.2167, 377, 2, 'Sanayi, Cam & Tarım', ['Merkez', 'Lüleburgaz', 'Babaeski', 'Vize', 'Pınarhisar', 'Demirköy', 'İğneada']],
  [40, 'Kırşehir', 'İç Anadolu', 39.1425, 34.1709, 247, 0, 'Lastik, Gıda & Termal', ['Merkez', 'Kaman', 'Mucur', 'Çiçekdağı', 'Akpınar', 'Boztepe']],
  [41, 'Kocaeli', 'Marmara', 40.8533, 29.8815, 2102, 7, 'Ağır Sanayi, Otomotiv & Liman', ['İzmit', 'Gebze', 'Darıca', 'Çayırova', 'Gölcük', 'Derince', 'Körfez', 'Kartepe', 'Karamürsel', 'Dilovası']],
  [42, 'Konya', 'İç Anadolu', 37.8746, 32.4932, 2320, 6, 'Tarım Makineleri, Gıda & Otomotiv', ['Selçuklu', 'Meram', 'Karatay', 'Ereğli', 'Akşehir', 'Beyşehir', 'Çumra', 'Seydişehir', 'Ilgın']],
  [43, 'Kütahya', 'Ege', 39.4167, 29.9833, 575, 6, 'Porselen, Bor & Seramik', ['Merkez', 'Tavşanlı', 'Simav', 'Gediz', 'Emet', 'Altıntaş', 'Domaniç']],
  [44, 'Malatya', 'Doğu Anadolu', 38.3552, 38.3095, 742, 6, 'Kayısı, Tekstil & Gıda', ['Yeşilyurt', 'Battalgazi', 'Doğanşehir', 'Akçadağ', 'Darende', 'Hekimhan', 'Pütürge']],
  [45, 'Manisa', 'Ege', 38.6191, 27.4289, 1475, 2, 'Beyaz Eşya, Tarım & OSB', ['Yunusemre', 'Şehzadeler', 'Akhisar', 'Turgutlu', 'Salihli', 'Soma', 'Alaşehir', 'Kula', 'Sarıgöl']],
  [46, 'Kahramanmaraş', 'Akdeniz', 37.5858, 36.9371, 1116, 4, 'Tekstil, Çelik & Gıda', ['Onikişubat', 'Dulkadiroğlu', 'Elbistan', 'Afşin', 'Türkoğlu', 'Pazarcık', 'Göksun']],
  [47, 'Mardin', 'Güneydoğu Anadolu', 37.3212, 40.7245, 888, 6, 'Turizm, Un & Sınır Ticareti', ['Artuklu', 'Kızıltepe', 'Nusaybin', 'Midyat', 'Derik', 'Mazıdağı', 'Savur']],
  [48, 'Muğla', 'Ege', 37.2153, 28.3636, 1066, 5, 'Turizm, Yatçılık & Mermer', ['Menteşe', 'Bodrum', 'Fethiye', 'Marmaris', 'Milas', 'Datça', 'Ortaca', 'Dalaman', 'Köyceğiz']],
  [49, 'Muş', 'Doğu Anadolu', 38.7432, 41.5064, 399, 6, 'Tarım & Hayvancılık', ['Merkez', 'Bulanık', 'Malazgirt', 'Varto', 'Hasköy', 'Korkut']],
  [50, 'Nevşehir', 'İç Anadolu', 38.6939, 34.6857, 315, 4, 'Kapadokya Turizmi & Gıda', ['Merkez', 'Ürgüp', 'Avanos', 'Göreme', 'Gülşehir', 'Derinkuyu', 'Hacıbektaş']],
  [51, 'Niğde', 'İç Anadolu', 37.9667, 34.6833, 377, 2, 'Tarım, Alçı & Gıda', ['Merkez', 'Bor', 'Ulukışla', 'Çiftlik', 'Altunhisar', 'Çamardı']],
  [52, 'Ordu', 'Karadeniz', 40.9839, 37.8764, 775, 5, 'Fındık, Gıda & Turizm', ['Altınordu', 'Ünye', 'Fatsa', 'Perşembe', 'Gölköy', 'Kumru', 'Korgan', 'Aybastı']],
  [53, 'Rize', 'Karadeniz', 41.0201, 40.5234, 350, 5, 'Çay Sanayi, Turizm & Liman', ['Merkez', 'Çayeli', 'Ardeşen', 'Pazar', 'Fındıklı', 'İyidere', 'Çamlıhemşin', 'İkizdere', 'Derepazarı', 'Kalkandere']],
  [54, 'Sakarya', 'Marmara', 40.7569, 30.3783, 1098, 3, 'Otomotiv, Tarım & Lojistik', ['Adapazarı', 'Serdivan', 'Erenler', 'Hendek', 'Akyazı', 'Arifiye', 'Sapanca', 'Karasu', 'Geyve']],
  [55, 'Samsun', 'Karadeniz', 41.2867, 36.33, 1377, 7, 'Karadeniz Liman, Lojistik & Tıp', ['Atakum', 'İlkadım', 'Canik', 'Tekkeköy', 'Bafra', 'Çarşamba', 'Terme', 'Vezirköprü', 'Havza', 'Kavak']],
  [56, 'Siirt', 'Güneydoğu Anadolu', 37.9333, 41.95, 347, 6, 'Fıstık, Bakır & Enerji', ['Merkez', 'Kurtalan', 'Pervari', 'Baykan', 'Şirvan', 'Eruh']],
  [57, 'Sinop', 'Karadeniz', 42.0231, 35.1531, 226, 5, 'Balıkçılık, Tekne & Turizm', ['Merkez', 'Boyabat', 'Gerze', 'Ayancık', 'Türkeli', 'Durağan', 'Erfelek']],
  [58, 'Sivas', 'İç Anadolu', 39.7477, 37.0179, 650, 6, 'Raylı Sistem, Demir-Çelik & Tarım', ['Merkez', 'Şarkışla', 'Suşehri', 'Zara', 'Kangal', 'Divriği', 'Gürün', 'Gemerek']],
  [59, 'Tekirdağ', 'Marmara', 40.9833, 27.5167, 1167, 7, 'Sanayi, Liman & Tarım', ['Süleymanpaşa', 'Çorlu', 'Çerkezköy', 'Kapaklı', 'Ergene', 'Malkara', 'Şarköy', 'Saray', 'Hayrabolu']],
  [60, 'Tokat', 'Karadeniz', 40.3167, 36.55, 606, 6, 'Tarım, Tekstil & Gıda', ['Merkez', 'Erbaa', 'Turhal', 'Niksar', 'Zile', 'Reşadiye', 'Almus']],
  [61, 'Trabzon', 'Karadeniz', 41.0027, 39.7168, 824, 5, 'Liman, Transit Ticaret & Emlak', ['Ortahisar', 'Akçaabat', 'Araklı', 'Of', 'Yomra', 'Arsin', 'Vakfıkebir', 'Beşikdüzü', 'Sürmene', 'Maçka']],
  [62, 'Tunceli', 'Doğu Anadolu', 39.1079, 39.5401, 89, 0, 'Doğa Turizmi & Arıcılık', ['Merkez', 'Pertek', 'Çemişgezek', 'Hozat', 'Ovacık', 'Mazgirt', 'Nazımiye']],
  [63, 'Şanlıurfa', 'Güneydoğu Anadolu', 37.1591, 38.7969, 2213, 4, 'GAP Tarım, Pamuk & Turizm', ['Haliliye', 'Eyyübiye', 'Karaköprü', 'Siverek', 'Viranşehir', 'Suruç', 'Akçakale', 'Birecik', 'Ceylanpınar']],
  [64, 'Uşak', 'Ege', 38.6823, 29.4082, 377, 6, 'Tekstil, Deri & Seramik', ['Merkez', 'Banaz', 'Eşme', 'Sivaslı', 'Ulubey', 'Karahallı']],
  [65, 'Van', 'Doğu Anadolu', 38.4891, 43.4089, 1127, 6, 'Sınır Ticareti & Turizm', ['İpekyolu', 'Tuşba', 'Edremit', 'Erciş', 'Özalp', 'Başkale', 'Gevaş', 'Muradiye']],
  [66, 'Yozgat', 'İç Anadolu', 39.8181, 34.8147, 420, 2, 'Tarım & Yüksek Hızlı Tren', ['Merkez', 'Sorgun', 'Akdağmadeni', 'Yerköy', 'Boğazlıyan', 'Sarıkaya', 'Çekerek']],
  [67, 'Zonguldak', 'Karadeniz', 41.4564, 31.7987, 591, 7, 'Kömür, Demir-Çelik & Liman', ['Merkez', 'Karadeniz Ereğli', 'Çaycuma', 'Devrek', 'Kozlu', 'Alaplı', 'Kilimli']],
  [68, 'Aksaray', 'İç Anadolu', 38.3687, 34.037, 438, 0, 'Otomotiv, Tarım & OSB', ['Merkez', 'Ortaköy', 'Eskil', 'Güzelyurt', 'Gülağaç', 'Sultanhanı']],
  [69, 'Bayburt', 'Karadeniz', 40.2552, 40.2249, 86, 0, 'Tarım & Doğaltaş', ['Merkez', 'Aydıntepe', 'Demirözü']],
  [70, 'Karaman', 'İç Anadolu', 37.1759, 33.2287, 263, 2, 'Bisküvi, Gıda & Tarım', ['Merkez', 'Ermenek', 'Sarıveliler', 'Ayrancı', 'Kazımkarabekir']],
  [71, 'Kırıkkale', 'İç Anadolu', 39.8468, 33.5153, 285, 2, 'Rafineri, Savunma & Çelik', ['Merkez', 'Yahşihan', 'Keskin', 'Delice', 'Sulakyurt', 'Bahşılı']],
  [72, 'Batman', 'Güneydoğu Anadolu', 37.8812, 41.1351, 647, 6, 'Petrol, Enerji & Tekstil', ['Merkez', 'Kozluk', 'Beşiri', 'Sason', 'Hasankeyf', 'Gercüş']],
  [73, 'Şırnak', 'Güneydoğu Anadolu', 37.4187, 42.4918, 570, 4, 'Habur Sınır Ticareti & Enerji', ['Merkez', 'Cizre', 'Silopi', 'İdil', 'Uludere', 'Beytüşşebap']],
  [74, 'Bartın', 'Karadeniz', 41.6344, 32.3375, 207, 1, 'Liman, Orman & Turizm', ['Merkez', 'Amasra', 'Ulus', 'Kurucaşile']],
  [75, 'Ardahan', 'Doğu Anadolu', 41.1105, 42.7022, 92, 0, 'Hayvancılık & Sınır Kapısı', ['Merkez', 'Göle', 'Çıldır', 'Hanak', 'Posof', 'Damal']],
  [76, 'Iğdır', 'Doğu Anadolu', 39.9167, 44.0333, 209, 4, 'Üç Ülke Sınır Ticareti & Tarım', ['Merkez', 'Tuzluca', 'Aralık', 'Karakoyunlu']],
  [77, 'Yalova', 'Marmara', 40.65, 29.2667, 304, 1, 'Tersane, Kimya & Termal', ['Merkez', 'Çiftlikköy', 'Çınarcık', 'Altınova', 'Armutlu', 'Termal']],
  [78, 'Karabük', 'Karadeniz', 41.2061, 32.6204, 255, 2, 'Demir-Çelik & Safranbolu Turizmi', ['Merkez', 'Safranbolu', 'Yenice', 'Eskipazar', 'Eflani', 'Ovacık']],
  [79, 'Kilis', 'Güneydoğu Anadolu', 36.7184, 37.1212, 155, 0, 'Sınır Ticareti, Zeytin & Gıda', ['Merkez', 'Musabeyli', 'Elbeyli', 'Polateli']],
  [80, 'Osmaniye', 'Akdeniz', 37.0742, 36.2478, 557, 2, 'Demir-Çelik, Yerfıstığı & Tarım', ['Merkez', 'Kadirli', 'Düziçi', 'Bahçe', 'Toprakkale', 'Sumbas']],
  [81, 'Düzce', 'Karadeniz', 40.8438, 31.1565, 409, 0, 'Otomotiv Yan Sanayi & Ahşap', ['Merkez', 'Akçakoca', 'Kaynaşlı', 'Gümüşova', 'Cumayeri', 'Çilimli', 'Gölyaka']],
];

function slugTr(name: string): string {
  return name
    .toLowerCase()
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/â/g, 'a')
    .replace(/[^a-z0-9]/g, '_');
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export const TURKEY_81_PROVINCES: TurkeyProvince[] = RAW_PROVINCES.map(
  ([plate, name, region, lat, lng, populationK, flags, focusSector, districts]) => {
    const hasPort = (flags & 1) !== 0;
    const hasRail = (flags & 2) !== 0;
    const hasAirport = (flags & 4) !== 0;
    const popFactor = Math.min(1, Math.log10(Math.max(80, populationK)) / Math.log10(16000));
    const infraBonus = (hasPort ? 0.14 : 0) + (hasRail ? 0.08 : 0) + (hasAirport ? 0.1 : 0);

    return {
      plate,
      id: slugTr(name),
      name,
      region,
      lat,
      lng,
      populationK,
      rentIdx: round2(0.58 + popFactor * 0.92 + (plate === 34 ? 0.35 : 0)),
      demandIdx: round2(0.75 + popFactor * 0.65 + (hasPort ? 0.1 : 0)),
      competitionIdx: round2(0.48 + popFactor * 0.85),
      logisticsIdx: round2(0.68 + infraBonus + popFactor * 0.35),
      hasPort,
      hasRail,
      hasAirport,
      zones: ['Market', 'Fabrika', 'Galeri', 'Depo', 'Gayrimenkul'],
      districts,
      focusSector,
    };
  }
);

export const TURKEY_81_COUNT = TURKEY_81_PROVINCES.length;

export function getProvinceByPlate(plate: number): TurkeyProvince {
  return TURKEY_81_PROVINCES.find((p) => p.plate === plate) ?? TURKEY_81_PROVINCES[54]; // 55 Samsun
}

export function getProvinceById(id: string): TurkeyProvince | undefined {
  return TURKEY_81_PROVINCES.find((p) => p.id === id);
}

export function getProvincesSortedAlpha(): TurkeyProvince[] {
  return [...TURKEY_81_PROVINCES].sort((a, b) => a.name.localeCompare(b.name, 'tr'));
}

export function haversineProvinceKm(a: TurkeyProvince, b: TurkeyProvince): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.max(35, Math.round(2 * R * Math.asin(Math.min(1, Math.sqrt(h))) * 1.18)); // ~karayolu düzeltmesi
}

export const BRANCH_TYPE_COSTS: Record<ProvinceZoneType, { baseCost: number; incomePerMin: number; label: string }> = {
  Market: { baseCost: 65000, incomePerMin: 2400, label: 'Market / Süpermarket Şubesi' },
  Fabrika: { baseCost: 180000, incomePerMin: 6800, label: 'Üretim Tesisi / Fabrika' },
  Galeri: { baseCost: 120000, incomePerMin: 4400, label: 'Otomotiv Galerisi' },
  Depo: { baseCost: 85000, incomePerMin: 3100, label: 'Bölgesel Lojistik Deposu' },
  Gayrimenkul: { baseCost: 145000, incomePerMin: 5200, label: 'Ticari Emlak & Ofis' },
};

export function verifyTurkey81Integrity(): { ok: boolean; count: number; issues: string[] } {
  const issues: string[] = [];
  if (TURKEY_81_PROVINCES.length !== 81) {
    issues.push(`Expected 81 provinces, got ${TURKEY_81_PROVINCES.length}`);
  }
  const plates = new Set(TURKEY_81_PROVINCES.map((p) => p.plate));
  for (let i = 1; i <= 81; i++) {
    if (!plates.has(i)) issues.push(`Missing plate ${i}`);
  }
  for (const p of TURKEY_81_PROVINCES) {
    if (p.lat < 35.5 || p.lat > 42.5 || p.lng < 25.5 || p.lng > 45.0) {
      issues.push(`Invalid coords for ${p.plate} ${p.name}: ${p.lat},${p.lng}`);
    }
    if (p.districts.length === 0) {
      issues.push(`No districts for ${p.plate} ${p.name}`);
    }
  }
  return { ok: issues.length === 0, count: TURKEY_81_PROVINCES.length, issues };
}
