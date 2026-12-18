export function formatSum(value, lang = 'uz') {
  const num = Math.round(Number(value) || 0)
  const s = new Intl.NumberFormat('ru-RU').format(num).replace(/\u00A0/g, ' ')
  return `${s} ${lang === 'ru' ? 'сум' : "so'm"}`
}

export function formatDate(iso, lang = 'uz') {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (x) => String(x).padStart(2, '0')
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// Format Uzbek phone number into +998 XX XXX-XX-XX as the user types.
export function maskUzPhone(raw) {
  let digits = String(raw || '').replace(/\D/g, '')
  if (digits.startsWith('998')) digits = digits.slice(3)
  digits = digits.slice(0, 9)
  let out = '+998'
  if (digits.length > 0) out += ` ${digits.slice(0, 2)}`
  if (digits.length > 2) out += ` ${digits.slice(2, 5)}`
  if (digits.length > 5) out += `-${digits.slice(5, 7)}`
  if (digits.length > 7) out += `-${digits.slice(7, 9)}`
  return out
}

export const isValidUzPhone = (value) => /^\+998 \d{2} \d{3}-\d{2}-\d{2}$/.test(String(value || ''))

export function isPhoneComplete(value) {
  return String(value || '').replace(/\D/g, '').length === 12
}
