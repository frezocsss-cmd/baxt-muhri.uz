// Demo seed data: 8 categories, 12 products.
const cats = [
  { id: 'lakatsiya', slug: 'lakatsiya', name: { uz: 'Lakatsiya', ru: 'Маникюр' }, emoji: '💅', image: '/products/lakatsiya-1.jpg' },
  { id: 'bokal-print', slug: 'bokal-print', name: { uz: 'Bokal Print', ru: 'Кружки с принтом' }, emoji: '☕', image: '/products/bokal-1.jpg' },
  { id: 'charxpalak', slug: 'charxpalak', name: { uz: 'Charxpalak', ru: 'Фотокарусель' }, emoji: '🎡', image: '/products/charxpalak-1.jpg' },
  { id: 'ramkalar', slug: 'ramkalar', name: { uz: 'Ramkalar', ru: 'Рамки' }, emoji: '🖼️', image: '/products/ramka-1.jpg' },
  { id: 'polaroid', slug: 'polaroid', name: { uz: 'Polaroid', ru: 'Полароид' }, emoji: '📸', image: '/products/polaroid.jpg' },
  { id: 'albom', slug: 'albom', name: { uz: 'Albom', ru: 'Фотоальбом' }, emoji: '📖', image: '/products/albom.jpg' },
  { id: 'sovga-toplamlari', slug: 'sovga-toplamlari', name: { uz: "Sovg'a to'plamlari", ru: 'Подарочные наборы' }, emoji: '🎁', image: '/products/toplam-1.jpg' },
  { id: 'zaks', slug: 'zaks', name: { uz: 'Zaks taklifnomalar', ru: 'Приглашения на заказ' }, emoji: '💌', image: '/products/zaks.jpg' },
]

export function seedCategories() {
  return cats.map((c) => ({ ...c }))
}

const p = (id, slug, category, price, oldPrice, featured, image, uz, ru) => ({
  id,
  slug,
  category,
  price,
  oldPrice: oldPrice || null,
  image,
  images: [image],
  name: { uz: uz.name, ru: ru.name },
  shortDesc: uz.short,
  desc: uz.desc,
  ru: { name: ru.name, short: ru.short, desc: ru.desc },
  options: uz.options || [],
  inStock: true,
  featured: !!featured,
  createdAt: Date.now(),
})

export function seedProducts() {
  return [
    p('p-01', 'sevgi-maktubi-lakatsiya', 'lakatsiya', 185000, 220000, true, '/products/lakatsiya-1.jpg',
      { name: "Sevgi Maktubi Lakatsiya To'plami", short: "5 ta lak + yurak shaklidagi quti", desc: "Sevgan insoningiz uchun 5 ta rang-barang lak, yurak shaklidagi sovg'a qutisi va qo'lda yozilgan tabrik kartasi. Har bir lak alohida bezatiladi.", options: ['Lak ranglari', 'Karta matni'] },
      { name: "Набор лаков «Письмо любви»", short: "5 лаков + коробочка-сердце", desc: "Пять лаков разных оттенков, коробочка в форме сердца и открытка с пожеланием." }),
    p('p-02', 'manikyur-sovga-sertifikati', 'lakatsiya', 250000, null, false, '/products/lakatsiya-2.jpg',
      { name: "Manikyur Sovg'a Sertifikati", short: "Chiroyli konvertda sertifikat", desc: "Manikyur saloniga sovg'a sertifikati. Qizil lenta, gul va shaxsiy tabrik bilan chiroyli konvertda topshiriladi.", options: ['Kimga', 'Tabrik matni'] },
      { name: "Подарочный сертификат на маникюр", short: "Сертификат в красивом конверте", desc: "Сертификат на маникюр в конверте с красной лентой, цветком и личным поздравлением." }),
    p('p-03', 'juftlik-bokal-print', 'bokal-print', 95000, null, true, '/products/bokal-1.jpg',
      { name: "Juftlik Bokal Print", short: "Sevgi surati tushirilgan krujka", desc: "Sizning suratingiz yoki ismlaringiz tushirilgan oq keramik krujka. Sovg'aga yurak shaklidagi qopqoq qo'shiladi.", options: ['Surat yuklash', 'Juftlik ismlari'] },
      { name: "Парная кружка с принтом", short: "Белая кружка с вашим фото", desc: "Белая керамическая кружка с вашим фото или именами. В подарок — крышка-сердце." }),
    p('p-04', 'sehrli-bokal', 'bokal-print', 135000, 160000, false, '/products/bokal-2.jpg',
      { name: "Sehrli Bokal (Rang O'zgaruvchan)", short: "Issiq suv quyilsa, rasm paydo bo'ladi", desc: "Qora krujkaga issiq suv quyilganda yashirin surat va yuraklar paydo bo'ladi. Bolalar va juftliklar uchun eng yoqtirilgan sovg'a.", options: ['Yashirin surat'] },
      { name: "Волшебная кружка (меняет цвет)", short: "С горячей водой появляется фото", desc: "На чёрной кружке при наливании горячей воды проявляется скрытое фото и сердечки." }),
    p('p-05', 'xotiralar-charxpalagi', 'charxpalak', 320000, null, true, '/products/charxpalak-1.jpg',
      { name: "Xotiralar Charxpalaği", short: "6 ta suratli aylanuvchi stend", desc: "Yog'ochdan yasalgan, qo'lda aylantiriladigan foto-charxpalak. 6 ta sevimli xotirangizni chiroyli stendda saqlaydi.", options: ['6 ta surat'] },
      { name: "Фотокарусель «Воспоминания»", short: "Вращающийся стенд на 6 фото", desc: "Деревянная вращающаяся фотокарусель ручной работы на шесть любимых снимков." }),
    p('p-06', 'yogoch-ramka-sevgi', 'ramkalar', 120000, null, true, '/products/ramka-1.jpg',
      { name: "Yog'och Ramka + Sevgi Surati", short: "A4 formatdagi ramka va chop etish", desc: "Sifatli yog'och ramka, ichiga sevimli suratingiz A4 formatda chop etib joylanadi. Orqa tomonda tabrik yozuvi bo'ladi.", options: ['Surat', 'Tabrik yozuvi'] },
      { name: "Деревянная рамка + фото", short: "Рамка А4 с печатью фото", desc: "Качественная деревянная рамка с вашим фото в формате А4 и пожеланием на обороте." }),
    p('p-07', '3d-qavatli-ramka', 'ramkalar', 260000, 300000, false, '/products/ramka-2.jpg',
      { name: "3D Qavatli Ramka", short: "Chuqurlik effektli qog'oz ramka", desc: "Lazer bilan kesilgan ko'p qavatli qog'oz kompozitsiya. Sevgi va yubiley uchun zamonaviy 3D sovg'a.", options: ['Yozuv matni', 'Sana'] },
      { name: "3D-рамка с глубиной", short: "Многослойная бумажная рамка", desc: "Многослойная бумажная композиция с эффектом глубины. Современный подарок на годовщину." }),
    p('p-08', 'polaroid-xotira', 'polaroid', 150000, null, false, '/products/polaroid.jpg',
      { name: "Polaroid Xotira To'plami", short: "10 ta polaroid + arqon va qisqichlar", desc: "10 ta sevimli surat polaroid uslubida chop etiladi. Arqon, qizil yog'och qisqichlar va yurakchalar bilan birga keladi.", options: ['10 ta surat'] },
      { name: "Набор Polaroid «Воспоминания»", short: "10 полароидов + верёвка и клипсы", desc: "Десять снимков в стиле полароид, верёвка, красные деревянные клипсы и сердечки." }),
    p('p-09', 'qolda-yasalgan-albom', 'albom', 290000, 340000, false, '/products/albom.jpg',
      { name: "Qo'lda Yasalgan Albom", short: "20 varaqli skrapbuk", desc: "Har bir varaq qo'lda bezatiladi. 20 ta surat, yozuvlar va dekoratsiyalar. To'y va yubiley uchun unutilmas xotira.", options: ['20 ta surat', 'Muqova yozuvi'] },
      { name: "Фотоальбом ручной работы", short: "Скрапбук на 20 листов", desc: "Каждый лист оформлен вручную: 20 фото, подписи и декор. Для свадьбы и юбилея." }),
    p('p-10', 'shirin-sovga-toplami', 'sovga-toplamlari', 345000, null, true, '/products/toplam-1.jpg',
      { name: "Shirin Sovg'a To'plami", short: "Shokolad, krujka, ramka va karta", desc: "Qizil qutida shokoladlar, bokal print, kichik ramka va qo'lda yozilgan karta. Bir to'plamda eng zoor sovg'alar.", options: ['Karta matni', 'Juftlik ismlari'] },
      { name: "Сладкий подарочный набор", short: "Шоколад, кружка, рамка и открытка", desc: "В красной коробке: шоколад, кружка с принтом, маленькая рамка и открытка." }),
    p('p-11', 'yubiley-premium-hamper', 'sovga-toplamlari', 590000, 650000, false, '/products/toplam-2.jpg',
      { name: "Yubiley Premium Hamper", short: "Katta savat: shokolad, gullar, shamlar", desc: "Yubiley va to'y uchun katta premium savat: shokoladlar, qizil atirgullar, shamlar, lenta va shaxsiy tabrik.", options: ['Tabrik matni', 'Sana'] },
      { name: "Юбилейный премиум-набор", short: "Корзина: шоколад, цветы, свечи", desc: "Большая премиальная корзина на юбилей и свадьбу: шоколад, розы, свечи и личное поздравление." }),
    p('p-12', 'zaks-taklifnoma', 'zaks', 75000, null, true, '/products/zaks.jpg',
      { name: "Zaks Taklifnoma (10 dona)", short: "To'y va zaks uchun 10 ta karta", desc: "Juftlik ismlari, sana va bezaklar bilan individual taklifnomalar. 10 dona karta va qizil konvertlar to'plami.", options: ['Juftlik ismlari', 'Sana', 'Manzil'] },
      { name: "Приглашения на заказ (10 шт)", short: "10 карточек для свадьбы и торжества", desc: "Индивидуальные приглашения с именами пары, датой и декором. 10 карточек и красные конверты." }),
  ]
}
