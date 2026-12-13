/* Gömülü örnek veri. Veritabanı (Supabase) bağlı değilse ya da ulaşılamıyorsa site bunu gösterir.
   Fiyatlar müşteriyle teyit edilmemiş TASLAKTIR; panelden "Fiyatları sitede göster" kapalıyken görünmez. */
window.VELORK_CATEGORIES = [
  { key: 'espresso', label: 'Espresso',       group: 'kahve' },
  { key: 'filtre',   label: 'Filtre Kahve',   group: 'kahve' },
  { key: 'turk',     label: 'Türk Kahvesi',   group: 'kahve' },
  { key: 'cikolata', label: 'Sıcak Çikolata', group: 'sicak' },
  { key: 'salep',    label: 'Salep',          group: 'sicak' },
  { key: 'bitki',    label: 'Bitki Çayları',  group: 'bitki' },
  { key: 'set',      label: 'Tadım Seti',     group: 'kahve' }
];

window.VELORK_SEED = {
  settings: {
    showPrices: false,
    freeShippingThreshold: 750,
    shippingFee: 69
  },
  products: [
    {
      id: 'velork-espresso', category: 'espresso', sort: 10, active: true, inStock: true,
      series: 'Signature Series • Nº 001',
      name: 'VÉLORK Espresso',
      subtitle: 'The Art of Blending',
      description: 'İtalyan espresso geleneğinden ilham alan; yoğun, kadifemsi kremaya ve kalıcı bitter çikolata bitişine sahip imza harmanımız.',
      notes: ['Bitter Çikolata', 'Kavrulmuş Fındık', 'Yoğun Krema'],
      roastLevel: 4, roastLabel: 'Orta-Koyu Kavrum',
      weights: [{ label: '250 g', price: 340 }, { label: '500 g', price: null }, { label: '1.000 g', price: 1180 }],
      grinds: ['Çekirdek (Whole Beans)', 'Espresso Makinesi', 'Moka Pot'],
      image: 'img/espresso.jpg', imagePos: '50% 55%'
    },
    {
      id: 'velork-filtre', category: 'filtre', sort: 20, active: true, inStock: true,
      series: 'House Blend',
      name: 'VÉLORK Filtre Kahve',
      subtitle: 'Gün Boyu Dengeli & Aromatik',
      description: 'Yumuşak içimi, karamel tatlılığı ve meyvemsi alt notalarıyla hem sabah kahveniz hem de gün içi molalarınız için dengelendi.',
      notes: ['Karamel', 'Kırmızı Meyveler', 'Dengeli Asidite'],
      roastLevel: 3, roastLabel: 'Orta Kavrum',
      weights: [{ label: '250 g', price: 320 }, { label: '500 g', price: null }, { label: '1.000 g', price: 1120 }],
      grinds: ['Çekirdek (Whole Beans)', 'V60 / Chemex', 'Filtre Kahve Makinesi', 'French Press'],
      image: 'img/filtre.jpg', imagePos: '50% 40%'
    },
    {
      id: 'velork-turk-kahvesi', category: 'turk', sort: 30, active: true, inStock: true,
      series: 'Geleneksel Seri',
      name: 'VÉLORK Türk Kahvesi',
      subtitle: 'Bol Köpüklü Geleneksel Miras',
      description: 'İznik çini desenli ambalajında sunulan, ince çekilmiş, bol köpüklü ve kadifemsi Türk kahvesi.',
      notes: ['Kavrulmuş Kakao', 'Kakule Esintisi', 'Kadifemsi Gövde'],
      roastLevel: 3, roastLabel: 'Geleneksel Orta Kavrum',
      weights: [{ label: '250 g', price: 240 }, { label: '500 g', price: null }, { label: '1.000 g', price: null }],
      grinds: ['İnce Çekim (Türk Kahvesi)'],
      image: 'img/turk.jpg', imagePos: '50% 35%'
    },
    {
      id: 'velork-sicak-cikolata', category: 'cikolata', sort: 40, active: true, inStock: true,
      series: 'Sıcak İçecekler',
      name: 'VÉLORK Sıcak Çikolata',
      subtitle: '',
      description: 'Sıcak içecek serimizden sıcak çikolata. Çeşit ve fiyat bilgisi için bize WhatsApp’tan yazabilirsiniz.',
      notes: [], roastLevel: 0, roastLabel: '',
      weights: [{ label: '250 g', price: null }, { label: '500 g', price: null }, { label: '1.000 g', price: null }],
      grinds: [], image: ''
    },
    {
      id: 'velork-salep', category: 'salep', sort: 50, active: true, inStock: true,
      series: 'Sıcak İçecekler',
      name: 'VÉLORK Salep',
      subtitle: '',
      description: 'Sıcak içecek serimizden salep. Çeşit ve fiyat bilgisi için bize WhatsApp’tan yazabilirsiniz.',
      notes: [], roastLevel: 0, roastLabel: '',
      weights: [{ label: '250 g', price: null }, { label: '500 g', price: null }, { label: '1.000 g', price: null }],
      grinds: [], image: ''
    },
    {
      id: 'velork-bitki-caylari', category: 'bitki', sort: 60, active: true, inStock: true,
      series: 'Bitki Çayları',
      name: 'VÉLORK Bitki Çayları',
      subtitle: '',
      description: 'Bitki çayı çeşitlerimiz için bize WhatsApp’tan yazabilirsiniz.',
      notes: [], roastLevel: 0, roastLabel: '',
      weights: [{ label: '250 g', price: null }, { label: '500 g', price: null }, { label: '1.000 g', price: null }],
      grinds: [], image: ''
    },
    {
      id: 'velork-tadim-seti', category: 'set', sort: 70, active: false, inStock: true,
      series: 'Tanışma Paketi • 3 x 250 g',
      name: 'VÉLORK Tadım Seti',
      subtitle: 'Espresso + Filtre Kahve + Türk Kahvesi',
      description: 'VÉLORK dünyasını keşfetmek isteyenler için üç kahve tek pakette. (Müşteri onayına kadar yayında değil.)',
      notes: ['3 Farklı Karakter'], roastLevel: 0, roastLabel: '',
      weights: [{ label: '3 x 250 g', price: 820 }],
      grinds: ['Çekirdek + İnce Türk Kahvesi'], image: ''
    }
  ]
};
