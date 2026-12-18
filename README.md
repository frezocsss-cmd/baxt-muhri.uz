# BAXT MUHRI — sovg'a do'koni (DEMO)

Juftliklar, zaks, oila va yubiley uchun sovg'alar do'koni uchun to'liq demo sayt:
**katalog + buyurtma formasi + Telegramga avtomatik buyurtma + admin panel**.

Uslub: **PREMIUM GIFT STUDIO** — chuqur qora (#0A0A0A), oq (#FFFFFF) va to'q qizil (#9E1B22).
Zamonaviy editorial tipografiya, minimal kompozitsiya, cinema atmosfera, monoxrom mahsulot
prezentatsiyasi, nozik hover effektlari, GSAP ScrollTrigger + Lenis bilan silliq scroll.
3D komiks elementlari, multfilm qutilari, uchuvchi yuraklar va ortiqcha animatsiyalar olib tashlangan.

Brend logosi: `src/assets/photo_2026-12-18_21-34-03.jpg` (o'zgartirilmagan, nusxasi `public/logo.jpg`).

> **Vaqtinchalik ma'lumotlar rejimi:** mahsulotlar va kategoriyalar `localStorage` da saqlanadi
> (`src/lib/localStore.js`), dastlabki 12 mahsulot/8 kategoriya `server/seed.js` dan olinadi.
> Adminda qo'shilgan mahsulotlar shu yerga yoziladi. API ga qaytish uchun
> `src/lib/data.js` dagi `USE_LOCAL = true` ni `false` ga o'zgartiring.

---

## 1. Texnologiyalar

| Qism | Texnologiya |
| --- | --- |
| Frontend | React 19 + Vite, Tailwind CSS v4, GSAP + ScrollTrigger, Lenis |
| Backend | Node.js + Express 5, multer (rasm yuklash), dotenv |
| Baza (demo) | JSON fayl: `server/data/db.json` (avtomatik seed bo'ladi) |
| Telegram | Bot API: `sendPhoto` / `sendMessage`, inline tugmalar, long polling yoki webhook |
| Til | O'zbek (asosiy) + Rus (tanlash tugmasi) |

## 2. Papka strukturasi

```
.
├─ index.html                  # SEO, Open Graph, shriftlar
├─ .env.example                # kerakli muhit o'zgaruvchilari namunasi
├─ public/
│  ├─ logo.jpg                 # brend logosi
│  └─ products/*.jpg           # 12 ta namunaviy mahsulot rasmi
├─ server/
│  ├─ index.js                 # Express API + statik frontend (production)
│  ├─ db.js                    # JSON baza qatlami (keyin SQLite/Postgres ga almashtirish oson)
│  ├─ seed.js                  # 8 kategoriya, 12 mahsulot (demo)
│  ├─ telegram.js              # xabar shabloni, inline tugmalar, retry, polling/webhook
│  ├─ uploads/                 # admin yuklagan rasmlar
│  └─ data/db.json             # yaratiladi (gitga tushmaydi)
└─ src/
   ├─ App.jsx                  # router, Lenis, preloader, header/footer
   ├─ i18n.jsx                 # uz/ru lug'at, kontaktlar
   ├─ pages/                   # Home, Catalog, ProductPage, AdminPage, NotFound
   ├─ components/
   │  ├─ home/                 # Hero, Ticker, Categories, Popular, Steps, Reviews, Contact
   │  ├─ catalog/ProductCard.jsx
   │  ├─ order/                # OrderContext, OrderModal (forma + muvaffaqiyat oynasi)
   │  ├─ admin/                # AdminOrders, AdminProducts, AdminCategories
   │  ├─ layout/               # Header, Footer, Preloader
   │  └─ ui/                   # Logo, Button, SectionHeading, Reveal
   ├─ hooks/useMotionPrefs.js  # prefers-reduced-motion, mobile aniqlash
   └─ lib/                     # api.js, format.js (narx, sana, telefon maskasi)
```

## 3. Ishga tushirish

Talab: Node.js 18+ (tekshirilgan: Node 26).

```bash
npm install
cp .env.example .env      # Windows PowerShell: Copy-Item .env.example .env
npm run dev               # API (3001) + Vite (5173) birga
```

- Sayt: **http://localhost:5173**
- Admin panel: **http://localhost:5173/admin**
- API: http://localhost:3001/api/health

Production (bitta server, hamma narsa 3001-portda):

```bash
npm run build
npm start                 # http://localhost:3001
```

Boshqa skriptlar: `npm run server` (faqat API), `npm run lint`.

> Birinchi ishga tushirishda `server/data/db.json` avtomatik yaratiladi: 8 kategoriya va 12 mahsulot.
> Qayta seed qilish uchun `server/data/db.json` faylini o'chirib, serverni qayta ishga tushiring.

## 4. `.env` sozlash

| O'zgaruvchi | Ma'nosi |
| --- | --- |
| `PORT` | API porti (default 3001) |
| `PUBLIC_URL` | Saytning tashqi manzili. Telegram xabaridagi mahsulot havolasi va rasm URLi shundan olinadi. **Telegram rasmni ko'rishi uchun bu manzil internetdan ochiq bo'lishi kerak.** |
| `TELEGRAM_BOT_TOKEN` | BotFather bergan token |
| `TELEGRAM_CHAT_ID` | Buyurtmalar boradigan admin chat/guruh ID si |
| `TELEGRAM_POLLING` | `true` (default) — inline tugmalar uchun long polling. Webhook ishlatsangiz `false` |
| `TELEGRAM_WEBHOOK_URL` | Production uchun: `https://domen.uz/api/telegram/webhook` (server ishga tushganda `setWebhook` qiladi) |
| `TELEGRAM_WEBHOOK_SECRET` | Webhook uchun ixtiyoriy maxfiy so'z |
| `ADMIN_LOGIN` / `ADMIN_PASSWORD` | Admin panel login/paroli (demo: `admin` / `baxtmuhri2026`) |
| `ADMIN_SECRET` | Admin tokenini imzolash uchun uzun tasodifiy matn |

**Telegram token hech qachon frontendga tushmaydi** — u faqat serverda, `.env` faylida. `.env` gitga qo'shilmaydi.

## 5. Telegram bot yaratish (qadamma-qadam)

1. Telegramda **@BotFather** ga yozing → `/newbot` → nom va username bering.
2. BotFather bergan tokenni `.env` dagi `TELEGRAM_BOT_TOKEN=` ga qo'ying.
3. **Chat ID ni toping:**
   - Shaxsiy chat: **@userinfobot** ga `/start` yozing — u sizning ID raqamingizni ko'rsatadi. Yoki botingizga `/start` yozib, brauzerda `https://api.telegram.org/bot<TOKEN>/getUpdates` ni oching va `"chat":{"id":...}` ni oling.
   - Guruh: botni guruhga qo'shing, guruhda biror xabar yozing, keyin `getUpdates` dan manfiy ID ni (`-100...`) oling.
   - Botni guruhga qo'shganda uni admin qilib qo'ying (yoki Privacy o'chirilgan bo'lsin).
4. `TELEGRAM_CHAT_ID=` ga shu ID ni yozing.
5. Serverni qayta ishga tushiring (`npm run dev` yoki `npm start`). Logda `[telegram] Long polling started.` chiqadi.
6. Saytdan test buyurtma bering — chatga rasmli xabar va 3 ta tugma keladi:
   **✅ Qabul qildim** (holat → Jarayonda), **📞 Mijozga qo'ng'iroq** (`tel:` havola), **❌ Bekor qilish** (holat → Bekor qilingan).
   Tugma bosilganda admin paneldagi buyurtma holati ham yangilanadi.

**Muhim:** lokal kompyuterda `PUBLIC_URL=http://localhost:3001` bo'lsa, Telegram serveri rasmni yuklab ololmaydi. Shuning uchun rasm yuborilmay, avtomatik ravishda **matnli xabar** (xuddi shu shablon bilan) yuboriladi. Internetdan ochiq `PUBLIC_URL` (yoki `ngrok`/`cloudflared` tunneli) bilan rasm ham boradi.

**Xato bo'lsa:** token noto'g'ri yoki internet yo'q bo'lsa, server 3 marta qayta urinadi (700 ms, 1400 ms kutish bilan), keyin buyurtma baribir bazaga saqlanadi. Foydalanuvchi "Buyurtma saqlandi, administrator qo'ng'iroq qiladi" degan tushunarli xabarni ko'radi. Admin panelda bunday buyurtma yonida `⚠️ Telegramga yuborilmagan` belgisi chiqadi.

## 6. Admin panel (`/admin`)

Demo kirish: **login `admin`, parol `baxtmuhri2026`** (`.env` da o'zgartiring).

- **Buyurtmalar** — yangi buyurtmalar avtomatik (20 soniyada bir) yangilanadi. Har bir kartada: raqam, sana, mijoz, telefon, izoh, shaxsiylashtirish, mahsulot, jami summa. Holatni tanlash: `Yangi → Jarayonda → Tayyor → Yetkazildi` yoki `Bekor qilingan`. Filtr va o'chirish bor.
- **Mahsulotlar** — qidiruv, `➕ YANGI MAHSULOT`, tahrirlash, o'chirish, `Mavjud / Mavjud emas` ni bir tugmada almashtirish.
  Formada: nom (uz/ru), kategoriya, narx, eski narx, rasm yuklash (JPG/PNG/WEBP, 6 MB gacha) yoki URL, qo'shimcha rasmlar (galereya), qisqa va to'liq tavsif (uz/ru), shaxsiylashtirish variantlari, `Mavjud` va `Mashhur` belgilari.
- **Kategoriyalar** — qo'shish, nom/emoji tahrirlash, o'chirish. Mahsuloti bor kategoriyani o'chirib bo'lmaydi.

## 7. Buyurtma qanday ishlaydi

> **Frontend:** barcha «Buyurtma berish» tugmalari to'g'ridan-to'g'ri
> `https://t.me/baxtmuhriorginal?text=...` ga yo'naltiradi va tayyor buyurtma matnini
> xabar maydoniga oldindan yozib beradi (`src/lib/telegram.js`). Orqa fondagi
> `/api/orders` va Telegram bot integratsiyasi dasturiy foydalanish uchun saqlanmoqda.

1. Mijoz kartochkada **🛍 BUYURTMA BERISH** ni bosadi → forma ochiladi.
2. Forma: Ism, Telefon (`+998 XX XXX-XX-XX` avtomatik maska), Miqdor, Shaxsiylashtirish, Izoh.
3. Yuborilganda server tekshiradi: maydonlar, telefon formati, miqdor (1–100), mahsulot mavjudligi. Narx va jami summa **serverda bazadan** hisoblanadi.
4. Buyurtma avval bazaga saqlanadi (`#BM-0001`, `#BM-0002`, ...), keyin Telegramga yuboriladi.
5. Mijoz animatsiyali **"BUYURTMANGIZ QABUL QILINDI!"** oynasini va buyurtma raqamini ko'radi.

Himoya: IP bo'yicha rate limit (10 daqiqada 8 ta buyurtma, login uchun 15 ta), **honeypot** maydoni (`website` — botlar to'ldiradi, bunday so'rov jimgina rad etiladi), server tomonida qat'iy validatsiya, HTML-escape (Telegram xabarida XSS yo'q), admin API uchun HMAC-imzolangan token (12 soat).

### API endpoints

| Metod | Yo'l | Tavsif |
| --- | --- | --- |
| GET | `/api/health` | Holat, Telegram sozlanganligi |
| GET | `/api/categories` | Kategoriyalar |
| GET | `/api/products?category=&q=&sort=new\|price-asc\|price-desc&featured=1` | Mahsulotlar (filtr, qidiruv, saralash) |
| GET | `/api/products/:slug` | Bitta mahsulot |
| POST | `/api/orders` | Buyurtma yaratish + Telegramga yuborish |
| POST | `/api/telegram/webhook` | Telegram callback webhook |
| POST | `/api/admin/login` | Admin token olish |
| GET | `/api/admin/overview` | Statistika |
| GET / PATCH / DELETE | `/api/admin/orders[/:id]` | Buyurtmalar, holatni o'zgartirish, o'chirish |
| GET / POST / PUT / DELETE | `/api/admin/products[/:id]` | Mahsulot CRUD |
| POST / PUT / DELETE | `/api/admin/categories[/:id]` | Kategoriya CRUD |
| POST | `/api/admin/upload` | Rasm yuklash (`multipart/form-data`, maydon: `image`) |

## 8. Real bazaga o'tish

Barcha ma'lumot almashinuvi `server/db.js` orqali ketadi (`db.products`, `db.categories`, `db.orders`, `db.nextOrderNumber()`, `db.findProduct()`, `db.save()`).
SQLite (masalan `better-sqlite3`) yoki Postgres ga o'tish uchun faqat shu faylni qayta yozing — route'lar o'zgarmaydi. Mahsulot sxemasi `server/seed.js` da ko'rinadi.

## 9. Deploy

Variant A — **hammasi bitta serverni egallaydi** (eng oson: VPS / Render / Railway):

1. `npm run build`
2. `.env` da: `PUBLIC_URL=https://domen.uz`, Telegram va admin qiymatlari.
3. `npm start` (yoki `pm2 start server/index.js --name baxt-muhri`). Server `dist/` ni o'zi beradi.
4. HTTPS uchun oldiga Nginx/Caddy qo'ying. Webhook ishlatmoqchi bo'lsangiz: `TELEGRAM_WEBHOOK_URL=https://domen.uz/api/telegram/webhook`, `TELEGRAM_POLLING=false`.

Variant B — **frontend Vercel/Netlify, backend alohida**:

1. Backend (Render / Railway / VPS) ni A dagidek ko'taring, `PUBLIC_URL` = backend yoki sayt domeni.
2. Frontend: `npm run build`, chiqish papkasi `dist`. `vercel.json` yoki `netlify.toml` da `/api/*` va `/uploads/*` ni backend domeniga proxy/rewrite qiling (yoki `vercel.json` rewrites):
   ```json
   { "rewrites": [
       { "source": "/api/:path*", "destination": "https://backend-domen.uz/api/:path*" },
       { "source": "/uploads/:path*", "destination": "https://backend-domen.uz/uploads/:path*" },
       { "source": "/(.*)", "destination": "/index.html" } ] }
   ```
3. `/admin` sahifasi SPA bo'lgani uchun `index.html` ga fallback albatta kerak (Vercel: `rewrites`, Netlify: `_redirects` fayli `/* /index.html 200`).

Eslatmalar:
- `server/uploads` va `server/data/db.json` konteyner diskida saqlanadi. Render/Railway kabi ephemeral diskda deploydan keyin yo'qoladi — bunday holatda ularni volume ga qo'ying yoki rasm yuklashni S3/Cloudinary ga, bazani Postgres ga o'tkazing.
- Mahsulot sahifasidagi OG teglari JavaScript bilan yangilanadi. Instagram/Telegram link preview buni ko'rishi uchun SSR yoki prerender (masalan, Vercel da `@vercel/prerender` yoki Next.js ga ko'chirish) kerak. Bosh sahifaning OG teglari `index.html` da statik.

## 10. Tekshirilgan narsalar va cheklovlar

Tekshirildi: production build xatosiz; API testlari (26 ta: katalog, filtr, qidiruv, buyurtma validatsiyasi, honeypot, admin auth, CRUD, rasm yuklash); Telegram xabar shabloni, HTML-escape, inline tugmalar, noto'g'ri token bilan 3 marta retry va buyurtmani saqlash; brauzerda desktop (1366px) va mobil (390px) o'lchamlarda bosh sahifa, katalog, buyurtma formasi va muvaffaqiyat oynasi, mahsulot sahifasi, admin panel.

Cheklovlar (demo):
- Haqiqiy Telegram bot bilan jonli xabar yuborish sinalmadi (token mavjud emas edi). Token qo'yilgach shablon va HTTP so'rovlar o'zgarmaydi.
- Mahsulot rasmlari hozircha demo illyustratsiyalar. Premium dizaynda ular monoxram/duoton rejimda ko'rsatiladi; haqiqiy professional product photography bilan almashtirish uchun `public/products/*.jpg` fayllarini shu nomlar bilan almashtiring — kod va ma'lumotlar bazasi o'zgarishi shart emas. `prefers-reduced-motion` yoqilganda barcha animatsiyalar va Lenis o'chadi.
- Rate limit xotira ichida (bitta server uchun). Bir nechta instansiya bo'lsa, Redis ga ko'chirish kerak.
- To'lov tizimi yo'q: operator qo'ng'iroq qilib, to'lovni kelishadi.
# baxt-muhri.uz
