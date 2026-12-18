// Direct Telegram ordering. No intermediate page, no fake submit state.
export const TELEGRAM_USERNAME = 'baxtmuhriorginal'
export const TELEGRAM_LINK = `https://t.me/${TELEGRAM_USERNAME}`

export function orderMessage({ name = '', category = '', price = '' } = {}) {
  return [
    'Assalomu alaykum! Baxt Muhri saytidan buyurtma bermoqchiman.',
    '',
    `Mahsulot: ${name}`,
    `Kategoriya: ${category}`,
    `Narxi: ${price}`,
    '',
    'Buyurtma tafsilotlarini kelishib olmoqchiman.',
  ].join('\n')
}

export function generalOrderMessage() {
  return orderMessage({
    name: 'Katalogdan tanlamoqchiman',
    category: 'Barcha sovg\'alar',
    price: 'Kelishib olamiz',
  })
}

export function telegramUrl(text) {
  return `${TELEGRAM_LINK}?text=${encodeURIComponent(text).replace(/'/g, '%27')}`
}

// Opens the chat with the message already typed in the input field.
// The text is also copied to the clipboard where supported, so it can be pasted if needed.
export function openTelegram(text) {
  const url = telegramUrl(text)
  try {
    navigator.clipboard?.writeText(text).catch(() => {})
  } catch {
    /* clipboard is optional */
  }
  const win = window.open(url, '_blank', 'noopener,noreferrer')
  if (!win) window.location.assign(url)
}
