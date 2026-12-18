import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const DICT = {
  uz: {
    brand: 'BAXT MUHRI',
    tagline: "Baxtli lahzalar uchun",
    nav: { home: 'Bosh sahifa', catalog: 'Katalog', steps: 'Qanday buyurtma?', reviews: 'Fikrlar', contact: 'Kontakt', order: 'BUYURTMA BERISH' },
    preloader: { line1: 'BAXT MUHRI', line2: 'sovg\'a do\'koni', skip: 'O\'tkazib yuborish' },
    hero: {
      badge: 'TOSHKENT · PREMIUM SOVG\'A STUDITSIYASI',
      kicker: 'Sizning hikoyangiz, bizning san\'atimiz',
      title1: 'UNUTILMAS',
      title2: 'LAHZALAR',
      sub: 'Qo\'lda tayyorlangan sovg\'alar — har biri sizning hikoyangiz bilan bezatiladi. Lakatsiya, bokal print, ramkalar va sovg\'a to\'plamlari.',
      ctaCatalog: 'KATALOGNI KO\'RISH',
      ctaOrder: 'BUYURTMA BERISH',
      stat1: 'sovg\'a turi',
      stat2: 'baxtli mijoz',
      stat3: '24 soatda tayyor',
      scroll: 'KATEGORIYALAR',
      alt3d: 'Premium sovg\'a kompozitsiyasi',
      galleryCaption: 'Qo\'lda tayyorlangan kompozitsiya',
    },
    ticker: ['YANGI SOVG\'ALAR', 'BAXT MUHRI', 'TOSHKENT', 'JUFTLIKLAR UCHUN', 'QO\'LDA TAYYORLANGAN', 'TEZ YETKAZIB BERISH'],
    categories: { kicker: 'NIMANI TANLAYMIZ?', title: 'KATEGORIYALAR', sub: 'Har bir kategoriyada sizning hikoyangiz uchun maxsus sovg\'a bor.', all: 'Barchasi', items: 'ta mahsulot' },
    popular: { kicker: 'ENG KO\'P TANLANADIGAN', title: 'MASHHUR MAHSULOTLAR', sub: 'Mijozlarimiz eng ko\'p buyurtma beradigan sovg\'alar.', viewAll: 'BUTUN KATALOG', view: 'Batafsil' },
    steps: {
      kicker: '3 QADAM — XOLOS',
      title: 'QANDAY BUYURTMA BERILADI?',
      items: [
        { n: '01', title: 'SOVG\'ANI TANLANG', text: 'Katalogdan yoqqan sovg\'ani tanlang. Rasm va narxni ko\'rib, "Buyurtma berish" tugmasini bosing.' },
        { n: '02', title: 'FORMA TO\'LDIRING', text: 'Ism, telefon, miqdor va shaxsiylashtirish matnini yozing. Buyurtma darhol adminga Telegramga boradi.' },
        { n: '03', title: 'QO\'LGA OLING', text: 'Operator qo\'ng\'iroq qiladi, to\'lovni kelishamiz. Sovg\'a 24 soat ichida tayyor bo\'ladi.' },
      ],
    },
    reviews: {
      kicker: 'MIJOZLAR NIMA DEYDI?',
      title: 'FIKRLAR',
      items: [
        { name: 'Dilnoza R.', role: 'Standart mijoz', text: 'Yubiley uchun 3D ramka buyurtma qildim. O\'ylaganimdan ham chiroyli chiqdi! Rahmat!' },
        { name: 'Jasur va Malika', role: 'Juftlik', text: 'To\'yimizga taklifnomalar va bokal print qildik. Mehmonlar juda maqtashdi. Sifat zo\'r!' },
        { name: 'Sardor T.', role: 'Oilaviy mijoz', text: 'Shirin to\'plamni ertalab buyurdim, kechga tayyor edi. Telegram orqali tez javob berishdi.' },
        { name: 'Nilufar K.', role: 'Talaba', text: 'Polaroid to\'plam qizga sovg\'a qildim. Ko\'zlarida yosh bor edi. Narxi ham qulay!' },
      ],
    },
    contact: {
      kicker: 'BOG\'LANISH',
      title: 'KELING, GAplashAMIZ',
      phone: 'Telefon',
      address: 'Manzil',
      addressVal: 'Toshkent shahri',
      hours: 'Ish vaqti',
      hoursVal: 'Har kuni 09:00 — 21:00',
      instagram: 'Instagram',
      telegram: 'Telegram',
      writeUs: 'TELEGRAM ORQALI YOZISH',
      call: 'QO\'NG\'IROQ QILISH',
      ctaText: 'Savollaringiz bormi? Bizga yozing yoki qo\'ng\'iroq qiling — javob beramiz!',
    },
    footer: { about: 'Juftliklar, zaks, oila va yubiley uchun qo\'lda tayyorlangan unutilmas sovg\'alar. Toshkent.', rights: 'Barcha huquqlar himoyalangan.', admin: 'Admin panel', made: 'Baxt Muhri sovg\'a do\'koni' },
    catalog: {
      kicker: 'BARCHA SOVG\'ALAR',
      title: 'KATALOG',
      sub: 'Kategoriyani tanlang, qidiring va narx bo\'yicha saralang.',
      search: 'Mahsulot qidirish...',
      sortLabel: 'Saralash',
      sort: { new: 'Yangi', 'price-asc': 'Narx: arzon → qimmat', 'price-desc': 'Narx: qimmat → arzon' },
      found: 'ta mahsulot topildi',
      empty: 'Hech narsa topilmadi. Boshqa so\'z yoki kategoriyani sinab ko\'ring.',
      emptyBtn: 'FILTRNI TOZALASH',
      loading: 'YUKLANMOQDA...',
      error: 'Mahsulotlarni yuklab bo\'lmadi.',
      retry: 'QAYTA URINISH',
    },
    card: {
      order: 'BUYURTMA BERISH',
      out: 'MAVJUD EMAS',
      view: 'BATAFSIL',
      sale: 'CHEGIRMA',
      new: 'YANGI',
      hot: 'MASHHUR',
    },
    product: {
      back: 'KATALOGGA QAYTISH',
      notFound: 'Mahsulot topilmadi',
      category: 'Kategoriya',
      price: 'Narx',
      inStock: 'Mavjud',
      outStock: 'Mavjud emas',
      about: 'MAHSULOT HAQIDA',
      personalize: 'SHAXSIYLASHTIRISH',
      personalizeHint: 'Quyidagi variantlarni buyurtma formasida ko\'rsatasiz:',
      order: 'BUYURTMA BERISH',
      related: 'SHUNGA O\'XSHASH SOVG\'ALAR',
      loading: 'YUKLANMOQDA...',
    },
    order: {
      title: 'BUYURTMA BERISH',
      product: 'Tanlangan sovg\'a',
      name: 'Ismingiz *',
      namePh: 'Masalan: Dilnoza',
      phone: 'Telefon raqam *',
      phonePh: '+998 90 123-45-67',
      qty: 'Miqdor',
      comment: 'Izoh (ixtiyoriy)',
      commentPh: 'Masalan: ertaga kechga tayyor bo\'lsin',
      personalize: 'Shaxsiylashtirish (ixtiyoriy)',
      personalizePh: 'Masalan: Jasur va Malika, 14.02.2026',
      total: 'Jami',
      submit: 'BUYURTMANI YUBORISH',
      sending: 'YUBORILMOQDA...',
      cancel: 'BEKOR QILISH',
      secure: 'Ma\'lumotlaringiz faqat buyurtma uchun ishlatiladi',
      errName: 'Ismingizni kiriting (kamida 2 ta harf)',
      errPhone: 'Telefon raqamni to\'liq kiriting: +998 XX XXX-XX-XX',
      errQty: 'Miqdor 1 dan 100 gacha bo\'lsin',
      errGeneric: 'Buyurtmani yuborib bo\'lmadi. Iltimos, qayta urinib ko\'ring.',
      successTitle: 'BUYURTMANGIZ QABUL QILINDI!',
      successText: 'Rahmat! Operatorimiz tez orada siz bilan bog\'lanadi.',
      orderNo: 'Buyurtma raqami',
      notifiedYes: 'Buyurtma adminga Telegramga yuborildi.',
      notifiedNo: 'Buyurtma saqlandi. Administrator biroz keyin qo\'ng\'iroq qiladi.',
      close: 'YOPISH',
      continue: 'XARIDNI DAVOM ETISH',
      heartsLabel: 'Baxt yuraklari',
    },
    notFound: { title: 'SAHIFA TOPILMADI', text: 'Bu sahifa mavjud emas yoki ko\'chirilgan.', home: 'BOSH SAHIFAGA' },
  },
  ru: {
    brand: 'BAXT MUHRI',
    tagline: 'Для счастливых моментов',
    nav: { home: 'Главная', catalog: 'Каталог', steps: 'Как заказать?', reviews: 'Отзывы', contact: 'Контакты', order: 'ОФОРМИТЬ ЗАКАЗ' },
    preloader: { line1: 'BAXT MUHRI', line2: 'магазин подарков', skip: 'Пропустить' },
    hero: {
      badge: 'ТАШКЕНТ · ПРЕМИАЛЬНАЯ СТУДИЯ ПОДАРКОВ',
      kicker: 'Для вашей истории',
      title1: 'НЕЗАБЫВАЕМЫЕ',
      title2: 'МОМЕНТЫ',
      sub: 'Подарки ручной работы — каждый оформлен под вашу историю. Лаки, кружки с принтом, рамки и подарочные наборы.',
      ctaCatalog: 'СМОТРЕТЬ КАТАЛОГ',
      ctaOrder: 'ОФОРМИТЬ ЗАКАЗ',
      stat1: 'видов подарков',
      stat2: 'счастливых клиентов',
      stat3: 'готовим за 24 часа',
      scroll: 'КАТЕГОРИИ',
      alt3d: 'Премиальная композиция подарка',
      galleryCaption: 'Композиция ручной работы',
    },
    ticker: ['НОВЫЕ ПОДАРКИ', 'BAXT MUHRI', 'ТАШКЕНТ', 'ДЛЯ ПАР', 'РУЧНАЯ РАБОТА', 'БЫСТРАЯ ДОСТАВКА'],
    categories: { kicker: 'ЧТО ВЫБИРАЕМ?', title: 'КАТЕГОРИИ', sub: 'В каждой категории найдётся подарок для вашей истории.', all: 'Все', items: 'товаров' },
    popular: { kicker: 'ВЫБИРАЮТ ЧАЩЕ ВСЕГО', title: 'ПОПУЛЯРНЫЕ ТОВАРЫ', sub: 'Подарки, которые заказывают чаще всего.', viewAll: 'ВЕСЬ КАТАЛОГ', view: 'Подробнее' },
    steps: {
      kicker: '3 ШАГА — И ГОТОВО',
      title: 'КАК СДЕЛАТЬ ЗАКАЗ?',
      items: [
        { n: '01', title: 'ВЫБЕРИТЕ ПОДАРОК', text: 'Выберите подарок в каталоге. Посмотрите фото и цену, нажмите «Оформить заказ».' },
        { n: '02', title: 'ЗАПОЛНИТЕ ФОРМУ', text: 'Укажите имя, телефон, количество и текст персонализации. Заказ сразу уйдёт админу в Telegram.' },
        { n: '03', title: 'ЗАБЕРИТЕ ЗАКАЗ', text: 'Оператор позвонит и согласует оплату. Подарок будет готов в течение 24 часов.' },
      ],
    },
    reviews: {
      kicker: 'ЧТО ГОВОРЯТ КЛИЕНТЫ?',
      title: 'ОТЗЫВЫ',
      items: [
        { name: 'Дильноза Р.', role: 'Постоянная клиентка', text: 'Заказала 3D-рамку на юбилей. Получилось даже красивее, чем я представляла! Спасибо!' },
        { name: 'Жасур и Малика', role: 'Пара', text: 'Сделали приглашения и кружки на свадьбу. Гости в восторге. Качество отличное!' },
        { name: 'Сардор Т.', role: 'Семейный клиент', text: 'Заказал сладкий набор утром — вечером был готов. В Telegram ответили быстро.' },
        { name: 'Нилуфар К.', role: 'Студентка', text: 'Подарила парню набор полароид. Он был в восторге. И цена доступная!' },
      ],
    },
    contact: {
      kicker: 'КОНТАКТЫ',
      title: 'ДАВАЙТЕ ПОГОВОРИМ',
      phone: 'Телефон',
      address: 'Адрес',
      addressVal: 'город Ташкент',
      hours: 'Время работы',
      hoursVal: 'Ежедневно 09:00 — 21:00',
      instagram: 'Instagram',
      telegram: 'Telegram',
      writeUs: 'НАПИСАТЬ В TELEGRAM',
      call: 'ПОЗВОНИТЬ',
      ctaText: 'Есть вопросы? Напишите или позвоните — мы ответим!',
    },
    footer: { about: 'Незабываемые подарки ручной работы для пар, свадеб, семьи и юбилеев. Ташкент.', rights: 'Все права защищены.', admin: 'Админ-панель', made: 'Магазин подарков Baxt Muhri' },
    catalog: {
      kicker: 'ВСЕ ПОДАРКИ',
      title: 'КАТАЛОГ',
      sub: 'Выберите категорию, найдите товар и отсортируйте по цене.',
      search: 'Поиск товара...',
      sortLabel: 'Сортировка',
      sort: { new: 'Новые', 'price-asc': 'Цена: дешевле → дороже', 'price-desc': 'Цена: дороже → дешевле' },
      found: 'товаров найдено',
      empty: 'Ничего не найдено. Попробуйте другое слово или категорию.',
      emptyBtn: 'СБРОСИТЬ ФИЛЬТР',
      loading: 'ЗАГРУЗКА...',
      error: 'Не удалось загрузить товары.',
      retry: 'ПОВТОРИТЬ',
    },
    card: { order: 'ОФОРМИТЬ ЗАКАЗ', out: 'НЕТ В НАЛИЧИИ', view: 'ПОДРОБНЕЕ', sale: 'СКИДКА', new: 'НОВИНКА', hot: 'ХИТ' },
    product: {
      back: 'НАЗАД В КАТАЛОГ',
      notFound: 'Товар не найден',
      category: 'Категория',
      price: 'Цена',
      inStock: 'В наличии',
      outStock: 'Нет в наличии',
      about: 'О ТОВАРЕ',
      personalize: 'ПЕРСОНАЛИЗАЦИЯ',
      personalizeHint: 'Эти варианты вы укажете в форме заказа:',
      order: 'ОФОРМИТЬ ЗАКАЗ',
      related: 'ПОХОЖИЕ ПОДАРКИ',
      loading: 'ЗАГРУЗКА...',
    },
    order: {
      title: 'ОФОРМЛЕНИЕ ЗАКАЗА',
      product: 'Выбранный подарок',
      name: 'Ваше имя *',
      namePh: 'Например: Дильноза',
      phone: 'Номер телефона *',
      phonePh: '+998 90 123-45-67',
      qty: 'Количество',
      comment: 'Комментарий (необязательно)',
      commentPh: 'Например: нужно на завтра к вечеру',
      personalize: 'Персонализация (необязательно)',
      personalizePh: 'Например: Жасур и Малика, 14.02.2026',
      total: 'Итого',
      submit: 'ОТПРАВИТЬ ЗАКАЗ',
      sending: 'ОТПРАВКА...',
      cancel: 'ОТМЕНА',
      secure: 'Ваши данные используются только для заказа',
      errName: 'Введите имя (минимум 2 буквы)',
      errPhone: 'Введите номер полностью: +998 XX XXX-XX-XX',
      errQty: 'Количество от 1 до 100',
      errGeneric: 'Не удалось отправить заказ. Попробуйте ещё раз.',
      successTitle: 'ВАШ ЗАКАЗ ПРИНЯТ!',
      successText: 'Спасибо! Наш оператор скоро свяжется с вами.',
      orderNo: 'Номер заказа',
      notifiedYes: 'Заказ отправлен администратору в Telegram.',
      notifiedNo: 'Заказ сохранён. Администратор скоро позвонит.',
      close: 'ЗАКРЫТЬ',
      continue: 'ПРОДОЛЖИТЬ ПОКУПКИ',
      heartsLabel: 'Сердечки счастья',
    },
    notFound: { title: 'СТРАНИЦА НЕ НАЙДЕНА', text: 'Эта страница не существует или была перемещена.', home: 'НА ГЛАВНУЮ' },
  },
}

const LangCtx = createContext(null)

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      return localStorage.getItem('bm_lang') === 'ru' ? 'ru' : 'uz'
    } catch {
      return 'uz'
    }
  })
  const setLang = useCallback((next) => {
    setLangState(next)
    try {
      localStorage.setItem('bm_lang', next)
    } catch {
      /* ignore */
    }
    document.documentElement.lang = next
  }, [])
  const value = useMemo(() => {
    const dict = DICT[lang]
    const t = (path) => path.split('.').reduce((acc, k) => (acc ? acc[k] : undefined), dict) ?? path
    return {
      lang,
      setLang,
      t,
      dict,
      localize: (field) => {
        if (field == null) return ''
        if (typeof field === 'string') return field
        return field[lang] || field.uz || field.ru || ''
      },
      productName: (p) => (lang === 'ru' ? p?.ru?.name || p?.name?.ru || p?.name?.uz : p?.name?.uz || p?.ru?.name) || '',
      productShort: (p) => (lang === 'ru' ? p?.ru?.short || p?.name?.ru : p?.shortDesc) || '',
      productDesc: (p) => (lang === 'ru' ? p?.ru?.desc || p?.desc : p?.desc) || '',
    }
  }, [lang, setLang])
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>
}

export function useLang() {
  const ctx = useContext(LangCtx)
  if (!ctx) throw new Error('useLang must be used inside LangProvider')
  return ctx
}

export const CONTACTS = {
  phone: '+998 90 329-69-19',
  phoneHref: 'tel:+998903296919',
  instagram: 'https://instagram.com/baxt_muhri',
  instagramLabel: '@baxt_muhri',
  telegram: 'https://t.me/baxtmuhriorginal',
  telegramLabel: '@baxtmuhriorginal',
}
