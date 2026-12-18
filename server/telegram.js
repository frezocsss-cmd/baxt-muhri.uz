// Telegram Bot API integration: order notifications, inline buttons,
// callback handling (webhook or long polling), retry on failure.
import { db } from './db.js'

const TOKEN = process.env.TELEGRAM_BOT_TOKEN || ''
const CHAT_ID = process.env.TELEGRAM_CHAT_ID || ''
const PUBLIC_URL = (process.env.PUBLIC_URL || 'http://localhost:3001').replace(/\/$/, '')
const API = TOKEN ? `https://api.telegram.org/bot${TOKEN}` : ''

export const isTelegramConfigured = () => Boolean(TOKEN && CHAT_ID)
export const isTelegramEnabled = () => Boolean(TOKEN)

export function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

const fmtSum = (n) => new Intl.NumberFormat('ru-RU').format(n).replace(/\u00A0/g, ' ')

function fmtDate(iso) {
  const d = new Date(iso)
  const pad = (x) => String(x).padStart(2, '0')
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function absoluteUrl(pathOrUrl = '') {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl
  return `${PUBLIC_URL}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`
}

export function productLink(slug) {
  return `${PUBLIC_URL}/mahsulot/${slug}`
}

export function buildOrderCaption(order, product) {
  const name = product?.name?.uz || order.productName || '-'
  const category = order.categoryName || '-'
  const phoneClean = String(order.phone || '').replace(/[^\d+]/g, '')
  const lines = [
    '🎁━━━━━━━━━━━━━━━🎁',
    `💌 <b>YANGI BUYURTMA!</b> #${escapeHtml(order.number)}`,
    '━━━━━━━━━━━━━━━━━',
    `🛍 <b>Mahsulot:</b> ${escapeHtml(name)}`,
    `🏷 <b>Kategoriya:</b> ${escapeHtml(category)}`,
    `💰 <b>Narxi:</b> ${fmtSum(order.price)} so'm`,
    `🔢 <b>Miqdor:</b> ${order.quantity} ta`,
    `🧾 <b>Jami:</b> ${fmtSum(order.total)} so'm`,
    '━━━━━━━━━━━━━━━━━',
    `👤 <b>Mijoz:</b> ${escapeHtml(order.name)}`,
    `📞 <b>Telefon:</b> ${escapeHtml(order.phone)}`,
    `💬 <b>Izoh:</b> ${escapeHtml(order.comment || '—')}`,
    `✨ <b>Shaxsiylashtirish:</b> ${escapeHtml(order.personalization || '—')}`,
    '━━━━━━━━━━━━━━━━━',
    `🕒 ${fmtDate(order.createdAt)}`,
    `🔗 ${escapeHtml(productLink(order.productSlug))}`,
    `❤️ <i>Baxt Muhri — baxtli lahzalar uchun</i> ❤️`,
  ]
  void phoneClean
  return lines.join('\n')
}

export function buildOrderKeyboard(order) {
  const phoneClean = String(order.phone || '').replace(/[^\d+]/g, '')
  return {
    inline_keyboard: [
      [
        { text: '✅ Qabul qildim', callback_data: `accept:${order.id}` },
        { text: '📞 Mijozga qo\u2019ng\u2019iroq', url: `tel:${phoneClean}` },
      ],
      [{ text: '❌ Bekor qilish', callback_data: `cancel:${order.id}` }],
    ],
  }
}

async function tgFetch(method, payload, timeoutMs = 10000) {
  if (!API) throw new Error('TELEGRAM_BOT_TOKEN is not set')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(`${API}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })
    const json = await res.json().catch(() => ({}))
    if (!res.ok || json.ok === false) {
      throw new Error(json.description || `Telegram ${method} failed (${res.status})`)
    }
    return json.result
  } finally {
    clearTimeout(timer)
  }
}

async function withRetry(fn, attempts = 3, baseDelay = 700) {
  let lastErr
  for (let i = 1; i <= attempts; i++) {
    try {
      return await fn()
    } catch (err) {
      lastErr = err
      if (i < attempts) await new Promise((r) => setTimeout(r, baseDelay * i))
    }
  }
  throw lastErr
}

export async function notifyOrder(order, product) {
  if (!isTelegramConfigured()) {
    console.warn(`[telegram] Not configured. Order #${order.number} saved only.`)
    return { ok: false, reason: 'not_configured' }
  }
  const caption = buildOrderCaption(order, product)
  const reply_markup = buildOrderKeyboard(order)
  const photo = product?.image ? absoluteUrl(product.image) : null

  try {
    return await withRetry(async () => {
      if (photo) {
        try {
          await tgFetch('sendPhoto', {
            chat_id: CHAT_ID,
            photo,
            caption,
            parse_mode: 'HTML',
            reply_markup,
          })
          return { ok: true }
        } catch (photoErr) {
          // Image may be unreachable (localhost) — fall back to a text message.
          console.warn('[telegram] sendPhoto failed, falling back to sendMessage:', photoErr.message)
        }
      }
      await tgFetch('sendMessage', {
        chat_id: CHAT_ID,
        text: caption,
        parse_mode: 'HTML',
        reply_markup,
        disable_web_page_preview: true,
      })
      return { ok: true }
    })
  } catch (err) {
    console.error('[telegram] Failed to notify order', order.number, '-', err.message)
    return { ok: false, reason: err.message }
  }
}

const STATUS_BY_ACTION = { accept: 'processing', cancel: 'cancelled' }
const LABEL_BY_ACTION = {
  accept: '✅ Qabul qilindi — holat: Jarayonda',
  cancel: '❌ Bekor qilindi — holat: Bekor qilingan',
}

export async function handleCallback(callbackQuery) {
  const data = callbackQuery?.data || ''
  const [action, orderId] = data.split(':')
  if (!STATUS_BY_ACTION[action] || !orderId) {
    await tgFetch('answerCallbackQuery', { callback_query_id: callbackQuery.id, text: 'Noma\u2019lum amal' }).catch(() => {})
    return
  }
  const order = db.findOrder(orderId)
  if (!order) {
    await tgFetch('answerCallbackQuery', { callback_query_id: callbackQuery.id, text: 'Buyurtma topilmadi' }).catch(() => {})
    return
  }
  if (order.status !== 'cancelled' || action === 'cancel') {
    order.status = STATUS_BY_ACTION[action]
    order.updatedAt = new Date().toISOString()
    db.save()
  }
  await tgFetch('answerCallbackQuery', {
    callback_query_id: callbackQuery.id,
    text: LABEL_BY_ACTION[action],
  }).catch(() => {})

  try {
    if (callbackQuery.message) {
      await tgFetch('editMessageReplyMarkup', {
        chat_id: callbackQuery.message.chat.id,
        message_id: callbackQuery.message.message_id,
        reply_markup: {
          inline_keyboard: [
            [{ text: action === 'accept' ? '🔥 Jarayonda' : '🚫 Bekor qilingan', callback_data: 'noop' }],
          ],
        },
      })
    }
  } catch (err) {
    console.warn('[telegram] Could not edit markup:', err.message)
  }
}

// Long polling: works locally without a public HTTPS URL.
export function startPolling() {
  if (!isTelegramEnabled()) {
    console.log('[telegram] Polling skipped: TELEGRAM_BOT_TOKEN is not set.')
    return
  }
  let offset = 0
  let stopped = false
  console.log('[telegram] Long polling started.')
  const loop = async () => {
    while (!stopped) {
      try {
        const updates = await tgFetch('getUpdates', { offset, timeout: 25, allowed_updates: ['callback_query'] }, 35000)
        for (const upd of updates || []) {
          offset = upd.update_id + 1
          if (upd.callback_query) await handleCallback(upd.callback_query)
        }
      } catch (err) {
        if (!stopped) {
          console.warn('[telegram] Polling error:', err.message)
          await new Promise((r) => setTimeout(r, 5000))
        }
      }
    }
  }
  loop()
  return () => {
    stopped = true
  }
}
